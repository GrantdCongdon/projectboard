import { createRoot } from 'react-dom/client'
import { useEffect, useLayoutEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  BriefcaseBusiness,
  FileText,
  GraduationCap,
  Users,
  Menu,
  Moon,
  Sun,
  X,
  Paperclip,
} from 'lucide-react'
import {
  dateLabel,
  newest,
  projectCategories,
  type Category,
  type Portfolio,
  type Project,
  type Update,
} from './model'
import { Dialog, EducationDetails, Links, Story } from './Details'
import { examples } from './examples'
import './style.css'

const coreSections = ['Overview', 'Projects', 'Career', 'Education']
const allSections = [...coreSections, 'Leadership']
const navigation = (data: Portfolio) => (data.leadership.length ? allSections : coreSections)
const sectionLabel = (section: string) =>
  section === 'Leadership' ? 'Leadership and Involvement' : section

const browserTheme = window.matchMedia('(prefers-color-scheme: dark)')
// The old portfolio-theme key was saved even when visitors never used the switch.
const overrideKey = 'portfolio-theme-override'
function savedOverride() {
  try {
    const saved = localStorage.getItem(overrideKey)
    if (saved === 'dark' || saved === 'light') return saved === 'dark'
  } catch {
    /* Storage can be disabled. */
  }
  return null
}

function ThemeSwitch() {
  const [browserDark, setBrowserDark] = useState(browserTheme.matches)
  const [override, setOverride] = useState(savedOverride)
  const dark = override ?? browserDark
  useEffect(() => {
    function followBrowser() {
      setBrowserDark(browserTheme.matches)
      setOverride(null)
    }
    browserTheme.addEventListener('change', followBrowser)
    return () => browserTheme.removeEventListener('change', followBrowser)
  }, [])
  useLayoutEffect(() => {
    const theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content =
      dark ? '#0b1321' : '#ffffff'
    try {
      if (dark === browserDark) localStorage.removeItem(overrideKey)
      else localStorage.setItem(overrideKey, theme)
    } catch {
      /* The switch still works without storage. */
    }
  }, [dark, browserDark])
  return (
    <button
      className="theme"
      aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' mode'}
      onClick={() => setOverride(dark === browserDark ? !dark : null)}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  )
}

function Header({ data, active }: { data: Portfolio; active: string }) {
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])
  return (
    <header>
      <div className="wrap header-inner">
        <a
          className="brand"
          href="#overview"
          onClick={() => setMenu(false)}
          aria-label={data.name + ' home'}
        >
          <img src="./mark.svg" alt="" />
          <span>{data.name}</span>
        </a>
        <nav id="navigation" aria-label="Main" className={menu ? 'expanded' : ''}>
          {navigation(data).map((section) => (
            <a
              key={section}
              href={'#' + section.toLowerCase()}
              aria-current={active === section.toLowerCase() ? 'location' : undefined}
              onClick={() => setMenu(false)}
            >
              {sectionLabel(section)}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeSwitch />
          <button
            className="menu"
            aria-label={menu ? 'Close navigation' : 'Open navigation'}
            aria-controls="navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function Illustration() {
  return (
    <figure>
      <div className="drawing">
        <i />
        <i />
        <i />
        <i />
        <img
          fetchPriority="high"
          src="./images/die.webp"
          alt="Blue line illustration of a bare silicon die with octagonal spirals, bond pads and fine metal traces"
        />
      </div>
      <figcaption>
        <b>Fig. 01</b> <span className="dash" /> 24GHz RFIC beamforming front-end
      </figcaption>
    </figure>
  )
}

function resumeLink({ resume }: Portfolio) {
  return resume
    ? {
        href: './' + resume.path,
        target: '_blank',
        rel: 'noopener noreferrer',
        title: 'Open printable résumé (PDF)',
      }
    : { href: '#resume' }
}

function Intro({ data }: { data: Portfolio }) {
  return (
    <section id="overview" className="hero" aria-label="Overview">
      <div className="wrap hero-inner">
        <div className="introduction">
          <h1>{data.name}</h1>
          <p className="intro">{data.intro}</p>
          <div className="hero-actions">
            <a className="btn primary" href="#projects">
              View projects <ArrowDown />
            </a>
            <a className="btn secondary" {...resumeLink(data)}>
              <FileText />
              Résumé
            </a>
          </div>
          <Links links={data.links} />
        </div>
        <Illustration />
      </div>
    </section>
  )
}

function Projects({ items }: { items: Project[] }) {
  const [filter, setFilter] = useState<Category | 'All'>('All')
  const shown = items.filter((item) => filter === 'All' || filter === item.category)
  return (
    <section className="projects wrap" id="projects">
      <div className="project-head">
        <h2>Projects</h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {(['All', ...projectCategories] as const).map((label) => (
            <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="project-grid" aria-live="polite">
        {shown.map((item) => (
          <a key={item.id} className="project" href={'#projects/' + item.id}>
            {item.image && (
              <div className="thumb">
                <img src={'./' + item.image} alt={item.alt || ''} loading="lazy" />
              </div>
            )}
            <div className="card-copy">
              <div className="meta">
                {item.category}
                {item.example ? ' · Example' : item.date ? ' · ' + item.date.slice(0, 4) : ''}
              </div>
              <h3>
                {item.title}
                <ArrowUpRight />
              </h3>
              <p>{item.summary}</p>
            </div>
          </a>
        ))}
        {!shown.length && (
          <p className="notice">
            No {filter === 'All' ? '' : filter.toLowerCase() + ' '}projects published yet.
          </p>
        )}
      </div>
    </section>
  )
}

const timelineIcons = { Career: BriefcaseBusiness, Education: GraduationCap, Leadership: Users }
function Timeline({ section, items }: { section: keyof typeof timelineIcons; items: Update[] }) {
  const Icon = timelineIcons[section]
  return (
    <section id={section.toLowerCase()} className="timeline">
      <h2>
        <Icon />
        {sectionLabel(section)}
      </h2>
      {items.length === 0 ? (
        <p className="empty">
          {section === 'Career'
            ? 'No career updates published yet.'
            : 'No academic updates or diplomas published yet.'}
        </p>
      ) : (
        <ol>
          {items.map((item) => (
            <li key={item.id}>
              <a href={'#' + section.toLowerCase() + '/' + item.id}>
                <div className="meta">
                  {dateLabel(item)}
                  {item.kind !== 'Role' && item.kind !== 'Degree' && ' · ' + item.kind}
                  {!!item.documents?.length && <Paperclip aria-label="Includes documents" />}
                </div>
                <h3>
                  {item.title}
                  <ArrowUpRight />
                </h3>
                {item.organization && <strong>{item.organization}</strong>}
                {item.summary && <p>{item.summary}</p>}
                {section === 'Education' && <EducationDetails item={item} compact />}
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function Site({ data }: { data: Portfolio }) {
  const [hash, route] = useState(location.hash)
  const [active, activate] = useState('overview')
  const sections = navigation(data)
  const projects = !data.projects.length && data.showExamples ? examples : data.projects
  const [section, id] = hash.substring(1).split('/')
  const selected =
    section === 'projects'
      ? projects.find((item) => item.id === id)
      : section === 'career' || section === 'education' || section === 'leadership'
        ? data[section].find((item) => item.id === id)
        : undefined

  useEffect(() => {
    const change = () => route(location.hash)
    function track() {
      const visible = sections
        .map((name) => name.toLowerCase())
        .filter(
          (name) => (document.getElementById(name)?.getBoundingClientRect().top ?? Infinity) <= 130,
        )
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3
      const requested = location.hash.slice(1).split('/')[0]
      const current = visible.at(-1) || 'overview'
      if (end && ['career', 'education', 'leadership'].includes(requested)) activate(requested)
      else if (
        end &&
        requested === 'projects' &&
        (document.getElementById('projects')?.getBoundingClientRect().top ?? 0) > 0
      )
        activate('projects')
      else if (
        current === 'education' &&
        requested === 'career' &&
        visible.includes('career') &&
        window.innerWidth > 760
      )
        activate('career')
      else activate(end && window.scrollY > 0 ? sections.at(-1)!.toLowerCase() : current)
    }
    function hashChanged() {
      change()
      track()
    }
    window.addEventListener('hashchange', hashChanged)
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    const target = location.hash.slice(1)
    if (sections.some((s) => s.toLowerCase() === target))
      document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
    track()
    return () => {
      window.removeEventListener('hashchange', hashChanged)
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [sections])
  useEffect(() => {
    // Keep existing links to #resume working with the original PDF.
    if (section === 'resume' && data.resume) {
      location.replace('./' + data.resume.path)
      return
    }
    document.title =
      (selected ? selected.title + ' | ' : section === 'resume' ? 'Résumé | ' : '') +
      data.name +
      ' — ' +
      data.role
  }, [data, section, selected])
  function close() {
    const anchor = section === 'resume' ? 'overview' : section
    history.replaceState(null, '', '#' + anchor)
    route(location.hash)
  }
  return (
    <>
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <Header data={data} active={active} />
      <main>
        <Intro data={data} />
        <Projects items={projects} />
        <div className="wrap updates">
          <Timeline section="Career" items={data.career} />
          <Timeline section="Education" items={data.education} />
          {data.leadership.length > 0 && <Timeline section="Leadership" items={data.leadership} />}
        </div>
      </main>
      <footer>
        <div className="wrap">
          <span>
            © {new Date().getFullYear()} {data.name}
          </span>
          <a {...resumeLink(data)}>
            Résumé <FileText />
          </a>
          <a href="#overview">
            Back to top <ArrowUp />
          </a>
        </div>
      </footer>
      {section === 'resume' && !data.resume && (
        <Dialog title="Résumé" close={close}>
          <article>
            <p className="notice">A résumé hasn’t been published yet.</p>
          </article>
        </Dialog>
      )}
      {selected && (
        <Dialog
          title={
            'category' in selected
              ? selected.category + (selected.example ? ' · Interactive example' : ' project')
              : selected.kind
          }
          close={close}
        >
          <Story item={selected} />
        </Dialog>
      )}
    </>
  )
}

const root = createRoot(document.getElementById('root')!)
fetch('./portfolio.json', { cache: 'no-cache' })
  .then((response) => response.json())
  .then((data: Portfolio) =>
    root.render(
      <Site
        data={{
          ...data,
          career: newest(data.career),
          education: newest(data.education),
          leadership: newest(data.leadership ?? []),
          projects: newest(data.projects),
        }}
      />,
    ),
  )
  .catch(() =>
    root.render(
      <main className="wrap notice" role="alert">
        The portfolio couldn’t load. <button onClick={() => location.reload()}>Try again</button>
      </main>,
    ),
  )
