import { useState, useCallback, useEffect } from 'react'
import CopyUrlButton from './CopyUrlButton'

interface PingResult {
  time: number
  status: 'success' | 'timeout' | 'warning'
}

export default function App() {
  const [domain, setDomain] = useState('')
  const [port, setPort] = useState('443')
  const [path, setPath] = useState('/webping/{timestamp}')
  const [timeoutMs, setTimeoutMs] = useState('5000')
  const [result, setResult] = useState<PingResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [autoPingExecuted, setAutoPingExecuted] = useState(false)

  // Read URL parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlDomain = params.get('domain')
    const urlPort = params.get('port')
    const urlPath = params.get('path')
    const urlTimeout = params.get('timeout')
    
    if (urlDomain) setDomain(urlDomain)
    if (urlPort) setPort(urlPort)
    if (urlPath) setPath(urlPath)
    if (urlTimeout) setTimeoutMs(urlTimeout)
  }, [])

  const targetUrl = `https://${domain || 'example.com'}:${port || '443'}${path}`

  const ping = useCallback(async () => {
    if (!domain.trim()) {
      setResult({ time: 0, status: 'warning' })
      return
    }

    setIsLoading(true)
    setResult(null)
    const start = performance.now()

    try {
      const finalUrl = targetUrl.replace('{timestamp}', Date.now().toString())
      const timeoutValue = parseInt(timeoutMs) || 5000
      
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeoutValue)
      
      await fetch(finalUrl, { 
        mode: 'no-cors',
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      const time = Math.round(performance.now() - start)
      setResult({ time, status: 'success' })
    } catch (e) {
      const time = Math.round(performance.now() - start)
      
      if (e instanceof Error && e.name === 'AbortError') {
        setResult({ time, status: 'timeout' })
      } else {
        setResult({ time, status: 'warning' })
      }
    } finally {
      setIsLoading(false)
    }
  }, [domain, targetUrl, timeoutMs])

  // Auto-ping if ping=true parameter is set
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const shouldPing = params.get('ping') === 'true'
    
    if (shouldPing && domain.trim() && !autoPingExecuted) {
      setAutoPingExecuted(true)
      setTimeout(() => ping(), 100)
    }
  }, [domain, ping, autoPingExecuted])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isLoading) {
      ping()
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto flex gap-6">
        <div className="flex-1 bg-white p-6 rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold mb-4 text-gray-800">WebPing</h1>
          
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Domain or IP</label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="example.com"
                  className="border border-gray-300 p-3 w-full rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  disabled={isLoading}
                />
              </div>
              
              <div className="w-24">
                <label className="block text-sm font-medium text-gray-700 mb-1">Port</label>
                <input
                  type="text"
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="443"
                  className="border border-gray-300 p-3 w-full rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  disabled={isLoading}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Path</label>
              <input
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="/webping/{timestamp}"
                className="border border-gray-300 p-3 w-full rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                disabled={isLoading}
              />
              <div className="text-xs text-gray-500 mt-1">{'{timestamp}'} will be replaced to current timestamp</div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Timeout (ms)</label>
              <input
                type="text"
                value={timeoutMs}
                onChange={(e) => setTimeoutMs(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="5000"
                className="border border-gray-300 p-3 w-full rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                disabled={isLoading}
              />
            </div>
            
            <div className="text-sm text-gray-600 p-2 bg-gray-50 rounded-md">
              <div className="font-medium">Target URL:</div>
              <div className="font-mono">{targetUrl}</div>
            </div>
            
            <button
              onClick={ping}
              disabled={isLoading || !domain.trim()}
              title={!domain.trim() && !isLoading ? 'Domain is required' : ''}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white p-3 w-full rounded-md font-medium transition-colors"
            >
              {isLoading ? 'Pinging...' : 'Ping'}
            </button>
            
            <CopyUrlButton domain={domain} port={port} path={path} timeout={timeoutMs} />
          </div>

          {result && (
            <div className="mt-4 p-3 rounded-md">
              {result.status === 'success' ? (
                <div className="text-green-600 font-medium">
                  <div>✓ {result.time}ms</div>
                  <div className="text-sm mt-1">Request success</div>
                </div>
              ) : result.status === 'timeout' ? (
                <div className="text-red-600 font-medium">
                  <div>✗ {result.time > 0 ? `${result.time}ms` : ''}</div>
                  <div className="text-sm mt-1">Request timeout - try to increase the timeout above</div>
                </div>
              ) : (
                <div className="text-orange-500 font-medium">
                  <div>⚠ {result.time > 0 ? `${result.time}ms` : ''}</div>
                  <div className="text-sm mt-1">
                    {result.time === 0 ? 'Please enter domain or IP' : 'Network error - open browser console (F12) to see the exact error'}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="w-80 bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">How it works</h2>
          <div className="text-sm text-gray-600 space-y-2">
            <p>Measures approximate RTT by sending HTTPS requests to the target.</p>
            <p>Works with any server type - as long as we get an error response, we can calculate RTT.</p>
            <p>Uses HTTPS-only due to mixed content restrictions.</p>
            <p>Uses <code className="bg-gray-200 px-1 rounded">no-cors</code> mode to bypass CORS restrictions.</p>
            <p>Requests <code className="bg-gray-200 px-1 rounded">/webping/{'{timestamp}'}</code> for lightweight 404 responses instead of heavy homepages.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
