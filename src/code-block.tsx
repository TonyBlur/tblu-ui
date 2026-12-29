import { CopyButton } from './copy-button'

export type CodeBlockProps = {
  code: string
  language?: string
  filename?: string
  showLineNumbers?: boolean
  copyable?: boolean
  copyLabel?: string
  copiedLabel?: string
  copyErrorLabel?: string
  className?: string
}

export function CodeBlock({
  code,
  language,
  filename,
  showLineNumbers = false,
  copyable = true,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  copyErrorLabel = 'Copy failed',
  className = '',
}: CodeBlockProps) {
  const lines = code.replace(/\r\n/g, '\n').split('\n')
  const title = filename ?? language
  const hasHeader = Boolean(title) || copyable

  return (
    <div className={`tblu-code-block ${className}`.trim()} data-line-numbers={showLineNumbers ? 'true' : undefined}>
      {hasHeader && (
        <div className="tblu-code-block__header">
          <span className="tblu-code-block__title">{title ?? ''}</span>
          {copyable && (
            <CopyButton
              text={code}
              size="sm"
              label={copyLabel}
              copiedLabel={copiedLabel}
              errorLabel={copyErrorLabel}
            />
          )}
        </div>
      )}
      <pre className="tblu-code-block__pre">
        <code className="tblu-code-block__code">
          {showLineNumbers
            ? lines.map((line, index) => (
                <span key={index} className="tblu-code-block__line">
                  <span className="tblu-code-block__num" aria-hidden="true">{index + 1}</span>
                  <span>{line || ' '}</span>
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  )
}
