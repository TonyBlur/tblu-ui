import { useId, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react'
import { UploadCloud } from 'lucide-react'

export type DropzoneRejection = {
  file: File
  reason: 'size' | 'limit' | 'type'
}

export type DropzoneProps = {
  onFiles: (accepted: File[], rejected: DropzoneRejection[]) => void
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxSize?: number
  disabled?: boolean
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  className?: string
  children?: ReactNode
}

export function filterDroppedFiles(
  files: readonly File[],
  { accept, maxFiles = Infinity, maxSize = Infinity }: { accept?: string; maxFiles?: number; maxSize?: number } = {},
): { accepted: File[]; rejected: DropzoneRejection[] } {
  const accepted: File[] = []
  const rejected: DropzoneRejection[] = []
  const tokens = (accept ?? '')
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)

  const matchesAccept = (file: File) => {
    if (!tokens.length) return true
    const type = (file.type || '').toLowerCase()
    const name = (file.name || '').toLowerCase()
    return tokens.some((token) => {
      if (token.startsWith('.')) return name.endsWith(token)
      if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))
      return type === token
    })
  }

  const limit = Number.isFinite(maxFiles) ? Math.max(1, Math.floor(maxFiles)) : Infinity
  for (const file of files) {
    if (!matchesAccept(file)) {
      rejected.push({ file, reason: 'type' })
    } else if (Number.isFinite(maxSize) && file.size > maxSize) {
      rejected.push({ file, reason: 'size' })
    } else if (accepted.length >= limit) {
      rejected.push({ file, reason: 'limit' })
    } else {
      accepted.push(file)
    }
  }
  return { accepted, rejected }
}

export function Dropzone({
  onFiles,
  accept,
  multiple = true,
  maxFiles,
  maxSize,
  disabled = false,
  title = 'Drop files here or click to browse',
  description,
  icon,
  className = '',
  children,
}: DropzoneProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const depth = useRef(0)
  const [dragging, setDragging] = useState(false)

  const handleList = (list: FileList | readonly File[] | null) => {
    if (disabled || !list?.length) return
    const raw = Array.from(list)
    const { accepted, rejected } = filterDroppedFiles(raw, {
      accept,
      maxFiles: multiple ? maxFiles : 1,
      maxSize,
    })
    onFiles(accepted, rejected)
  }

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (disabled) return
    event.preventDefault()
    depth.current += 1
    setDragging(true)
  }

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (disabled) return
    event.preventDefault()
    depth.current = Math.max(0, depth.current - 1)
    if (depth.current === 0) setDragging(false)
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    depth.current = 0
    setDragging(false)
    handleList(event.dataTransfer.files)
  }

  const openPicker = () => {
    if (!disabled) inputRef.current?.click()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openPicker()
    }
  }

  return (
    <div
      className={`tblu-dropzone ${className}`.trim()}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      data-dragging={dragging ? 'true' : undefined}
      data-disabled={disabled ? '' : undefined}
      onClick={openPicker}
      onKeyDown={onKeyDown}
      onDragEnter={onDragEnter}
      onDragOver={(event) => { if (!disabled) event.preventDefault() }}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        id={inputId}
        className="sr-only"
        type="file"
        tabIndex={-1}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          handleList(event.currentTarget.files)
          event.currentTarget.value = ''
        }}
      />
      <span className="tblu-dropzone__icon" aria-hidden="true">
        {icon ?? <UploadCloud size={22} />}
      </span>
      <span className="tblu-dropzone__title">{title}</span>
      {description && <span className="tblu-dropzone__description">{description}</span>}
      {children}
    </div>
  )
}
