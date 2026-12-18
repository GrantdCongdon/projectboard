import { randomUUID } from 'node:crypto'
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { projectCategories } from './src/model.ts'

const sections = ['projects', 'career', 'education', 'leadership']
const educationLists = ['concentrations', 'minors', 'relevantCoursework']
const educationFields = [...educationLists, 'gpa']
const validText = (value) => typeof value === 'string' && value.trim().length > 0
const requireValue = (test, message) => {
  if (!test) throw new Error(message)
}
const manifest = (root) => join(root, 'portfolio.json')
const readJSON = async (file) => JSON.parse(await readFile(file, 'utf8'))
const resumePath = 'files/Resume.pdf'
const isManaged = (path) =>
  path === resumePath || /^files\/[a-f0-9-]{36}\.(pdf|jpg|jpeg|webp|png)$/i.test(path)
const references = (data) =>
  new Set(
    [
      data.resume?.path,
      ...sections.flatMap((section) =>
        (data[section] ?? []).flatMap((post) => [
          post.image,
          ...(post.documents ?? []).map((doc) => doc.path),
        ]),
      ),
    ].filter(Boolean),
  )

function validDate(date) {
  return (
    typeof date === 'string' &&
    /^\d{4}-\d{2}(-\d{2})?$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, date.length) === date
  )
}

function checkLinks(links = []) {
  requireValue(Array.isArray(links), 'Links should be an array.')
  for (const link of links) {
    requireValue(
      validText(link.label) &&
        URL.canParse(link.url) &&
        ['https:', 'http:', 'mailto:'].includes(new URL(link.url).protocol),
      'Each link needs a label and an HTTP, HTTPS or mailto URL.',
    )
  }
}

export function validate(data) {
  for (const key of ['name', 'role', 'intro']) requireValue(validText(data[key]), 'Missing ' + key)
  requireValue(typeof data.showExamples === 'boolean', 'Set showExamples to true or false.')
  checkLinks(data.links)
  const document = (doc) =>
    requireValue(
      validText(doc?.name) && /^files\/[\w-]+\.pdf$/i.test(doc.path),
      'Invalid document name or PDF path.',
    )
  if (data.resume !== null) document(data.resume)
  const ids = new Set()
  for (const section of sections) {
    if (section === 'leadership' && data[section] === undefined) continue
    requireValue(Array.isArray(data[section]), 'Missing ' + section + ' list.')
    for (const post of data[section]) {
      requireValue(
        validText(post.id) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.id) && !ids.has(post.id),
        'Use a unique lowercase ID with optional hyphens.',
      )
      ids.add(post.id)
      requireValue(validText(post.title), 'Each entry needs a title.')
      const hasRoleBullets = post.kind === 'Role' && section !== 'projects' && Array.isArray(post.body)
      if (section === 'education' || hasRoleBullets)
        requireValue(post.summary == null || typeof post.summary === 'string', 'Use text for summary.')
      else requireValue(validText(post.summary), 'Each entry needs a summary.')
      if (section === 'education') {
        for (const field of educationLists) {
          if (post[field] !== undefined)
            requireValue(
              Array.isArray(post[field]) && post[field].every(validText),
              'Use an array of nonempty strings for ' + field + '.',
            )
        }
        requireValue(
          post.gpa == null ||
            typeof post.gpa === 'string' ||
            (Number.isFinite(post.gpa) && post.gpa >= 0),
          'Use a number, text or null for gpa.',
        )
      } else {
        requireValue(
          !educationFields.some((field) => field in post),
          'Academic fields belong in education.',
        )
      }
      requireValue(
        (section === 'projects' && post.date == null) || validDate(post.date),
        'Use a valid date in YYYY-MM or YYYY-MM-DD format.',
      )
      if (post.endDate != null)
        requireValue(
          post.date &&
            (post.endDate === 'present' ||
              (validDate(post.endDate) &&
                post.endDate.length === post.date.length &&
                post.endDate >= post.date)),
          'Use an endDate of present or a date on or after the start in the same format.',
        )
      if (post.expected != null)
        requireValue(
          section === 'education' &&
            typeof post.expected === 'boolean' &&
            !(post.expected && post.endDate),
          'Use expected only for an education date without an endDate.',
        )
      if (post.body != null)
        requireValue(
          typeof post.body === 'string' ||
            (Array.isArray(post.body) && post.body.length > 0 && post.body.every(validText)),
          'Use text or a nonempty list of bullet points for body.',
        )
      for (const key of ['organization', 'alt', 'caption'])
        requireValue(post[key] == null || typeof post[key] === 'string', 'Use text for ' + key)
      if (section === 'projects')
        requireValue(
          projectCategories.includes(post.category),
          'Project category must be one of ' + projectCategories.join(', ') + '.',
        )
      else
        requireValue(
          (section === 'education'
            ? ['Update', 'Degree', 'Diploma', 'Certificate']
            : ['Update', 'Role']
          ).includes(post.kind),
          'Check the entry kind for ' + section + '.',
        )
      requireValue(!('example' in post), 'The example flag is reserved for the built-in studies.')
      if (post.image)
        requireValue(
          /^(images|files)\/[\w-]+\.(png|jpe?g|webp)$/i.test(post.image),
          'Use a local image from files/ or images/.',
        )
      if (post.documents !== undefined) {
        requireValue(Array.isArray(post.documents), 'Documents should be an array.')
        post.documents.forEach(document)
      }
      checkLinks(post.links)
    }
  }
}

function checkFile(path, bytes) {
  const type = extname(path).toLowerCase()
  const matches =
    type === '.pdf'
      ? bytes.subarray(0, 5).toString() === '%PDF-'
      : type === '.webp'
        ? bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP'
        : type === '.png'
          ? bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
          : ['.jpg', '.jpeg'].includes(type) && bytes.subarray(0, 3).toString('hex') === 'ffd8ff'
  requireValue(matches, 'Invalid file or extension for ' + basename(path))
}

async function checkPublished(root, data) {
  validate(data)
  const paths = references(data)
  for (const path of paths) checkFile(path, await readFile(join(root, path)))
  const files = await readdir(join(root, 'files')).catch((err) => {
    if (err.code === 'ENOENT') return []
    throw err
  })
  for (const name of files)
    requireValue(
      paths.has('files/' + name),
      'Unlinked public file. Review public/files/' + name + ' before publishing.',
    )
}

// Only this local command writes data. The React site reads the manifest and its public files.
export async function content(root, [action, arg, ...pdfs]) {
  const data = await readJSON(manifest(root))
  if (action === 'check' || action === 'list') {
    await checkPublished(root, data)
    return action === 'list' ? data : 'Portfolio and attachments verified.'
  }
  validate(data)
  const before = references(data)
  const replacingResume = data.resume?.path === resumePath
  const pending = new Map()
  async function stage(file, image = false) {
    const bytes = await readFile(file)
    checkFile(file, bytes)
    const ext = extname(file).toLowerCase()
    requireValue(
      image ? ext !== '.pdf' : ext === '.pdf',
      image ? 'Use a PNG, JPEG or WebP image.' : 'Choose a PDF.',
    )
    const path = action === 'resume' ? resumePath : 'files/' + randomUUID() + ext
    pending.set(path, bytes)
    return path
  }
  if (action === 'resume') {
    requireValue(arg && pdfs.length === 0, 'Supply one résumé PDF or the word remove.')
    data.resume = arg === 'remove' ? null : { name: data.name + ' — Résumé', path: await stage(arg) }
  } else if (action === 'save') {
    requireValue(arg, 'Supply a JSON draft and optional PDF paths.')
    const { section, ...draft } = await readJSON(arg)
    requireValue(
      sections.includes(section),
      'Section must be projects, career, education or leadership.',
    )
    const allowed = [
      'id',
      'title',
      'date',
      'endDate',
      'expected',
      'summary',
      'body',
      'image',
      'alt',
      'caption',
      'organization',
      'links',
      'documents',
      ...(section === 'education' ? educationFields : []),
      section === 'projects' ? 'category' : 'kind',
    ]
    for (const key of Object.keys(draft))
      requireValue(allowed.includes(key), 'Unexpected draft field: ' + key)
    const list = (data[section] ??= [])
    const index = list.findIndex((item) => item.id === draft.id)
    const entry = { ...list[index], ...draft }
    if (draft.image && !/^(images|files)\/[\w-]+\.(png|jpe?g|webp)$/i.test(draft.image)) {
      entry.image = await stage(resolve(dirname(arg), draft.image), true)
    }
    if (pdfs.length) {
      entry.documents = []
      for (const file of pdfs) entry.documents.push({ name: basename(file), path: await stage(file) })
    }
    if (index < 0) list.unshift(entry)
    else list[index] = entry
  } else if (action === 'delete') {
    const section = sections.find((key) => data[key]?.some((item) => item.id === arg))
    requireValue(section, 'Entry not found.')
    data[section] = data[section].filter((item) => item.id !== arg)
  } else throw new Error('Choose check, list, resume, save or delete. See README.md for examples.')

  validate(data)
  const after = references(data)
  for (const path of after) if (!pending.has(path)) checkFile(path, await readFile(join(root, path)))
  if (pending.size) await mkdir(join(root, 'files'), { recursive: true })
  for (const [path, bytes] of pending) {
    const destination = join(root, path)
    if (path === resumePath && replacingResume) {
      const temp = destination + '.' + randomUUID() + '.tmp'
      await writeFile(temp, bytes, { flag: 'wx' })
      await rename(temp, destination)
    } else await writeFile(destination, bytes, { flag: 'wx' })
  }
  await writeFile(manifest(root) + '.tmp', JSON.stringify(data, null, 2) + '\n')
  await rename(manifest(root) + '.tmp', manifest(root))
  for (const path of before)
    if (!after.has(path) && isManaged(path))
      await unlink(join(root, path)).catch((err) => {
        if (err.code !== 'ENOENT') throw err
      })
  return 'Saved locally. Review public/ before publishing.'
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(await content('public', process.argv.slice(2)))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
