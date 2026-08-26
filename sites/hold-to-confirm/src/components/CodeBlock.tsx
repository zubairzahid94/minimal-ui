import { useState, type ReactNode } from 'react'

export interface CodeBlockProps {
  code: string
  children: ReactNode
}

export function CodeBlock({ code, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="code-block">
      <pre>{children}</pre>
      <button className="copy-btn" type="button" onClick={handleCopy} aria-label="Copy to clipboard">
        {copied ? '✓' : '⧉'}
      </button>
    </div>
  )
}
