const markup = /\{([^{}|]*)\|([^{}|]*)\}|\[\^(\d+)\]/g

export function toSegments(text: string) {
  const segments: { key: number; base: string; reading: string; note: string }[] = []
  let end = 0

  function push(base: string, reading = '', note = '') {
    segments.push({ key: segments.length, base, reading, note })
  }

  for (const match of text.matchAll(markup)) {
    const [token, base = '', reading = '', note = ''] = match
    push(text.slice(end, match.index))
    push(base, reading, note)
    end = match.index + token.length
  }
  push(text.slice(end))

  return segments.filter((segment) => segment.base !== '' || segment.note !== '')
}
