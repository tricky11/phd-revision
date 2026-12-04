import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'

const remarkPlugins = [remarkGfm, remarkMath]
const rehypePlugins = [rehypeKatex]

/** Markdown + KaTeX renderer used for every piece of authored text. `inline` strips the paragraph wrapper. */
export const Rich = memo(function Rich({ md, inline = false }: { md: string; inline?: boolean }) {
  return (
    <div className={inline ? 'rich rich-inline' : 'rich'}>
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins}>
        {md}
      </ReactMarkdown>
    </div>
  )
})
