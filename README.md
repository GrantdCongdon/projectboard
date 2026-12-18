# Grant Congdon · Electrical Engineer

This React and TypeScript portfolio uses Vite. The site is read-only. The publishing commands run locally, and no visitor account or web editor is required.

Run `npm ci` with Node 22.22.2 or newer after a fresh checkout. Run `npm start` for a local preview.

## Add your résumé

From the project directory, give the command the path to a PDF you are ready to publish.

```sh
npm run content -- resume "$HOME/Downloads/Resume.pdf"
```

The command copies the file unchanged to `public/files/Resume.pdf`. Both résumé links open this PDF directly for printing and downloading. Run the command again whenever you update the source file. To remove it, run `npm run content -- resume remove`. Without a PDF the site shows an availability notice.

## Post a project, career update or diploma

1. Copy a [project](templates/project.json), [career](templates/career.json), [education](templates/education.json) or [diploma](templates/diploma.json) template into a drafts folder outside the repository.
2. Replace the sample fields. Give each entry a unique lowercase `id` with optional hyphens. A repeat save with the same ID updates the entry and keeps omitted fields. For a leadership role, use the career template and change `section` to `leadership`.
3. Run the applicable command below, adjusting paths to your copies. Add one or more PDF paths after any draft to attach them. Refresh the preview to see the result.

```sh
npm run content -- save ~/drafts/project.json ~/drafts/report.pdf ~/drafts/appendix.pdf
npm run content -- save ~/drafts/career.json
npm run content -- save ~/drafts/education.json
npm run content -- save ~/drafts/diploma.json ~/drafts/diploma.pdf
```

| Section | Field | Allowed values |
| --- | --- | --- |
| projects | category | Professional, Academic, Extracurricular |
| career | kind | Role, Update |
| leadership | kind | Role, Update |
| education | kind | Degree, Diploma, Certificate, Update |

- Use `date` in YYYY-MM or YYYY-MM-DD format. You can omit it on projects. Entries appear newest first, with undated projects in file order at the end.
- Use `"endDate": "present"` for a current role or give an end date with the same precision as the start date. Ongoing roles appear first.
- For an anticipated graduation, set `"expected": true` on the education entry. Set it to false and confirm the date when the degree is awarded.
- To add a cover or a scanned diploma, use `"image": "./cover.jpg"` and an `alt` description. The command resolves the path relative to the draft and accepts PNG, JPEG and WebP. Optional `caption` text appears below the image in the detail view.
- To link a repository, publication or profile, add a `links` array containing objects such as `{"label": "Source code", "url": "https://example.com/"}`.
- For paragraphs, use `body` text with `\n\n` between paragraphs. For bullets, use an array such as `"body": ["First point", "Second point"]`. The card keeps its short `summary` and the detail view shows the list. For roles with bullets in `career` or `leadership`, you can omit `summary`.
- On an update, new PDFs replace the group. Omit the PDF paths to keep the current files. Set `"documents": []` to clear them.
- Run `npm run content -- list` to find IDs, or `npm run content -- delete project-name` to remove an entry and its unshared managed attachments.

## Edit education

Each degree in the `education` array in [public/portfolio.json](public/portfolio.json) has its own fields. Use one string per concentration, minor or course. The timeline shows concentrations, minors and GPA. Opening a degree also shows its relevant coursework.

```json
{
  "concentrations": ["RF & Optical Engineering"],
  "minors": ["Mathematics", "Economics"],
  "gpa": 3.87,
  "relevantCoursework": []
}
```

Use `[]` to hide a list and `null` to hide GPA. A GPA can also be text if you want to include the scale. Education entries can include an optional `summary` for additional context.

## Edit the homepage

[public/portfolio.json](public/portfolio.json) contains the profile, optional contact links, résumé reference and all published entries. The three [interactive examples](src/examples.ts) use hypothetical inputs. They appear only while the project list is empty and `showExamples` is true. Set it to false to hide them even with an empty portfolio. Examples never populate the résumé. [Artwork notes](ARTWORK.md) include the prompts for the technical illustrations.

## Verify and publish

Run `npm test`, `npm run build`, then `npm run preview`. The build checks entry fields, linked files and leftover attachments in `public/files/`. For additional testing, `npm run test:browser` uses Chrome with a temporary portfolio and generated PDF fixtures. With the local site running on port 5173, `node tests/visual.mjs` captures desktop, tablet, mobile and dark-mode previews in the system temporary directory.

The local preview serves `public/`. The production build skips the original camera file `public/images/chip.jpg` and Finder metadata. Keep other private files outside `public/`. Review filenames, document metadata and sensitive details such as diploma IDs and signatures before publishing. A removed file can remain in Git history. Review `git status` and include the manifest and its referenced files together. When GitHub Pages uses GitHub Actions, the [deployment workflow](.github/workflows/deploy.yaml) publishes the built `dist/` directory on pushes to main.

## Restore the previous website

[Arbor, December 16, 2026](archives/arbor-2026-12-16.zip) contains the earlier tree site, built files, source, authoring command, tests, instructions, workflow and lockfile. Extract it into a separate folder, run `npm ci`, then `npm start`. The ZIP excludes Git history, secrets and installed packages. It lives outside the public site.
