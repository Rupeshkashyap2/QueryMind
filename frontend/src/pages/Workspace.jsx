import { Check, Copy, Loader2, Play, Sparkles, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Results from '../components/results/Results'
import PageHeader from '../components/ui/PageHeader'
import { card, field, muted, primary, secondary } from '../components/ui/styles'
import SchemaExplorer from '../components/workspace/SchemaExplorer'
import { errorMessage, executeSql, generateSql } from '../services/api'

const EXAMPLES = [
  'Show me the top 5 products based on total sales',
  'Show total sales by region',
  'Show monthly sales in 2026',
]

function Steps({ current }) {
  return (
    <ol className="mb-4 flex flex-wrap gap-2 text-sm">
      {['Ask', 'Review SQL', 'Results'].map((label, i) => (
        <li key={label} aria-current={i === current ? 'step' : undefined} className={`flex items-center gap-2 rounded-full px-3 py-1 ${i <= current ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : `bg-slate-100 dark:bg-slate-900 ${muted}`}`}>
          <span className="font-semibold">{i + 1}</span> {label}
        </li>
      ))}
    </ol>
  )
}

export default function Workspace() {
  const [params] = useSearchParams()
  const [question, setQuestion] = useState(params.get('q') ?? '')
  const [sql, setSql] = useState('')
  const [explanation, setExplanation] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('') // '', 'generate' or 'execute'
  const [copied, setCopied] = useState(false)

  async function generate() {
    setBusy('generate')
    setError('')
    setSql('')
    setExplanation('')
    setResult(null)
    try {
      const { data } = await generateSql(question.trim())
      setSql(data.sql ?? '')
      setExplanation(data.explanation)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy('')
    }
  }

  async function execute() {
    setBusy('execute')
    setError('')
    setResult(null)
    try {
      const { data } = await executeSql(sql)
      setResult(data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy('')
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(sql)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setError('Could not copy. Select the SQL and copy it manually.')
    }
  }

  const canGenerate = question.trim().length >= 3 && !busy
  const canExecute = sql.trim() !== '' && !busy

  // Ctrl+Enter (Cmd+Enter on Mac) runs the step for that box.
  const onCtrlEnter = (action, allowed) => (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && allowed) action()
  }

  return (
    <>
      <PageHeader title="Query Workspace">Ask a question, check the SQL, then run it.</PageHeader>
      <Steps current={result ? 2 : sql ? 1 : 0} />

      <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
        <SchemaExplorer onPick={(name) => setQuestion((q) => `${q}${q && !q.endsWith(' ') ? ' ' : ''}${name}`)} />

        <div className="space-y-4">
          <section className={card}>
            <label htmlFor="question" className="font-semibold">Ask a question</label>
            <textarea id="question" rows={2} maxLength={500} value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={onCtrlEnter(generate, canGenerate)} placeholder="For example: Show total sales by region" className={`${field} mt-2`} />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" onClick={generate} disabled={!canGenerate} className={primary}>
                {busy === 'generate' ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {busy === 'generate' ? 'Generating...' : 'Generate SQL'}
              </button>
              {EXAMPLES.map((example) => (
                <button key={example} type="button" onClick={() => setQuestion(example)} className="rounded-full border border-slate-300 px-3 py-1 text-xs hover:border-indigo-400 dark:border-slate-700">
                  {example}
                </button>
              ))}
            </div>
          </section>

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
              <TriangleAlert size={18} className="shrink-0" /> {error}
            </p>
          )}

          <section className={card}>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sql" className="font-semibold">SQL (review before running)</label>
              <button type="button" onClick={copy} disabled={!sql} className={`${secondary} disabled:opacity-40`}>
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            {explanation && <p className={`mt-1 text-sm ${muted}`}>{explanation}</p>}
            <textarea
              id="sql"
              rows={5}
              spellCheck={false}
              value={sql}
              onChange={(e) => {
                setSql(e.target.value)
                setResult(null) // old results no longer match the SQL
              }}
              onKeyDown={onCtrlEnter(execute, canExecute)}
              placeholder={busy === 'generate' ? 'Writing your query...' : 'Generated SQL appears here. You can edit it.'}
              className="mt-2 w-full rounded-xl bg-slate-900 p-4 font-mono text-sm text-emerald-300 outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-black/40"
            />
            <button type="button" onClick={execute} disabled={!canExecute} className={`mt-2 ${primary}`}>
              {busy === 'execute' ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
              {busy === 'execute' ? 'Running...' : 'Execute query'}
            </button>
          </section>

          {busy === 'execute' && <div className="h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-900" />}
          {result && <Results result={result} />}
        </div>
      </div>
    </>
  )
}
