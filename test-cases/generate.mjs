// Run with Node.js from a checkout of the browser-checks branch.
// The expected results come from set operations, independent of the comparison UI.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import vm from 'node:vm'

const labels = { P: 'Pass', I: 'Issue', B: 'Blocked', N: 'Not run' }
const keys = Object.keys(labels)
const words = ['']
for (let i = 0; i < 4; i++) words.splice(0, words.length, ...words.flatMap(p => keys.map(k => p + k)))

function positions(row, pattern) {
  return new Set([...row].flatMap((x, i) => pattern.includes(x) ? [i] : []))
}
function shared(a, b) {
  return [...a].filter(i => b.has(i)).length
}
function run(code) {
  return { code, passes: positions(code, 'P'), issues: positions(code, 'I'),
    observed: positions(code, 'PI'), unknown: positions(code, 'BN') }
}

export function build() {
  const all = words.map(run)
  const stats = { total: 0, equal: 0, equalNewIssue: 0, equalUnresolved: 0, both: 0, binaryEqual: 0, binaryNewIssue: 0 }
  const lines = ['case_id,before,after,passes_before,passes_after,paired,now_passing,new_issues,unresolved,equal_passes']
  for (const a of all) {
    for (const b of all) {
      const n = stats.total++
      const equal = a.passes.size === b.passes.size
      const paired = shared(a.observed, b.observed)
      const gain = shared(a.issues, b.passes)
      const loss = shared(a.passes, b.issues)
      const unresolved = shared(a.issues, b.unknown)
      if (equal) {
        stats.equal++
        if (loss) stats.equalNewIssue++
        if (unresolved) stats.equalUnresolved++
        if (loss && unresolved) stats.both++
        if (paired === 4) {
          stats.binaryEqual++
          if (loss) stats.binaryNewIssue++
        }
      }
      lines.push(['Q' + String(n).padStart(5, '0'),a.code,b.code,a.passes.size,b.passes.size,paired,gain,loss,unresolved,Number(equal)].join(','))
    }
  }
  return { csv: lines.join('\n') + '\n', stats }
}

// Coefficient of zero net change for four labelled checks.
function equalCount(same, down, up) {
  return same ** 4 + 12 * same ** 2 * down * up + 6 * (down * up) ** 2
}
export function verify(csv, stats) {
  const total = equalCount(10,3,3)
  const withoutLoss = equalCount(10,2,3)
  const withoutUnresolved = equalCount(8,3,3)
  const binary = equalCount(2,1,1)
  assert.deepEqual(stats, {
    total: 4 ** 8, equal: total,
    equalNewIssue: total - withoutLoss,
    equalUnresolved: total - withoutUnresolved,
    both: total - withoutLoss - withoutUnresolved + equalCount(8,2,3),
    binaryEqual: binary, binaryNewIssue: binary - 2 ** 4
  })
  const rows = csv.trimEnd().split('\n').slice(1)
  assert.equal(rows.length, stats.total)
  assert.equal(new Set(rows.map(line => line.split(',').slice(1,3).join(''))).size, stats.total)
}
export function checkTool(csv, code) {
  const app = vm.runInNewContext(code + '\nBrowserDiff')
  const pair = app.sample()
  for (const line of csv.trimEnd().split('\n').slice(1)) {
    const [id, a, b, , , paired, gain, loss] = line.split(',')
    pair[0].results = [...a].map(ch => labels[ch])
    pair[1].results = [...b].map(ch => labels[ch])
    const r = app.compare(...pair)
    assert.ok(r.ok && r.paired === Number(paired) && r.gained === Number(gain) && r.lost === Number(loss), id)
  }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const {csv, stats} = build()
  verify(csv, stats)
  const target = new URL('browser-checks-v1.csv', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(target, csv, {flag:'wx'})
  if (process.argv.includes('--check')) {
    assert.equal(readFileSync(target,'utf8').replaceAll('\r\n','\n'), csv)
    checkTool(csv, readFileSync(new URL('../logic.js', import.meta.url),'utf8'))
  }
  console.log({ ...stats, sha256: createHash('sha256').update(csv).digest('hex') })
}
