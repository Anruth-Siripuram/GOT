import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { CHARACTERS } from './src/data/characters.js'
import { CHARACTER_REPRESENTATIONS } from './src/data/characterRepresentations.js'

const publicDir = path.resolve('vite-project/public')
const tvDir = path.join(publicDir, 'images/characters/tv')
const bookDir = path.join(publicDir, 'images/characters/book')

const errors = []
const tvHashes = new Map()
const bookHashes = new Map()
const referencedTvFiles = new Set()
const referencedBookFiles = new Set()
const missingTvImages = []
const missingBookImages = []

let tvCount = 0
let tvValidCount = 0
let bookCount = 0
let bookValidCount = 0
let bothCount = 0
let bothCompleteCount = 0
let bookOnlyCount = 0
let tvOnlyCount = 0
let gotCount = 0
let hotdCount = 0
let originalOilCount = 0
let canonicalBookCount = 0
let totalRelationships = 0
let brokenImageRefs = 0

function inspectBinaryImage(filePath) {
  const buf = fs.readFileSync(filePath)
  if (buf.length < 3000) return { ok: false, reason: `too_small (${buf.length} B)` }
  const h = buf.slice(0, 16)
  let format = null
  if (h[0] === 0xff && h[1] === 0xd8) format = 'jpeg'
  else if (h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4e && h[3] === 0x47) format = 'png'
  else if (h.slice(0, 4).toString() === 'RIFF' && h.slice(8, 12).toString() === 'WEBP') format = 'webp'
  if (!format) return { ok: false, reason: 'invalid_image_magic_bytes' }
  const hash = crypto.createHash('sha256').update(buf).digest('hex')
  return { ok: true, format, size: buf.length, hash }
}

const charIds = new Set()
for (const ch of CHARACTERS) {
  if (charIds.has(ch.id)) errors.push(`Duplicate character ID: ${ch.id}`)
  charIds.add(ch.id)
}

for (const repId of Object.keys(CHARACTER_REPRESENTATIONS)) {
  if (!charIds.has(repId)) errors.push(`Orphan representation key: ${repId}`)
}

for (const ch of CHARACTERS) {
  for (const rel of ch.relationships || []) {
    totalRelationships += 1
    if (!charIds.has(rel.target)) {
      errors.push(`Broken relationship target in ${ch.id}: "${rel.target}" (${rel.name})`)
    }
  }

  const rep = CHARACTER_REPRESENTATIONS[ch.id]
  if (!rep) {
    errors.push(`Missing representation record for: ${ch.id}`)
    continue
  }

  if (rep.presence === 'both') bothCount += 1
  if (rep.presence === 'book-only') bookOnlyCount += 1
  if (rep.presence === 'tv-only') tvOnlyCount += 1

  let tvHash = null
  let bookHash = null
  let tvOk = false
  let bookOk = false

  if (rep.tv) {
    tvCount += 1
    const adapt = (rep.tv.adaptation || '').toLowerCase()
    if (adapt.includes('game of thrones')) gotCount += 1
    if (adapt.includes('house of the dragon')) hotdCount += 1

    if (!rep.tv.image) {
      missingTvImages.push(ch.id)
      brokenImageRefs += 1
    } else if (/^https?:\/\//i.test(rep.tv.image)) {
      errors.push(`External URL used for TV image (${ch.id}): ${rep.tv.image}`)
      brokenImageRefs += 1
    } else {
      const full = path.join(publicDir, rep.tv.image)
      referencedTvFiles.add(path.basename(full))
      if (!fs.existsSync(full)) {
        errors.push(`Missing TV image on disk: ${ch.id} -> ${rep.tv.image}`)
        brokenImageRefs += 1
      } else {
        const info = inspectBinaryImage(full)
        if (!info.ok) {
          errors.push(`Invalid TV image (${info.reason}): ${ch.id}`)
          brokenImageRefs += 1
        } else {
          tvOk = true
          tvValidCount += 1
          tvHash = info.hash
          if (tvHashes.has(tvHash)) {
            errors.push(`Duplicate TV image: ${ch.id} matches ${tvHashes.get(tvHash)}`)
          }
          tvHashes.set(tvHash, ch.id)
        }
      }
    }

    if (!rep.tv.actor || !rep.tv.adaptation || !rep.tv.appearance) {
      errors.push(`Incomplete TV metadata for ${ch.id}`)
    }
  } else if (rep.presence !== 'book-only') {
    errors.push(`Expected TV data for non-book-only character: ${ch.id}`)
  }

  if (rep.book) {
    bookCount += 1
    if (rep.book.illustrationStyle?.includes('Original')) originalOilCount += 1
    else canonicalBookCount += 1

    if (!rep.book.image) {
      missingBookImages.push(ch.id)
      brokenImageRefs += 1
    } else if (/^https?:\/\//i.test(rep.book.image)) {
      errors.push(`External URL used for Book image (${ch.id}): ${rep.book.image}`)
      brokenImageRefs += 1
    } else {
      const full = path.join(publicDir, rep.book.image)
      referencedBookFiles.add(path.basename(full))
      if (!fs.existsSync(full)) {
        errors.push(`Missing Book image on disk: ${ch.id} -> ${rep.book.image}`)
        brokenImageRefs += 1
      } else {
        const info = inspectBinaryImage(full)
        if (!info.ok) {
          errors.push(`Invalid Book image (${info.reason}): ${ch.id}`)
          brokenImageRefs += 1
        } else {
          bookOk = true
          bookValidCount += 1
          bookHash = info.hash
          if (bookHashes.has(bookHash)) {
            errors.push(`Duplicate Book image: ${ch.id} matches ${bookHashes.get(bookHash)}`)
          }
          bookHashes.set(bookHash, ch.id)
        }
      }
    }

    if (!rep.book.source || !rep.book.appearance || !rep.book.traits?.length) {
      errors.push(`Incomplete Book metadata for ${ch.id}`)
    }
  } else if (rep.presence !== 'tv-only') {
    errors.push(`Expected Book data for non-tv-only character: ${ch.id}`)
  }

  if (tvHash && bookHash && tvHash === bookHash) {
    errors.push(`Identical TV and Book image detected for ${ch.id}!`)
  }
  if (rep.presence === 'both' && tvOk && bookOk) {
    bothCompleteCount += 1
  }
}

// Check for unreferenced orphan files in tv/ and book/
const tvDiskFiles = fs.readdirSync(tvDir).filter((f) => fs.statSync(path.join(tvDir, f)).isFile())
const bookDiskFiles = fs.readdirSync(bookDir).filter((f) => fs.statSync(path.join(bookDir, f)).isFile())
for (const f of tvDiskFiles) {
  if (!referencedTvFiles.has(f)) errors.push(`Unreferenced file in tv/: ${f}`)
}
for (const f of bookDiskFiles) {
  if (!referencedBookFiles.has(f)) errors.push(`Unreferenced file in book/: ${f}`)
}

console.log('\nCharacter Encyclopedia Image-Completeness Verification Audit')
console.log('──────────────────────────────────────────────────────────────────')
console.log(`Total Characters:                       ${CHARACTERS.length}`)
console.log(`Characters with Valid TV Images:        ${tvValidCount} / ${tvCount}`)
console.log(`Characters with Valid Book Art:         ${bookValidCount} / ${bookCount} (${originalOilCount} original + ${canonicalBookCount} canonical)`)
console.log(`Characters with Both Representations:   ${bothCompleteCount} / ${bothCount}`)
console.log(`Book-Only Characters:                   ${bookOnlyCount}`)
console.log(`TV-Only Characters:                     ${tvOnlyCount}`)
console.log(`Game of Thrones (HBO):                  ${gotCount}`)
console.log(`House of the Dragon (HBO):              ${hotdCount}`)
console.log(`Still Missing TV Images:                ${missingTvImages.length}`)
console.log(`Still Missing Book Illustrations:       ${missingBookImages.length}`)
console.log(`Total Local Image Files on Disk:        ${tvDiskFiles.length + bookDiskFiles.length} (${tvDiskFiles.length} TV + ${bookDiskFiles.length} Book)`)
console.log(`Broken / Invalid Image References:      ${brokenImageRefs}`)
console.log(`Total Relationship Links Verified:      ${totalRelationships}`)
console.log(`Audit Errors:                           ${errors.length}`)

if (missingTvImages.length) console.log('Missing TV:', missingTvImages.join(', '))
if (missingBookImages.length) console.log('Missing Book:', missingBookImages.join(', '))

if (errors.length > 0 || brokenImageRefs > 0) {
  console.error('\nERRORS FOUND:')
  for (const e of errors) console.error(' -', e)
  process.exit(1)
}
console.log('\nResult:                                 PASS (100% COMPLETE)\n')
