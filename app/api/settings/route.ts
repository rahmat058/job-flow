import { jsonError, jsonOk } from '@/lib/api/http'
import { requireApiUser } from '@/lib/api/require-api-user'
import { fromServiceResult } from '@/lib/api/service-response'
import { normalizeDisplayPreferences } from '@/lib/datetime/formats'
import {
  getSettings,
  updateApplicationSettings,
  updateProfileSettings,
} from '@/lib/services/settings.service'

/** GET /api/settings — account profile + application display preferences. */
export async function GET() {
  const { user, error } = await requireApiUser()
  if (error) return error

  const settings = await getSettings(user.id)
  if (!settings) return jsonError('Account not found.', 404)

  const prefs = normalizeDisplayPreferences(settings)

  return jsonOk({
    name: settings.name,
    email: settings.email,
    timezone: prefs.timezone,
    dateFormat: prefs.dateFormat,
    timeFormat: prefs.timeFormat,
    profile: settings.profile,
  })
}

/**
 * PATCH /api/settings — update profile and/or application prefs.
 * Pass `{ scope: "application" }` for timezone/date/time, otherwise profile fields.
 */
export async function PATCH(request: Request) {
  const { user, error } = await requireApiUser()
  if (error) return error

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return jsonError('Invalid request body.', 400)
  }

  const scope = 'scope' in body ? (body as { scope?: string }).scope : undefined
  if (scope === 'application') {
    return fromServiceResult(await updateApplicationSettings(user.id, body))
  }
  return fromServiceResult(await updateProfileSettings(user.id, body))
}
