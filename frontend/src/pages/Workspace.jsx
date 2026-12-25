import { useState } from 'react'
import ResultsTable from '../components/workspace/ResultsTable'
import SchemaExplorer from '../components/workspace/SchemaExplorer'
import { errorMessage, executeSql, generateSql } from '../services/api'

const EXAMPLES = [
  'Show me the top 5 products based on total sales',
  'Show total sales by region',
  'Show monthly sales in 2026',
]

const card = 'rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900'
const field =
  'mt-2 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 outline-indigo-500 dark:border-slate-700'
const primary =
  'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50'

export default function Workspace() {
  const [question, setQuestion] = useState('')
  const [sql, setSql] = useState('')
  const [explanation, setExplanation] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('') // '', 'generate' or 'execute'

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

  const canGenerate = question.trim().length >= 3 && !busy
  const canExecute = sql.trim() !== '' && !busy

  // Ctrl+Enter (Cmd+Enter on Mac) runs the step for that box.
  const onCtrlEnter = (action, allowed) => (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && allowed) action()
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Query Workspace</h1>

      <div className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        <SchemaExplorer />

        <div className="space-y-4">
          <section className={card}>
            <label htmlFor="question" className="font-semibold">
              Ask a question
            </label>
            <textarea
              id="question"
              rows={2}
              maxLength={500}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={onCtrlEnter(generate, canGenerate)}
              placeholder="For example: Show total sales by region"
              className={field}
            />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button type="button" onClick={generate} disabled={!canGenerate} className={primary}>
                {busy === 'generate' ? 'Generating...' : 'Generate SQL'}
              </button>
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuestion(example)}
                  className="rounded-full border border-slate-300 px-3 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  {example}
                </button>
              ))}
            </div>
          </section>

          {error && (
            <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
              {error}
            </p>
          )}

          <section className={card}>
            <label htmlFor="sql" className="font-semibold">
              SQL (review before running)
            </label>
            {explanation && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{explanation}</p>}
            <textarea
              id="sql"
              rows={6}
              spellCheck={false}
              value={sql}
              onChange={(e) => {
                setSql(e.target.value)
                setResult(null) // old results no longer match the SQL
              }}
              onKeyDown={onCtrlEnter(execute, canExecute)}
              placeholder="Generated SQL appears here. You can edit it."
              className={`${field} font-mono text-sm`}
            />
            <button type="button" onClick={execute} disabled={!canExecute} className={`mt-2 ${primary}`}>
              {busy === 'execute' ? 'Running...' : 'Execute query'}
            </button>
          </section>

          {result && <ResultsTable result={result} />}
        </div>
      </div>
    </>
  )
}
