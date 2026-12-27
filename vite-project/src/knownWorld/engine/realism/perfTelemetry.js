// MS-01 Rolling 600-Frame Performance Telemetry, Shader Compile Tracker & Benchmark Recorder
// Zero per-frame heap allocations during steady rendering (pre-allocated ring & sort buffers).

const WINDOW_SIZE = 600

export function createPerfTelemetry(renderer, { warmupMs = 5000 } = {}) {
  const ring = new Float32Array(WINDOW_SIZE)
  const sorted = new Float32Array(WINDOW_SIZE)
  let ringIndex = 0
  let ringCount = 0
  let startTimeMs = performance.now()
  let warmupCompleted = false
  let lastProgramCount = renderer?.info?.programs?.length || 0
  let lastCompileMs = 0

  const compileEvents = []
  let activeRecording = null
  let lastStats = {
    windowFrames: 0,
    p50: 16.7,
    p95: 16.7,
    p99: 16.7,
    framesOver33ms: 0,
    framesOver50ms: 0,
    longestFrameMs: 16.7,
    calls: 0,
    triangles: 0,
    programs: lastProgramCount,
    compileCount: 0,
    compileAfterWarmupCount: 0,
    jsHeapMB: null,
    renderScale: 1.0,
    hitches: 0,
  }

  // Wrap renderer.compile & compileAsync to timestamp every explicit compile (MS-01)
  const origCompile = renderer?.compile?.bind(renderer)
  if (renderer && typeof origCompile === 'function') {
    renderer.compile = function instrumentedCompile(...args) {
      const t0 = performance.now()
      const res = origCompile(...args)
      const dur = performance.now() - t0
      const now = performance.now()
      const afterWarmup = warmupCompleted
      lastCompileMs = dur
      compileEvents.push({
        timestampMs: Number((now - startTimeMs).toFixed(1)),
        durationMs: Number(dur.toFixed(2)),
        source: 'renderer.compile',
        programCount: renderer.info?.programs?.length || 0,
        afterWarmup,
      })
      if (compileEvents.length > 200) compileEvents.shift()
      lastProgramCount = renderer.info?.programs?.length || lastProgramCount
      return res
    }
  }

  const origCompileAsync = renderer?.compileAsync?.bind(renderer)
  if (renderer && typeof origCompileAsync === 'function') {
    renderer.compileAsync = async function instrumentedCompileAsync(...args) {
      const t0 = performance.now()
      const res = await origCompileAsync(...args)
      const dur = performance.now() - t0
      const now = performance.now()
      const afterWarmup = warmupCompleted
      lastCompileMs = dur
      compileEvents.push({
        timestampMs: Number((now - startTimeMs).toFixed(1)),
        durationMs: Number(dur.toFixed(2)),
        source: 'renderer.compileAsync',
        programCount: renderer.info?.programs?.length || 0,
        afterWarmup,
      })
      if (compileEvents.length > 200) compileEvents.shift()
      lastProgramCount = renderer.info?.programs?.length || lastProgramCount
      return res
    }
  }

  function markWarmupComplete() {
    warmupCompleted = true
    lastProgramCount = renderer?.info?.programs?.length || lastProgramCount
    for (let i = 0; i < compileEvents.length; i++) {
      compileEvents[i].afterWarmup = false
    }
  }

  function resetWindow() {
    ringIndex = 0
    ringCount = 0
  }

  function recordFrame(frameMs, renderScale = 1.0) {
    const clampedMs = Math.max(0.1, Math.min(2000, frameMs))
    ring[ringIndex] = clampedMs
    ringIndex = (ringIndex + 1) % WINDOW_SIZE
    if (ringCount < WINDOW_SIZE) ringCount += 1

    const now = performance.now()
    const elapsedMs = now - startTimeMs
    if (!warmupCompleted && elapsedMs >= warmupMs) {
      warmupCompleted = true
    }
    const afterWarmup = warmupCompleted

    // Detect lazy first-use material shader compilations via renderer.info.programs growth
    const curProgs = renderer?.info?.programs?.length || 0
    if (curProgs > lastProgramCount) {
      const added = curProgs - lastProgramCount
      const addedNames = []
      const progs = renderer?.info?.programs || []
      for (let i = lastProgramCount; i < curProgs; i++) {
        const p = progs[i]
        const ck = p?.cacheKey ? String(p.cacheKey).slice(0, 420) : ''
        addedNames.push(`${p?.name || p?.type || 'prog'}[${ck}]`)
      }
      compileEvents.push({
        timestampMs: Number(elapsedMs.toFixed(1)),
        durationMs: Number(Math.max(0, clampedMs - 16.7).toFixed(2)),
        source: `lazy-material-compile(+${added}:${addedNames.join(',')})`,
        programCount: curProgs,
        afterWarmup,
      })
      if (compileEvents.length > 200) compileEvents.shift()
      lastProgramCount = curProgs
    }

    if (activeRecording) {
      activeRecording.frames.push({
        tMs: Number((now - activeRecording.t0).toFixed(1)),
        frameMs: Number(clampedMs.toFixed(2)),
        calls: renderer?.info?.render?.calls || 0,
        triangles: renderer?.info?.render?.triangles || 0,
        programs: curProgs,
        renderScale: Number(renderScale.toFixed(2)),
        phase: activeRecording.phase,
      })
      if (clampedMs > 33) {
        activeRecording.hitches.push({
          tMs: Number((now - activeRecording.t0).toFixed(1)),
          frameMs: Number(clampedMs.toFixed(2)),
          phase: activeRecording.phase,
          programs: curProgs,
        })
      }
    }

    lastStats.renderScale = Number(renderScale.toFixed(2))
  }

  function computeSnapshot() {
    const n = ringCount
    if (n === 0) return lastStats

    let over33 = 0
    let over50 = 0
    let maxMs = 0
    for (let i = 0; i < n; i++) {
      const v = ring[i]
      sorted[i] = v
      if (v > 33) over33 += 1
      if (v > 50) over50 += 1
      if (v > maxMs) maxMs = v
    }

    // Sort only active prefix using subarray view (zero allocation!)
    const view = sorted.subarray(0, n)
    view.sort()

    const p50 = view[Math.min(n - 1, Math.floor(n * 0.5))]
    const p95 = view[Math.min(n - 1, Math.floor(n * 0.95))]
    const p99 = view[Math.min(n - 1, Math.floor(n * 0.99))]

    let afterWarmupCompiles = 0
    for (let i = 0; i < compileEvents.length; i++) {
      if (compileEvents[i].afterWarmup) afterWarmupCompiles += 1
    }

    const mem = typeof performance !== 'undefined' ? performance.memory : null
    const jsHeapMB = mem ? Number((mem.usedJSHeapSize / (1024 * 1024)).toFixed(1)) : null

    lastStats.windowFrames = n
    lastStats.p50 = Number(p50.toFixed(1))
    lastStats.p95 = Number(p95.toFixed(1))
    lastStats.p99 = Number(p99.toFixed(1))
    lastStats.framesOver33ms = over33
    lastStats.framesOver50ms = over50
    lastStats.longestFrameMs = Number(maxMs.toFixed(1))
    lastStats.calls = renderer?.info?.render?.calls || 0
    lastStats.triangles = renderer?.info?.render?.triangles || 0
    lastStats.programs = renderer?.info?.programs?.length || 0
    lastStats.compileCount = compileEvents.length
    lastStats.compileAfterWarmupCount = afterWarmupCompiles
    lastStats.lastCompileMs = Number(lastCompileMs.toFixed(1))
    lastStats.jsHeapMB = jsHeapMB
    lastStats.hitches = over50
    return lastStats
  }

  function startRecording(label = 'run', phase = 'default') {
    activeRecording = {
      label,
      phase,
      t0: performance.now(),
      compileIndexStart: compileEvents.length,
      frames: [],
      hitches: [],
    }
  }

  function setRecordingPhase(phase) {
    if (activeRecording) activeRecording.phase = phase
  }

  function stopRecording() {
    if (!activeRecording) return null
    const rec = activeRecording
    activeRecording = null
    const vals = rec.frames.map((f) => f.frameMs).sort((a, b) => a - b)
    const n = vals.length || 1
    const p50 = vals[Math.min(n - 1, Math.floor(n * 0.5))] || 0
    const p95 = vals[Math.min(n - 1, Math.floor(n * 0.95))] || 0
    const p99 = vals[Math.min(n - 1, Math.floor(n * 0.99))] || 0
    const over33 = rec.frames.filter((f) => f.frameMs > 33).length
    const over50 = rec.frames.filter((f) => f.frameMs > 50).length
    const longest = vals[n - 1] || 0
    const recCompiles = compileEvents.slice(rec.compileIndexStart)
    const csvLines = ['t_ms,frame_ms,calls,triangles,programs,render_scale,phase']
    for (const f of rec.frames) {
      csvLines.push(`${f.tMs},${f.frameMs},${f.calls},${f.triangles},${f.programs},${f.renderScale},${f.phase}`)
    }
    return {
      label: rec.label,
      frameCount: rec.frames.length,
      p50: Number(p50.toFixed(2)),
      p95: Number(p95.toFixed(2)),
      p99: Number(p99.toFixed(2)),
      ratioP95ToP50: p50 > 0 ? Number((p95 / p50).toFixed(2)) : 0,
      framesOver33ms: over33,
      framesOver50ms: over50,
      longestFrameMs: Number(longest.toFixed(2)),
      compileEvents: recCompiles,
      compileAfterWarmupCount: recCompiles.filter((c) => c.afterWarmup).length,
      hitches: rec.hitches,
      csv: csvLines.join('\n'),
    }
  }

  function getCompileEvents() {
    return compileEvents.slice()
  }

  function dispose() {
    if (renderer && origCompile) renderer.compile = origCompile
    if (renderer && origCompileAsync) renderer.compileAsync = origCompileAsync
    activeRecording = null
  }

  return {
    recordFrame,
    computeSnapshot,
    markWarmupComplete,
    resetWindow,
    startRecording,
    setRecordingPhase,
    stopRecording,
    getCompileEvents,
    dispose,
  }
}
