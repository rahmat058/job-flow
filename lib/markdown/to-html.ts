import { escapeHtml } from '@/lib/markdown/escape'

function inlineMarkdown(text: string) {
  let html = escapeHtml(text)

  // Links [label](https://...)
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noreferrer" class="font-semibold text-primary-700 underline-offset-2 hover:underline">$1</a>',
  )

  // Inline code
  html = html.replace(
    /`([^`]+)`/g,
    '<code class="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[0.85em] text-neutral-800">$1</code>',
  )

  // Bold **text** or __text__
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>')

  // Italic *text* or _text_
  html = html.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>')
  html = html.replace(/(?<!_)_([^_]+)_(?!_)/g, '<em>$1</em>')

  return html
}

/**
 * Lightweight markdown → HTML for notes (no dependency).
 * Supports headings, lists, checklists, code fences, links, bold/italic/code.
 */
export function markdownToHtml(source: string) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const out: string[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i] ?? ''

    // Fenced code block
    if (line.startsWith('```')) {
      const code: string[] = []
      i += 1
      while (i < lines.length && !(lines[i] ?? '').startsWith('```')) {
        code.push(lines[i] ?? '')
        i += 1
      }
      i += 1
      out.push(
        `<pre class="overflow-x-auto rounded-md border border-neutral-200 bg-neutral-50 p-3 font-mono text-small text-neutral-800"><code>${escapeHtml(code.join('\n'))}</code></pre>`,
      )
      continue
    }

    // Blank line
    if (!line.trim()) {
      i += 1
      continue
    }

    // Headings
    const heading = /^(#{1,3})\s+(.+)$/.exec(line)
    if (heading) {
      const level = heading[1]!.length
      const tag = `h${level}` as 'h1' | 'h2' | 'h3'
      const size = level === 1 ? 'text-h3' : level === 2 ? 'text-body font-semibold' : 'text-small font-semibold'
      out.push(`<${tag} class="${size} text-neutral-900">${inlineMarkdown(heading[2]!)}</${tag}>`)
      i += 1
      continue
    }

    // Unordered / checklist list
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i] ?? '')) {
        const item = (lines[i] ?? '').replace(/^[-*]\s+/, '')
        const check = /^\[([ xX])\]\s+(.*)$/.exec(item)
        if (check) {
          const checked = check[1]!.toLowerCase() === 'x'
          items.push(
            `<li class="flex gap-2"><span aria-hidden="true">${checked ? '☑' : '☐'}</span><span>${inlineMarkdown(check[2]!)}</span></li>`,
          )
        } else {
          items.push(`<li>${inlineMarkdown(item)}</li>`)
        }
        i += 1
      }
      out.push(`<ul class="list-disc space-y-1 pl-5 text-neutral-700">${items.join('')}</ul>`)
      continue
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i] ?? '')) {
        const item = (lines[i] ?? '').replace(/^\d+\.\s+/, '')
        items.push(`<li>${inlineMarkdown(item)}</li>`)
        i += 1
      }
      out.push(`<ol class="list-decimal space-y-1 pl-5 text-neutral-700">${items.join('')}</ol>`)
      continue
    }

    // Paragraph (merge consecutive plain lines)
    const para: string[] = [line]
    i += 1
    while (
      i < lines.length &&
      (lines[i] ?? '').trim() &&
      !/^(#{1,3})\s+/.test(lines[i] ?? '') &&
      !/^[-*]\s+/.test(lines[i] ?? '') &&
      !/^\d+\.\s+/.test(lines[i] ?? '') &&
      !(lines[i] ?? '').startsWith('```')
    ) {
      para.push(lines[i] ?? '')
      i += 1
    }
    out.push(`<p class="text-neutral-700">${inlineMarkdown(para.join(' '))}</p>`)
  }

  return out.join('\n')
}
