export type ActionResult<T = undefined> = {
  ok: boolean
  error?: string
  message?: string
  data?: T
}

export function firstZodIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? 'Invalid input'
}
