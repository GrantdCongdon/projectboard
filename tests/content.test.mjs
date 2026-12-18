import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { content } from '../content.mjs'
import { tools } from '../src/examples.ts'
import { dateLabel, newest } from '../src/model.ts'

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-test-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const seed = JSON.parse(await readFile('public/portfolio.json', 'utf8'))
  await writeFile(
    join(root, 'portfolio.json'),
    JSON.stringify({ ...seed, projects: [], career: [], education: [], leadership: [], resume: null }),
  )
  const first = join(root, 'first.pdf'),
    second = join(root, 'second.pdf')
  await writeFile(first, '%PDF-1.7')
  await writeFile(second, '%PDF-1.4')
  const run = (...args) => content(root, args)
  const save = async (entry, ...docs) => {
    const draft = join(root, 'draft.json')
    await writeFile(draft, JSON.stringify(entry))
    return run('save', draft, ...docs)
  }
  return { root, first, second, run, save }
}
const base = { id: 'test', title: 'Test', date: '2026-01-02', summary: 'An update.' }

test('display accurate date precision, ranges and expected dates', async (t) => {
  const { save, run } = await fixture(t)
  const role = { ...base, section: 'leadership', kind: 'Role', date: '2025-08' }
  await save({ ...role, endDate: 'present' })
  await save({ ...role, id: 'past', date: '2026-01', endDate: '2026-05' })
  await save({
    ...base,
    section: 'education',
    id: 'ms',
    kind: 'Degree',
    date: '2027-08',
    expected: true,
  })
  await save({ ...base, section: 'projects', id: 'undated', category: 'Academic', date: undefined })
  const data = await run('list')
  assert.deepEqual(newest(data.leadership).map(dateLabel), ['Aug 2025 – Present', 'Jan 2026 – May 2026'])
  assert.equal(dateLabel(data.education[0]), 'Expected Aug 2027')
  assert.equal(dateLabel(data.projects[0]), '')
  assert.equal(dateLabel(base), 'Jan 2, 2026')
  await assert.rejects(save({ ...role, date: '2025-13' }), /valid date/)
  await assert.rejects(save({ ...role, endDate: '2025-07' }), /endDate/)
  await assert.rejects(save({ ...role, expected: true }), /expected/)
  await assert.rejects(save({ ...role, date: undefined, id: 'undated-role' }), /valid date/)
})

test('education fields can be saved, updated separately and cleared without a summary', async (t) => {
  const { save, run } = await fixture(t)
  const degree = {
    section: 'education',
    id: 'degree',
    kind: 'Degree',
    date: '2027-05',
    title: 'Electrical Engineering',
    concentrations: ['Fields', 'Optics'],
    minors: ['Mathematics'],
    gpa: 3.8,
    relevantCoursework: ['Circuits', 'Signals'],
  }
  await save(degree)
  const edit = { section: 'education', id: degree.id }
  await save({ ...edit, gpa: '3.80 / 4.00' })
  const [updated] = (await run('list')).education
  assert.equal(updated.gpa, '3.80 / 4.00')
  assert.deepEqual(updated.concentrations, degree.concentrations)
  assert.deepEqual(updated.minors, degree.minors)
  assert.deepEqual(updated.relevantCoursework, degree.relevantCoursework)
  await save({ ...edit, gpa: null, minors: [] })
  const [cleared] = (await run('list')).education
  assert.deepEqual(cleared.minors, [])
  assert.equal(cleared.gpa, null)
  for (const field of ['concentrations', 'minors', 'relevantCoursework']) {
    await assert.rejects(save({ ...edit, [field]: 'Invalid' }), new RegExp(field))
    await assert.rejects(save({ ...edit, [field]: [''] }), new RegExp(field))
  }
  await assert.rejects(save({ ...edit, gpa: false }), /gpa/)
  await assert.rejects(save({ ...base, section: 'career', kind: 'Role', gpa: 3 }), /Unexpected/)
})

test('career and leadership roles with bullets can omit their card summary', async (t) => {
  const { save, run } = await fixture(t)
  const role = { ...base, kind: 'Role', body: ['First point', 'Second point'] }
  await save({ ...role, section: 'career', summary: '' })
  await save({ ...role, section: 'leadership', id: 'lead', summary: undefined })
  const data = await run('list')
  assert.equal(data.career[0].summary, '')
  assert.deepEqual(data.leadership[0].body, role.body)
  await assert.rejects(save({ ...role, section: 'leadership', id: 'invalid', summary: 1 }), /summary/)
  await assert.rejects(save({ ...role, section: 'career', body: [], summary: '' }), /bullet points/)
})

test('résumé updates preserve the original bytes at a stable printable URL', async (t) => {
  const { root, first, second, run } = await fixture(t)
  await run('resume', first)
  const initial = (await run('list')).resume
  assert.equal(initial.path, 'files/Resume.pdf')
  assert.deepEqual(await readFile(join(root, initial.path)), await readFile(first))
  await run('resume', second)
  const next = (await run('list')).resume
  assert.equal(initial.path, next.path)
  assert.deepEqual(await readFile(join(root, next.path)), await readFile(second))
  assert.equal((await readdir(join(root, 'files'))).length, 1)
  await run('resume', 'remove')
  assert.equal((await run('list')).resume, null)
  assert.deepEqual(await readdir(join(root, 'files')), [])
})
test('updates and grouped project documents survive title edits', async (t) => {
  const { root, first, second, run, save } = await fixture(t)
  await save({ ...base, section: 'projects', category: 'Academic' }, first, second)
  await save({ section: 'projects', id: 'test', title: 'Edited' })
  const { projects } = await run('list')
  assert.deepEqual(
    projects[0].documents.map((f) => f.name),
    ['first.pdf', 'second.pdf'],
  )
  assert.equal(projects[0].title, 'Edited')
  await run('delete', 'test')
  assert.deepEqual(await readdir(join(root, 'files')), [])
})
test('reject unsafe links, invalid dates and incorrect categories before saving', async (t) => {
  const { run, save, first } = await fixture(t)
  const draft = { ...base, section: 'education', kind: 'Diploma' }
  await assert.rejects(save({ ...draft, date: '2025-02-30' }), /valid date/)
  for (const body of [[], [''], ['Valid text', null], { text: 'invalid' }])
    await assert.rejects(save({ ...draft, body }), /bullet points/)
  await assert.rejects(save({ ...draft, links: [{ url: 'javascript:1', label: 'x' }] }), /URL/)
  await assert.rejects(save({ ...base, section: 'projects', category: 'Bad' }), /category/)
  await assert.rejects(save({ ...draft, internalNotes: 'private' }), /Unexpected draft field/)
  await assert.rejects(save({ ...draft, section: 'career' }), /kind/)
  await assert.rejects(save({ ...draft, image: first }), /image/)
  assert.deepEqual((await run('list')).education, [])
})
test('prevent unlinked documents from shipping', async (t) => {
  const { root, first, run } = await fixture(t)
  await run('resume', first)
  await writeFile(join(root, 'files', 'private.pdf'), '%PDF-1.7')
  await assert.rejects(run('check'), /Unlinked/)
})
test('example calculator outputs', () => {
  assert.deepEqual(tools.filter.compute(10, 22), ['723.4 Hz', '220 μs'])
  assert.deepEqual(tools.strain.compute(500, 5), ['1.25 mV', '0.1 %'])
  assert.deepEqual(tools.drive.compute(3000, 15), ['200 rpm', '3,200 Hz'])
})
