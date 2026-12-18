import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Download, FileText, X } from 'lucide-react'
import {
  dateLabel,
  type DocumentFile,
  type EducationFields,
  type Link,
  type Project,
  type Update,
} from './model'
import { tools } from './examples'

export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === ref.current) close()
      }}
    >
      <div className="dialog-body">
        <div className="dialog-top">
          <span className="eyebrow">{title}</span>
          <button className="square" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Links({ links }: { links?: Link[] }) {
  if (!links?.length) return null
  return (
    <div className="links">
      {links.map(({ label, url }) => (
        <a key={url} href={url} target="_blank" rel="noreferrer">
          {label}
          <ArrowUpRight />
        </a>
      ))}
    </div>
  )
}

function Documents({ files }: { files: DocumentFile[] }) {
  const [index, choose] = useState(0)
  const doc = files[index]
  const url = './' + doc.path
  return (
    <section className="documents" aria-label="PDF documents">
      {files.length > 1 && (
        <div className="file-tabs">
          {files.map((f, i) => (
            <button key={f.path} aria-pressed={i === index} onClick={() => choose(i)}>
              {f.name}
            </button>
          ))}
        </div>
      )}
      <div className="file-row">
        <FileText />
        <strong>{doc.name}</strong>
        <a href={url} target="_blank" rel="noreferrer">
          Open PDF <ArrowUpRight />
        </a>
        <a className="square" href={url} download title="Download PDF" aria-label="Download PDF">
          <Download />
        </a>
      </div>
      <iframe src={url + '#view=FitH'} title={doc.name} key={url} />
    </section>
  )
}

function Calculator({ id }: { id: NonNullable<Project['example']> }) {
  const { inputs, outputs, compute } = tools[id]
  const [values, setValues] = useState<number[]>(inputs.map((input) => input[4]))
  const results = compute(values[0], values[1])
  return (
    <section className="calculator" aria-label="Interactive example">
      {inputs.map(([label, unit, min, max], i) => (
        <label key={label}>
          {label}
          <strong>
            {values[i].toLocaleString('en-US')} {unit}
          </strong>
          <input
            type="range"
            min={min}
            max={max}
            value={values[i]}
            onChange={(e) =>
              setValues(values.map((v, index) => (index === i ? Number(e.target.value) : v)))
            }
          />
        </label>
      ))}
      <div className="readings" aria-live="polite">
        {results.map((value, i) => (
          <div key={i}>
            <small>{outputs[i]}</small>
            <output>{value}</output>
          </div>
        ))}
      </div>
    </section>
  )
}

export function EducationDetails({
  item,
  compact = false,
}: {
  item: EducationFields
  compact?: boolean
}) {
  const { concentrations = [], minors = [], relevantCoursework = [] } = item
  const gpa = item.gpa?.toString().trim()
  const rows = [
    { label: concentrations.length === 1 ? 'Concentration' : 'Concentrations', values: concentrations },
    {
      label: minors.length === 1 ? 'Minor' : 'Minors',
      values: minors.length ? [minors.join(', ')] : [],
    },
    { label: 'GPA', values: gpa ? [gpa] : [] },
    { label: 'Relevant coursework', values: compact ? [] : relevantCoursework },
  ].filter(({ values }) => values.length)
  if (!rows.length) return null
  return (
    <dl className="academic-details">
      {rows.map(({ label, values }) => (
        <div key={label}>
          <dt>{label}</dt>
          {values.map((value, index) => (
            <dd key={index}>{value}</dd>
          ))}
        </div>
      ))}
    </dl>
  )
}

export function Story({ item }: { item: Project | Update }) {
  const example = 'example' in item ? item.example : null
  return (
    <article>
      <h2>{item.title}</h2>
      {(item.organization || item.date) && (
        <p className="subtle">{[item.organization, dateLabel(item)].filter(Boolean).join(' · ')}</p>
      )}
      {item.summary && !Array.isArray(item.body) && <p className="lead">{item.summary}</p>}
      {'kind' in item && <EducationDetails item={item} />}
      {example && <Calculator id={example} />}
      {!example && item.image && (
        <div>
          <img className="article-image" src={'./' + item.image} alt={item.alt || ''} />
          {item.caption && <small>{item.caption}</small>}
        </div>
      )}
      {Array.isArray(item.body) ? (
        <ul className="prose">
          {item.body.map((point, index) => (
            <li key={index}>{point}</li>
          ))}
        </ul>
      ) : (
        item.body && <p className="prose">{item.body}</p>
      )}
      <Links links={item.links} />
      {!!item.documents?.length && <Documents files={item.documents} />}
    </article>
  )
}
