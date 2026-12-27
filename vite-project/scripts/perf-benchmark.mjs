// MS-02 / MS-04 / MS-05 Real-GPU Headed Chrome Performance Benchmark & DevTools Trace Recorder
// Runs a 5-second warm-up followed by 30s of scripted interaction (idle, pan, zoom-in, tour,
// lighting-mode toggle, settings preset toggle), exporting:
//   - Chrome DevTools Performance traces (.json): idle.json, pan.json, zoom-in.json, tour.json
//   - Frame-time CSV (frames.csv) + hitch list & MS-03 acceptance evaluation (summary.json)
//
// Usage:
//   node vite-project/scripts/perf-benchmark.mjs --tag baseline
//   node vite-project/scripts/perf-benchmark.mjs --tag final

import { spawn, execSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const args = process.argv.slice(2)
const tagIdx = args.indexOf('--tag')
const TAG = tagIdx >= 0 && args[tagIdx + 1] ? args[tagIdx + 1] : 'baseline'
const SKIP_TRACES = args.includes('--no-traces')

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..')
const VITE_ROOT = path.resolve(REPO_ROOT, 'vite-project')
const OUT_DIR = path.resolve(REPO_ROOT, 'docs', 'perf', TAG)
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 4185 + Math.floor(Math.random() * 80)
const DEBUG_PORT = 9275 + Math.floor(Math.random() * 80)

fs.mkdirSync(OUT_DIR, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function killTree(pid) {
  if (!pid) return
  try {
    execSync(`taskkill /F /T /PID ${pid}`, { stdio: 'ignore' })
  } catch {
    // ignore
  }
}

async function waitForHttp(url, timeoutMs = 15000) {
  const t0 = Date.now()
  while (Date.now() - t0 < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok || res.status === 404) return true
    } catch {
      // retry
    }
    await sleep(250)
  }
  throw new Error(`Timed out waiting for ${url}`)
}

async function connectCDP(wsUrl) {
  const ws = new WebSocket(wsUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true })
    ws.addEventListener('error', reject, { once: true })
  })
  let nextId = 1
  const pending = new Map()
  const listeners = new Map()

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(String(ev.data))
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)))
      else resolve(msg.result)
    } else if (msg.method && listeners.has(msg.method)) {
      for (const fn of listeners.get(msg.method)) fn(msg.params)
    }
  })

  return {
    ws,
    send(method, params = {}) {
      const id = nextId++
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject })
        ws.send(JSON.stringify({ id, method, params }))
      })
    },
    on(method, fn) {
      if (!listeners.has(method)) listeners.set(method, [])
      listeners.get(method).push(fn)
    },
    off(method, fn) {
      const arr = listeners.get(method)
      if (!arr) return
      const idx = arr.indexOf(fn)
      if (idx >= 0) arr.splice(idx, 1)
    },
  }
}

async function recordDevToolsTrace(cdp, filePath, actionFn) {
  if (SKIP_TRACES) {
    await actionFn()
    return
  }
  const traceChunks = []
  let resolveComplete
  const completePromise = new Promise((r) => {
    resolveComplete = r
  })
  const onData = (p) => {
    if (Array.isArray(p?.value)) traceChunks.push(...p.value)
  }
  const onComplete = () => resolveComplete()

  cdp.on('Tracing.dataCollected', onData)
  cdp.on('Tracing.tracingComplete', onComplete)

  await cdp.send('Tracing.start', {
    categories: 'devtools.timeline,blink.user_timing',
    options: 'sampling-frequency=1000',
  })

  await actionFn()

  await cdp.send('Tracing.end')
  await Promise.race([completePromise, sleep(12000)])
  cdp.off('Tracing.dataCollected', onData)
  cdp.off('Tracing.tracingComplete', onComplete)

  fs.writeFileSync(filePath, JSON.stringify({ traceEvents: traceChunks }))
  console.log(`Saved DevTools trace: ${path.basename(filePath)} (${traceChunks.length} events)`)
}

let serverProc = null
let chromeProc = null
const userDataDir = path.join(os.tmpdir(), `got_perf_chrome_${TAG}_${Date.now()}`)

try {
  serverProc = spawn('cmd.exe', ['/c', `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`], {
    cwd: VITE_ROOT,
    stdio: 'ignore',
  })
  await waitForHttp(`http://127.0.0.1:${PORT}/GOT/`)

  // MS-05: Headed browser with real hardware GPU (NO --headless, NO swiftshader!)
  chromeProc = spawn(
    CHROME,
    [
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=1280,720',
      '--window-position=40,40',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    { stdio: 'ignore' }
  )

  await waitForHttp(`http://127.0.0.1:${DEBUG_PORT}/json/list`)
  const targets = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json()
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0]
  const cdp = await connectCDP(pageTarget.webSocketDebuggerUrl)

  const consoleErrors = []
  const pageExceptions = []
  cdp.on('Runtime.consoleAPICalled', (p) => {
    if (p.type === 'error') {
      consoleErrors.push((p.args || []).map((a) => a.value ?? a.description ?? '').join(' '))
    }
  })
  cdp.on('Runtime.exceptionThrown', (p) => {
    pageExceptions.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'exception')
  })

  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      try { sessionStorage.setItem('westeros_intro_seen', '1'); } catch (e) {}
    `,
  })

  const evalJs = async (expression) => {
    const res = await cdp.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text)
    }
    return res.result?.value
  }

  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/GOT/known-world` })

  // Wait up to 20s for KnownWorldEngine + MS-01 telemetry bridge to mount
  let ready = false
  for (let i = 0; i < 40; i++) {
    ready = await evalJs(`Boolean(window.__KNOWN_WORLD_PERF__)`)
    if (ready) break
    await sleep(500)
  }
  console.log('ENGINE_READY:', ready)

  // Enter Free Exploration
  await evalJs(`(() => {
    const b = [...document.querySelectorAll('button')].find(x => /free exploration/i.test(x.textContent || ''));
    if (b) b.click();
  })()`)
  await sleep(1500)

  const gpuInfo = await evalJs(`window.__KNOWN_WORLD_PERF__?.getGpuInfo?.() || { renderer: 'missing' }`)
  console.log('GPU_INFO:', JSON.stringify(gpuInfo))
  const isSoftwareGL = /swiftshader|llvmpipe|microsoft basic render/i.test(gpuInfo.renderer || '')
  if (isSoftwareGL) {
    console.warn('WARNING (MS-05): Software GL detected — hardware GPU required for MS-03 acceptance!')
  }

  // 5-second warm-up per MS-03
  console.log('Warming up for 5 seconds (MS-03)...')
  await sleep(5000)
  await evalJs(`window.__KNOWN_WORLD_PERF__?.markWarmupComplete?.(); window.__KNOWN_WORLD_PERF__?.resetWindow?.();`)

  // Start full 30-second scripted recording (MS-02)
  await evalJs(`window.__KNOWN_WORLD_PERF__?.startRecording?.(${JSON.stringify(TAG)}, 'idle')`)

  const scenarios = {}

  // Scenario 1: Idle (6s)
  await recordDevToolsTrace(cdp, path.join(OUT_DIR, 'idle.json'), async () => {
    await evalJs(`window.__KNOWN_WORLD_PERF__?.setRecordingPhase?.('idle')`)
    await sleep(6000)
  })
  scenarios.idle = await evalJs(`window.__KNOWN_WORLD_PERF__?.getStats?.()`)

  // Scenario 2: Smooth Pan (8s)
  await recordDevToolsTrace(cdp, path.join(OUT_DIR, 'pan.json'), async () => {
    await evalJs(`window.__KNOWN_WORLD_PERF__?.setRecordingPhase?.('pan')`)
    await evalJs(`new Promise((resolve) => {
      const p = window.__KNOWN_WORLD_PERF__;
      const start = performance.now();
      const iv = setInterval(() => {
        const elapsed = performance.now() - start;
        const t = elapsed / 1000;
        p?.setCameraTarget?.(-32 + Math.sin(t * 0.7) * 28, Math.cos(t * 0.5) * 18, 86, 0.42);
        if (elapsed >= 7500) { clearInterval(iv); resolve(true); }
      }, 16);
    })`)
  })
  scenarios.pan = await evalJs(`window.__KNOWN_WORLD_PERF__?.getStats?.()`)

  // Scenario 3: Zoom-In across zoom bands 138 -> 18 (8s)
  await recordDevToolsTrace(cdp, path.join(OUT_DIR, 'zoom-in.json'), async () => {
    await evalJs(`window.__KNOWN_WORLD_PERF__?.setRecordingPhase?.('zoom-in')`)
    await evalJs(`new Promise((resolve) => {
      const p = window.__KNOWN_WORLD_PERF__;
      p?.setCameraTarget?.(-42, -18, 138, 0.25);
      const start = performance.now();
      const iv = setInterval(() => {
        const elapsed = performance.now() - start;
        const f = Math.min(1, elapsed / 7200);
        p?.setCameraTarget?.(-42, -18, 138 - f * 120, 0.25 + f * 0.55);
        if (elapsed >= 7400) { clearInterval(iv); resolve(true); }
      }, 16);
    })`)
  })
  scenarios.zoomIn = await evalJs(`window.__KNOWN_WORLD_PERF__?.getStats?.()`)

  // Scenario 4: Tour Playback + Lighting Toggle + Settings Toggle (8s)
  await recordDevToolsTrace(cdp, path.join(OUT_DIR, 'tour.json'), async () => {
    await evalJs(`window.__KNOWN_WORLD_PERF__?.setRecordingPhase?.('tour')`)
    await evalJs(`window.__KNOWN_WORLD_PERF__?.startTour?.()`)
    await sleep(3200)
    await evalJs(`window.__KNOWN_WORLD_PERF__?.setRecordingPhase?.('lighting-toggle'); window.__KNOWN_WORLD_PERF__?.setLightingMode?.('dusk')`)
    await sleep(2200)
    await evalJs(`window.__KNOWN_WORLD_PERF__?.setRecordingPhase?.('settings-toggle'); window.__KNOWN_WORLD_PERF__?.applyVisualPreset?.('balanced')`)
    await sleep(1400)
    await evalJs(`window.__KNOWN_WORLD_PERF__?.applyVisualPreset?.('cinematic')`)
    await sleep(1200)
    await evalJs(`window.__KNOWN_WORLD_PERF__?.exitTour?.()`)
  })
  scenarios.tour = await evalJs(`window.__KNOWN_WORLD_PERF__?.getStats?.()`)

  const recording = await evalJs(`window.__KNOWN_WORLD_PERF__?.stopRecording?.()`)

  fs.writeFileSync(path.join(OUT_DIR, 'frames.csv'), recording.csv)

  // Evaluate MS-03 thresholds
  const steadyFrames = recording.csv
    .split('\n')
    .slice(1)
    .map((line) => {
      const [tMs, frameMs, calls, tris, progs, scale, phase] = line.split(',')
      return { tMs: Number(tMs), frameMs: Number(frameMs), phase }
    })
    .filter((f) => f.phase === 'idle' || f.phase === 'pan' || f.phase === 'zoom-in' || f.phase === 'tour')
  const steadyOver50 = steadyFrames.filter((f) => f.frameMs > 50).length

  const summary = {
    tag: TAG,
    timestamp: new Date().toISOString(),
    gpuInfo,
    isSoftwareGL,
    overall: {
      frameCount: recording.frameCount,
      p50: recording.p50,
      p95: recording.p95,
      p99: recording.p99,
      ratioP95ToP50: recording.ratioP95ToP50,
      framesOver33ms: recording.framesOver33ms,
      framesOver50ms: recording.framesOver50ms,
      steadyFramesOver50ms: steadyOver50,
      longestFrameMs: recording.longestFrameMs,
      compileAfterWarmupCount: recording.compileAfterWarmupCount,
      hitchCount: recording.hitches.length,
    },
    scenarios,
    compileEvents: recording.compileEvents,
    topHitches: recording.hitches.sort((a, b) => b.frameMs - a.frameMs).slice(0, 15),
    consoleErrors,
    ms03Checks: {
      realHardwareGpu: !isSoftwareGL,
      ratioP95Le13xP50: recording.ratioP95ToP50 <= 1.3,
      p99Le33msDesktop: recording.p99 <= 33,
      p99Le50msLaptop: recording.p99 <= 50,
      zeroOver50msSteady: steadyOver50 === 0,
      zeroCompilesAfterWarmup: recording.compileAfterWarmupCount === 0,
    },
  }

  fs.writeFileSync(path.join(OUT_DIR, 'summary.json'), JSON.stringify(summary, null, 2))
  console.log('\n=== MS-02 / MS-03 BENCHMARK SUMMARY ===')
  console.log(JSON.stringify(summary.overall, null, 2))
  console.log('MS-03 CHECKS:', JSON.stringify(summary.ms03Checks, null, 2))
  console.log('TOP HITCHES:', JSON.stringify(summary.topHitches.slice(0, 8), null, 2))
  console.log('COMPILE EVENTS:', JSON.stringify(summary.compileEvents.slice(0, 8), null, 2))

  cdp.ws.close()
} finally {
  killTree(chromeProc?.pid)
  killTree(serverProc?.pid)
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true })
  } catch {
    // ignore
  }
}
process.exit(0)
