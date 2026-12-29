import { useEffect, useState, type ComponentPropsWithoutRef } from 'react'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg'
export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline'

/** Extract 1–2 display initials from Latin or CJK names. */
export function avatarInitials(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return '?'
  const parts = trimmed.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return (Array.from(parts[0])[0] + Array.from(parts[parts.length - 1])[0]).toUpperCase()
  }
  const chars = Array.from(parts[0])
  const cjk = /[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/
  if (cjk.test(chars[0])) {
    return chars.length > 2 ? chars.slice(-2).join('') : chars.join('')
  }
  return chars.slice(0, 2).join('').toUpperCase()
}

export type AvatarProps = {
  /** Person or workspace name used for accessible label and initials fallback. */
  name: string
  src?: string
  alt?: string
  size?: AvatarSize
  status?: AvatarStatus
  statusLabel?: string
  className?: string
} & Omit<ComponentPropsWithoutRef<'span'>, 'children'>

/** Circular identity avatar with Latin/CJK initials fallback and optional presence dot. */
export function Avatar({
  name,
  src,
  alt,
  size = 'md',
  status,
  statusLabel,
  className = '',
  ...rest
}: AvatarProps) {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    setFailed(false)
  }, [src])
  const showImage = Boolean(src && !failed)
  const accessibleName = status && statusLabel ? `${alt ?? name}, ${statusLabel}` : (alt ?? name)
  return (
    <span
      className={`tblu-avatar ${className}`}
      data-size={size}
      data-status={status}
      role="img"
      aria-label={accessibleName}
      {...rest}
    >
      {showImage ? (
        <img src={src} alt="" onError={() => setFailed(true)} />
      ) : (
        <span className="tblu-avatar__initials" aria-hidden="true">{avatarInitials(name)}</span>
      )}
    </span>
  )
}

export type AvatarGroupItem = {
  id?: string
  name: string
  src?: string
  status?: AvatarStatus
  statusLabel?: string
}

export type AvatarGroupProps = {
  items: readonly AvatarGroupItem[]
  max?: number
  size?: AvatarSize
  label?: string
  overflowLabel?: (count: number) => string
  className?: string
}

/** Overlapping avatar stack with optional overflow counter pill. */
export function AvatarGroup({
  items,
  max = 5,
  size = 'sm',
  label = 'Members',
  overflowLabel,
  className = '',
}: AvatarGroupProps) {
  const limit = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : items.length
  const visible = items.slice(0, limit)
  const overflow = Math.max(0, items.length - visible.length)
  return (
    <div className={`tblu-avatar-group ${className}`.trim()} data-size={size} role="group" aria-label={label}>
      {visible.map((item, index) => (
        <Avatar
          key={item.id ?? `${item.name}-${index}`}
          name={item.name}
          src={item.src}
          size={size}
          status={item.status}
          statusLabel={item.statusLabel}
        />
      ))}
      {overflow > 0 && (
        <span
          className="tblu-avatar tblu-avatar-group__overflow"
          data-size={size}
          aria-label={overflowLabel ? overflowLabel(overflow) : `+${overflow} more`}
        >
          +{overflow}
        </span>
      )}
    </div>
  )
}
