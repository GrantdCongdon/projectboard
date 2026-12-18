import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdtemp, rm, cp, writeFile, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { strict as assert } from 'node:assert'
import { content } from '../content.mjs'

const root = await mkdtemp(join(tmpdir(), 'portfolio-browser-'))
const publicDir = join(root, 'public')
await cp('public/images', join(publicDir, 'images'), { recursive: true })
await cp('public/mark.svg', join(publicDir, 'mark.svg'))
const manifest = join(publicDir, 'portfolio.json')
const profile = JSON.parse(await readFile('public/portfolio.json', 'utf8'))
await writeFile(
  manifest,
  JSON.stringify({
    ...profile,
    showExamples: true,
    resume: null,
    projects: [],
    education: [],
    career: [],
    leadership: [],
  }),
)
const server = await createServer({ publicDir, cacheDir: join(root, 'cache'), server: { port: 5199 } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  const pdf = await page.pdf()
  const docs = ['first.pdf', 'second.pdf'].map((name) => join(root, name))
  for (const file of docs) await writeFile(file, pdf)
  await server.listen()
  const url = server.resolvedUrls.local[0]
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = (text) => page.getByText(text, { exact: true }).first().click()
  const dialog = page.getByRole('dialog')
  const close = async () => {
    await button('Close').click()
    await dialog.waitFor({ state: 'hidden' })
  }
  const layout = async (width) => {
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(() => document.fonts.ready)
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
      false,
      'Overflow at ' + width,
    )
  }
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => localStorage.setItem('portfolio-theme', 'light'))
  await page.goto(url)
  await page.waitForSelector('h1')
  await page.locator('figure img[src$="/die.webp"]').waitFor()
  assert.equal(await page.locator('#overview figure img').count(), 1)
  assert.equal(await page.locator('#overview figure button').count(), 0)
  const checkTheme = async (theme) => {
    const dark = theme === 'dark'
    await button(dark ? 'Switch to light mode' : 'Switch to dark mode').waitFor()
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme)
    assert.equal(await page.locator('html').evaluate((el) => getComputedStyle(el).colorScheme), theme)
    assert.equal(
      await page.locator('meta[name="theme-color"]').getAttribute('content'),
      dark ? '#0b1321' : '#ffffff',
    )
  }
  await checkTheme('dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await checkTheme('light')
  await button('Switch to dark mode').click()
  await page.reload()
  await checkTheme('dark')
  // A browser change that matches a manual choice must also release that choice.
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.waitForFunction(() => localStorage.getItem('portfolio-theme-override') === null)
  await page.emulateMedia({ colorScheme: 'light' })
  await checkTheme('light')
  await page.reload()
  await checkTheme('light')
  await click('Résumé')
  await dialog.getByText(/hasn’t been published/).waitFor()
  await close()
  await click('View projects')
  await click('Academic')
  assert.equal(await page.locator('.project').count(), 1)
  await click('Professional')
  assert.equal(await page.locator('.project').count(), 2)
  await click('Sensor Signal Filtering')
  await dialog.getByText('220 μs').waitFor()
  await page.getByRole('slider').first().press('ArrowRight')
  await dialog.getByText('242 μs').waitFor()
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await click('All')
  for (const width of [320, 390, 768, 1024, 1440]) await layout(width)
  console.log('Desktop, mobile, theme, RFIC illustration, example filters and calculator passed')

  const draft = join(root, 'draft.json')
  async function add(section, id, fields, files = []) {
    await writeFile(
      draft,
      JSON.stringify({
        section,
        id,
        title: id,
        summary: 'A sample summary.',
        date: '2026-04-03',
        ...fields,
      }),
    )
    await content(publicDir, ['save', draft, ...files])
  }
  await add('projects', 'capstone', { category: 'Academic', body: 'Design notes.' }, docs)
  const careerBullets = ['First accomplishment', 'Second accomplishment']
  await add('career', 'new-role', {
    kind: 'Role',
    organization: 'Example company',
    body: careerBullets,
    date: '2026-05',
    endDate: '2026-08',
  })
  await add('career', 'milestone', { kind: 'Update', date: '2026-09-15' })
  const leadershipBullets = ['Organized workshops', 'Led the design team']
  await add('leadership', 'student-lead', {
    kind: 'Role',
    date: '2025-10',
    endDate: 'present',
    body: leadershipBullets,
  })
  await add('education', 'expected-degree', {
    kind: 'Degree',
    date: '2027-08',
    expected: true,
    summary: undefined,
    concentrations: ['Optics'],
    minors: ['Mathematics', 'Economics'],
    gpa: 3.8,
    relevantCoursework: ['Circuits', 'Signals'],
  })
  await add('education', 'degree', { kind: 'Diploma' }, [docs[0]])
  await add('education', 'course', { kind: 'Update' })
  await page.goto(url + '#resume')
  await page.reload()
  await dialog.getByText(/hasn’t been published/).waitFor()
  await page.locator('#education').getByText('Expected Aug 2027').waitFor()
  await page.locator('#leadership').getByText('Oct 2025 – Present').waitFor()
  await page.locator('#career').getByText('May 2026 – Aug 2026').waitFor()
  await close()
  await content(publicDir, ['resume', docs[0]])
  await page.reload()
  await page.waitForSelector('h1')
  assert.equal(await page.locator('.project').count(), 1)
  const resumeURL = new URL('files/Resume.pdf', url).href
  const links = page.getByRole('link', { name: 'Résumé', exact: true })
  assert.equal(await links.count(), 2)
  for (const link of await links.all()) {
    const popup = page.waitForEvent('popup')
    await link.click()
    const viewer = await popup
    await viewer.waitForURL(resumeURL, { waitUntil: 'commit' })
    await viewer.close()
  }
  const response = await page.request.get(resumeURL)
  assert.match(response.headers()['content-type'], /^application\/pdf/)
  assert.deepEqual(await response.body(), pdf)
  const legacy = await browser.newPage()
  await legacy.goto(url + '#resume')
  await legacy.waitForURL(resumeURL, { waitUntil: 'commit', timeout: 6000 })
  await legacy.close()
  await click('capstone')
  const first = await page.locator('iframe').getAttribute('src')
  await click('second.pdf')
  assert.notEqual(first, await page.locator('iframe').getAttribute('src'))
  await page.reload()
  await dialog.getByText('Design notes.').waitFor()
  await close()
  assert.deepEqual(await page.locator('#career h3').allTextContents(), ['milestone', 'new-role'])
  await layout(390)
  await button('Open navigation').click()
  await page.getByRole('navigation').getByText('Education').click()
  const timeline = page.locator('#education')
  assert.deepEqual(await timeline.locator('dd').allTextContents(), [
    'Optics',
    'Mathematics, Economics',
    '3.8',
  ])
  await click('expected-degree')
  await dialog.getByRole('heading', { name: 'expected-degree' }).waitFor()
  assert.deepEqual(await dialog.locator('dt').allTextContents(), [
    'Concentration',
    'Minors',
    'GPA',
    'Relevant coursework',
  ])
  assert.deepEqual(await dialog.locator('dd').allTextContents(), [
    'Optics',
    'Mathematics, Economics',
    '3.8',
    'Circuits',
    'Signals',
  ])
  await close()
  await click('degree')
  await dialog.locator('iframe').waitFor()
  await close()
  await click('course')
  await dialog.getByText('A sample summary.').waitFor()
  assert.equal(await dialog.locator('dl').count(), 0)
  await close()
  await click('new-role')
  await dialog.getByText(/Example company/).waitFor()
  assert.deepEqual(await dialog.getByRole('listitem').allTextContents(), careerBullets)
  assert.equal(await dialog.getByText('A sample summary.').count(), 0)
  await close()
  await button('Open navigation').click()
  const leadershipLabel = 'Leadership and Involvement'
  await page.getByRole('link', { name: leadershipLabel, exact: true }).click()
  await page.waitForURL(url + '#leadership')
  await page
    .locator('#leadership')
    .getByRole('heading', { name: leadershipLabel, exact: true })
    .waitFor()
  await click('student-lead')
  await dialog.getByText('Oct 2025 – Present').waitFor()
  await page.reload()
  await dialog.getByText('student-lead').waitFor()
  assert.deepEqual(await dialog.getByRole('listitem').allTextContents(), leadershipBullets)
  assert.equal(await page.locator('form,input[type=file],textarea').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Résumé, project PDFs, deep links, career timeline, education updates and diploma passed')
} finally {
  await browser?.close()
  await server.close()
  await rm(root, { recursive: true, force: true })
}
