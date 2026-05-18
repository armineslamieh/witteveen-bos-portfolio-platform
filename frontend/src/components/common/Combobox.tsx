import React, { useEffect, useMemo, useRef, useState } from 'react'
import { getFlagSrc } from '../../constants/flags'

type Option = { label: string; value: string; iso?: string }

type ComboboxProps = {
  options: Option[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function Combobox({ options, value, onChange, placeholder }: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => { if (!open) setQuery('') }, [open])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(o => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q))
  }, [options, query])

  useEffect(() => { setActiveIndex(0) }, [query, open])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault(); setOpen(true); setActiveIndex((i) => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault(); const opt = filtered[activeIndex]; if (opt) { onChange(opt.value); setOpen(false) }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        value={query || (value ? options.find(o=>o.value===value)?.label ?? '' : '')}
        onChange={(e)=>{ setQuery(e.target.value); setOpen(true) }}
        onFocus={()=>setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full p-3 rounded-lg bg-[#e8e2da] border border-transparent outline-none focus:border-accent text-[#1d3c4b] placeholder:text-[#b0a89f]"
        aria-expanded={open}
        aria-haspopup="listbox"
      />

      {open && (
        <div ref={listRef} role="listbox" className="absolute z-50 mt-1 max-h-44 w-full overflow-auto rounded-md border bg-white shadow-lg">
          {filtered.map((o, idx) => (
            <button
              key={o.value}
              role="option"
              aria-selected={value===o.value}
              onMouseDown={(ev)=>{ ev.preventDefault(); onChange(o.value); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm ${idx===activeIndex ? 'bg-[#f4f3ec]' : 'hover:bg-[#f4f3ec]'}`}
            >
              {o.iso && <img src={getFlagSrc(o.iso)} alt={o.label} className="h-4 w-6 object-cover" />}
              <span className="text-[#1f2933]">{o.label}</span>
            </button>
          ))}
        </div>
      )}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3B4A57" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"></path></svg>
      </div>
    </div>
  )
}
