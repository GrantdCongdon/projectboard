import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const profile = JSON.parse(await readFile('public/portfolio.json', 'utf8'))
const roles = profile.career.filter((item) => Array.isArray(item.body))
const involvement = (profile.leadership ?? []).filter((item) => Array.isArray(item.body))
const projectId = profile.projects[0]?.id ?? (profile.showExamples && 'sensor-filter')
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (error) => errors.push(error))
  for (const [width, height, hash, name] of [
    [1440, 900, '', 'home'],
    [390, 844, '', 'mobile'],
    [320, 700, '', 'narrow'],
    [768, 1024, '', 'portrait'],
    [1366, 768, 'projects/' + projectId, 'project'],
    [1366, 768, 'education', 'education'],
    ...profile.education
      .slice(0, 2)
      .map((entry, index) =>
        index === 0
          ? [1366, 768, 'education/' + entry.id, 'degree']
          : [390, 844, 'education/' + entry.id, 'degree-mobile'],
      ),
    ...roles
      .slice(0, 2)
      .map((role, index) =>
        index === 0
          ? [1366, 768, 'career/' + role.id, 'career']
          : [390, 844, 'career/' + role.id, 'career-mobile'],
      ),
    ...(involvement.length
      ? [
          [1366, 768, 'leadership', 'leadership'],
          [390, 844, 'leadership', 'leadership-mobile'],
        ]
      : []),
    ...involvement.map((role, index) => [
      ...(index % 2 ? [390, 844] : [1366, 768]),
      'leadership/' + role.id,
      'leadership-' + role.id,
    ]),
    [1024, 768, '', 'tablet'],
    [1440, 900, '', 'dark'],
  ]) {
    if (name === 'project' && !projectId) continue
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ colorScheme: name === 'dark' ? 'dark' : 'light' })
    await page.goto('http://127.0.0.1:5173/#' + hash)
    await page.waitForSelector('h1')
    if (hash.includes('/')) await page.getByRole('dialog').waitFor()
    else await page.getByRole('dialog').waitFor({ state: 'hidden' })
    if (hash === 'education' || hash === 'leadership')
      await page.locator('#' + hash).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    if (hash.startsWith('education/')) {
      const entry = profile.education.find((item) => hash === 'education/' + item.id)
      await page.getByRole('dialog').getByRole('heading', { name: entry.title }).waitFor()
    }
    if (hash.startsWith('career/') || hash.startsWith('leadership/')) {
      const [section, id] = hash.split('/')
      const role = profile[section].find((item) => item.id === id)
      const dialog = page.getByRole('dialog')
      await dialog.getByRole('heading', { name: role.title }).waitFor()
      assert.deepEqual(await dialog.getByRole('listitem').allTextContents(), role.body)
    }
    if (name === 'dark') await page.getByLabel('Switch to light mode').waitFor()
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = 'eager'
          return i.decode()
        }),
      )
    })
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      'Overflow at ' + width,
    )
    await page.screenshot({
      path: join(tmpdir(), 'portfolio-' + name + '.png'),
      fullPage: name === 'home',
    })
    if (name === 'home' && profile.resume) {
      const link = page.getByRole('link', { name: 'Résumé', exact: true }).first()
      const response = await page.request.get(await link.evaluate((element) => element.href))
      assert.match(response.headers()['content-type'], /^application\/pdf/)
      assert.ok((await response.body()).equals(await readFile(join('public', profile.resume.path))))
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
