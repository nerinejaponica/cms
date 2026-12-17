export function toFieldErrors(details: unknown): Record<string, string> {
  const result: Record<string, string> = {}
  if (typeof details !== 'object' || details === null) return result

  for (const [field, message] of Object.entries(details)) {
    if (typeof message === 'string') result[field] = message
  }

  return result
}
