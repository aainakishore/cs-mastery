import { useEffect, useId, useMemo, useState } from 'react'

interface MermaidDiagramProps {
  chart: string
}

let mermaidInitialized = false
let mermaidModulePromise: Promise<typeof import('mermaid').default> | null = null

async function getMermaid() {
  if (!mermaidModulePromise) {
    mermaidModulePromise = import('mermaid').then((module) => module.default)
  }
  return mermaidModulePromise
}

function ensureMermaidInitialized(mermaidApi: typeof import('mermaid').default) {
  if (mermaidInitialized) return
  mermaidApi.initialize({
    startOnLoad: false,
    securityLevel: 'loose',
    theme: 'neutral',
  })
  mermaidInitialized = true
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<string>('')
  const uniqueId = useId()

  const renderId = useMemo(
    () => `mermaid-${uniqueId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [uniqueId],
  )

  useEffect(() => {
    let active = true

    async function render() {
      try {
        const mermaidApi = await getMermaid()
        ensureMermaidInitialized(mermaidApi)
        const { svg: rendered } = await mermaidApi.render(renderId, chart)
        if (!active) return
        setSvg(rendered)
        setError('')
      } catch (err) {
        if (!active) return
        setSvg('')
        setError(err instanceof Error ? err.message : 'Failed to render diagram')
      }
    }

    render()

    return () => {
      active = false
    }
  }, [chart, renderId])

  if (error) {
    return (
      <div className="not-prose rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
        <p className="font-semibold">Mermaid render error</p>
        <p className="mt-1 opacity-90">{error}</p>
        <pre className="mt-3 overflow-x-auto rounded-md bg-slate-900/80 p-3 text-xs text-slate-100">
          {chart}
        </pre>
      </div>
    )
  }

  return (
    <div
      className="not-prose my-4 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-3"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}


