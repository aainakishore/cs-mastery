import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { MermaidDiagram } from './MermaidDiagram'
import { safeHref } from '../lib/security'

interface Props {
  markdown: string
  failedTags?: string[]
}

export function GuideView({ markdown }: Props) {
  return (
    <div className="guide-prose prose prose-invert prose-indigo max-w-none
      prose-headings:text-indigo-300 prose-a:text-indigo-400
      prose-code:bg-slate-800 prose-code:text-emerald-300 prose-code:px-1 prose-code:rounded
      prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        // SECURITY: rehype-raw is intentionally NOT used; raw HTML in topic guides
        // (or AI-streamed markdown) is rendered as text, blocking inline <script>.
        // We additionally rewrite link protocols to block javascript:/data: URIs.
        skipHtml
        components={{
          a({ href, children, ...props }) {
            const cleanHref = safeHref(href)
            const external = /^https?:/i.test(cleanHref)
            return (
              <a
                href={cleanHref}
                rel={external ? 'nofollow noopener noreferrer' : undefined}
                target={external ? '_blank' : undefined}
                {...props}
              >
                {children}
              </a>
            )
          },
          code({ className, children, ...props }) {
            if (className?.includes('language-mermaid')) {
              return <MermaidDiagram chart={String(children).replace(/\n$/, '')} />
            }

            return (
              <code className={className} {...props}>
                {children}
              </code>
            )
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  )
}
