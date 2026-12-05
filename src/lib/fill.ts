/**
 * Replace {{id}} placeholders with a visible marker so the whole prompt renders as one Markdown+KaTeX
 * document (a placeholder can sit inside $...$, where splitting the string would break the maths).
 * Inside math the marker is a boxed id; in prose it is bold "(id)".
 */
export function fillMarkup(prompt: string): string {
  let out = ''
  let mode: 'text' | 'inline' | 'display' = 'text'
  for (let i = 0; i < prompt.length;) {
    const ch = prompt[i]
    if (ch === '\\' && prompt[i + 1] === '$') {
      out += '\\$'
      i += 2
    } else if (ch === '$') {
      if (prompt[i + 1] === '$') {
        mode = mode === 'display' ? 'text' : mode === 'text' ? 'display' : mode
        out += '$$'
        i += 2
      } else {
        mode = mode === 'inline' ? 'text' : mode === 'text' ? 'inline' : mode
        out += '$'
        i++
      }
    } else {
      const m = /^\{\{(\w+)\}\}/.exec(prompt.slice(i))
      if (m) {
        out += mode === 'text' ? `**(${m[1]})**` : `\\;\\mathbf{(${m[1]})}\\;`
        i += m[0].length
      } else {
        out += ch
        i++
      }
    }
  }
  return out
}
