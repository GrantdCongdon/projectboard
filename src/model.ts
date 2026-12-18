export type DocumentFile = { name: string; path: string }
export type Link = { label: string; url: string }
export const projectCategories = ['Professional', 'Academic', 'Extracurricular'] as const
export type Category = (typeof projectCategories)[number]
export type Post = {
  id: string
  title: string
  date?: string
  endDate?: string
  expected?: boolean
  organization?: string
  summary?: string
  body?: string | string[]
  image?: string
  alt?: string
  caption?: string
  documents?: DocumentFile[]
  links?: Link[]
}
export type Project = Post & {
  summary: string
  category: Category
  example?: 'filter' | 'strain' | 'drive'
}
export type EducationFields = {
  concentrations?: string[]
  minors?: string[]
  gpa?: number | string | null
  relevantCoursework?: string[]
}
export type Update = Post &
  EducationFields & {
    kind: 'Update' | 'Role' | 'Diploma' | 'Certificate' | 'Degree'
  }
export type Portfolio = {
  name: string
  role: string
  intro: string
  showExamples: boolean
  resume: DocumentFile | null
  links: Link[]
  projects: Project[]
  career: Update[]
  education: Update[]
  leadership: Update[]
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: date.length === 10 ? 'numeric' : undefined,
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function dateLabel({ date, endDate, expected }: Post) {
  if (!date) return ''
  const start = formatDate(date)
  if (expected) return 'Expected ' + start
  if (!endDate) return start
  return start + ' – ' + (endDate === 'present' ? 'Present' : formatDate(endDate))
}

export const newest = <T extends Post>(items: T[]) =>
  [...items].sort(
    (a, b) =>
      (b.endDate || b.date || '').localeCompare(a.endDate || a.date || '') ||
      (b.date || '').localeCompare(a.date || ''),
  )
