import { useRef } from 'react'
import { tokenize } from '../../utils/sqlTokens'

// Both layers must use exactly the same text layout, or the colours drift.
const layer = 'm-0 h-40 w-full overflow-auto p-4 font-mono text-sm leading-6 whitespace-pre-wrap break-words [scrollbar-gutter:stable]'

export default function SqlEditor({ value, onChange, onKeyDown, placeholder }) {
  const colours = useRef(null)

  return (
    <div className="relative bg-zinc-950">
      <pre ref={colours} aria-hidden="true" className={`${layer} pointer-events-none text-zinc-200`}>
        {tokenize(value).map((part, i) => <span key={i} className={part.colour}>{part.text}</span>)}
        {'\n'}
      </pre>
      {/* The real input sits on top with see-through text. */}
      <textarea
        id="sql"
        spellCheck={false}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onScroll={(e) => { colours.current.scrollTop = e.target.scrollTop }}
        placeholder={placeholder}
        className={`${layer} absolute inset-0 resize-none bg-transparent text-transparent caret-white outline-none placeholder:text-zinc-500 focus:ring-1 focus:ring-indigo-500 focus:ring-inset`}
      />
    </div>
  )
}
