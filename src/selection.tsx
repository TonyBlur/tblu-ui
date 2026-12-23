import { useState, type ReactNode } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { GlassButton } from './glass/glass-button'
import { GlassInput } from './glass/glass-input'
import { GlassMenu, GlassMenuCheckboxItem, GlassMenuContent, GlassMenuTrigger } from './glass/glass-menu'

export type Choice = { value: string; label: string; disabled?: boolean }

export function MultiSelect({ label, options, value, onChange, name, summary }: {
  label: string; options: readonly Choice[]; value: readonly string[]; onChange: (values: string[]) => void
  name?: string; summary?: (count: number) => ReactNode
}) {
  return <div className="tblu-multiselect">
    <GlassMenu persistentTrigger>
      <GlassMenuTrigger className="tblu-multiselect__trigger">{label}{value.length ? summary?.(value.length) ?? ` · ${value.length}` : ''}<ChevronDown size={16} /></GlassMenuTrigger>
      <GlassMenuContent>
        {options.map(option => <GlassMenuCheckboxItem key={option.value} value={option.value} checked={value.includes(option.value)} disabled={option.disabled}
          closeOnSelect={false} onCheckedChange={checked => {
            onChange(checked ? [...value, option.value] : value.filter(item => item !== option.value))
          }}>{option.label}</GlassMenuCheckboxItem>)}
      </GlassMenuContent>
    </GlassMenu>
    {name && value.map(item => <input type="hidden" name={name} key={item} value={item} />)}
  </div>
}

export function TagField({ label, values, onChange, placeholder = label, removeLabel = tag => 'Remove ' + tag, name }: {
  label: string; values: readonly string[]; onChange: (values: string[]) => void
  placeholder?: string; removeLabel?: (tag: string) => string; name?: string
}) {
  const [draft, setDraft] = useState('')
  return <div className="tblu-tags" role="group" aria-label={label}>
    {values.length > 0 && <ul>{values.map(tag => <li key={tag}>
      <GlassButton size="sm" className="tblu-tag" aria-label={removeLabel(tag)} icon={<X size={13} />} onClick={() => onChange(values.filter(value => value !== tag))}>{tag}</GlassButton>
      {name && <input type="hidden" name={name} value={tag} />}
    </li>)}</ul>}
    <GlassInput aria-label={label} placeholder={placeholder} value={draft} onChange={event => setDraft(event.target.value)}
      onKeyDown={event => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
        const tag = draft.trim()
        if (!tag) return
        event.preventDefault()
        if (!values.some(value => value.toLocaleLowerCase() === tag.toLocaleLowerCase())) onChange([...values, tag])
        setDraft('')
      }} />
  </div>
}
