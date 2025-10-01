import { useState, useCallback } from 'react'

interface CopyUrlButtonProps {
  domain: string
  port: string
  path: string
  timeout: string
}

export default function CopyUrlButton({ domain, port, path, timeout }: CopyUrlButtonProps) {
  const [copied, setCopied] = useState(false)

  const generateUrl = useCallback(() => {
    const params = new URLSearchParams()
    params.set('domain', domain)
    params.set('port', port)
    params.set('path', path)
    params.set('timeout', timeout)
    
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [domain, port, path, timeout])

  return (
    <button
      onClick={generateUrl}
      disabled={!domain.trim()}
      title={!domain.trim() ? 'Domain is required' : 'Copy URL with current parameters'}
      className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white p-2 w-full rounded-md text-sm transition-colors"
    >
      {copied ? 'Copied!' : 'Copy URL'}
    </button>
  )
}
