/** Display preferences for site-wide date/time formatting. */

export const DATE_FORMATS = ['MMM_D_YYYY', 'D_MMM_YYYY', 'MM_DD_YYYY', 'DD_MM_YYYY', 'YYYY_MM_DD'] as const

export const TIME_FORMATS = ['h_mm_a', 'HH_mm'] as const

export type DateFormat = (typeof DATE_FORMATS)[number]
export type TimeFormat = (typeof TIME_FORMATS)[number]

export type DisplayPreferences = {
  timezone: string
  dateFormat: DateFormat
  timeFormat: TimeFormat
}

export const DEFAULT_DISPLAY_PREFERENCES: DisplayPreferences = {
  timezone: 'UTC',
  dateFormat: 'MMM_D_YYYY',
  timeFormat: 'h_mm_a',
}

export const DATE_FORMAT_OPTIONS: { value: DateFormat; label: string }[] = [
  { value: 'MMM_D_YYYY', label: 'Jul 15, 2026' },
  { value: 'D_MMM_YYYY', label: '15 Jul 2026' },
  { value: 'MM_DD_YYYY', label: '07/15/2026' },
  { value: 'DD_MM_YYYY', label: '15/07/2026' },
  { value: 'YYYY_MM_DD', label: '2026-07-15' },
]

export const TIME_FORMAT_OPTIONS: { value: TimeFormat; label: string }[] = [
  { value: 'h_mm_a', label: '4:59 PM (12-hour)' },
  { value: 'HH_mm', label: '16:59 (24-hour)' },
]

/** Curated IANA zones for the application settings dropdown. */
export const TIMEZONE_OPTIONS: { value: string; label: string }[] = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'America/New_York (Eastern)' },
  { value: 'America/Chicago', label: 'America/Chicago (Central)' },
  { value: 'America/Denver', label: 'America/Denver (Mountain)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (Pacific)' },
  { value: 'America/Toronto', label: 'America/Toronto' },
  { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo' },
  { value: 'Europe/London', label: 'Europe/London' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin' },
  { value: 'Europe/Paris', label: 'Europe/Paris' },
  { value: 'Europe/Amsterdam', label: 'Europe/Amsterdam' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai' },
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata' },
  { value: 'Asia/Dhaka', label: 'Asia/Dhaka' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore' },
  { value: 'Asia/Shanghai', label: 'Asia/Shanghai' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney' },
  { value: 'Pacific/Auckland', label: 'Pacific/Auckland' },
]

function isDateFormat(value: string | null | undefined): value is DateFormat {
  return DATE_FORMATS.includes(value as DateFormat)
}

function isTimeFormat(value: string | null | undefined): value is TimeFormat {
  return TIME_FORMATS.includes(value as TimeFormat)
}

export function normalizeDisplayPreferences(
  input?: {
    timezone?: string | null
    dateFormat?: string | null
    timeFormat?: string | null
  } | null,
): DisplayPreferences {
  return {
    timezone: input?.timezone?.trim() || DEFAULT_DISPLAY_PREFERENCES.timezone,
    dateFormat: isDateFormat(input?.dateFormat) ? input.dateFormat : DEFAULT_DISPLAY_PREFERENCES.dateFormat,
    timeFormat: isTimeFormat(input?.timeFormat) ? input.timeFormat : DEFAULT_DISPLAY_PREFERENCES.timeFormat,
  }
}

export function dateFormatLabel(value: DateFormat) {
  return DATE_FORMAT_OPTIONS.find((o) => o.value === value)?.label ?? value
}

export function timeFormatLabel(value: TimeFormat) {
  return TIME_FORMAT_OPTIONS.find((o) => o.value === value)?.label ?? value
}

function part(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string {
  return parts.find((p) => p.type === type)?.value ?? ''
}

function zonedParts(date: Date, timeZone: string, hour12: boolean, month: 'numeric' | '2-digit' | 'short') {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    year: 'numeric',
    month,
    day: month === 'short' ? 'numeric' : '2-digit',
    hour: hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    hour12,
  }).formatToParts(date)
}

function formatDateParts(date: Date, prefs: DisplayPreferences): string {
  const hour12 = prefs.timeFormat === 'h_mm_a'
  const monthStyle = prefs.dateFormat === 'MMM_D_YYYY' || prefs.dateFormat === 'D_MMM_YYYY' ? 'short' : '2-digit'
  const parts = zonedParts(date, prefs.timezone, hour12, monthStyle)
  const year = part(parts, 'year')
  const month = part(parts, 'month')
  const day = part(parts, 'day')

  switch (prefs.dateFormat) {
    case 'MMM_D_YYYY':
      return `${month} ${day}, ${year}`
    case 'D_MMM_YYYY':
      return `${day} ${month} ${year}`
    case 'MM_DD_YYYY':
      return `${month}/${day}/${year}`
    case 'DD_MM_YYYY':
      return `${day}/${month}/${year}`
    case 'YYYY_MM_DD':
      return `${year}-${month}-${day}`
    default:
      return `${month} ${day}, ${year}`
  }
}

function formatTimeParts(date: Date, prefs: DisplayPreferences): string {
  const hour12 = prefs.timeFormat === 'h_mm_a'
  const parts = zonedParts(date, prefs.timezone, hour12, '2-digit')
  const hour = part(parts, 'hour')
  const minute = part(parts, 'minute')
  const dayPeriod = part(parts, 'dayPeriod')

  if (hour12) {
    return `${hour}:${minute} ${dayPeriod}`.trim()
  }
  return `${hour.padStart(2, '0')}:${minute}`
}

export function formatUserDate(date: Date | string | number | null | undefined, prefs: DisplayPreferences): string {
  if (date == null) return '—'
  return formatDateParts(new Date(date), prefs)
}

export function formatUserTime(date: Date | string | number | null | undefined, prefs: DisplayPreferences): string {
  if (date == null) return '—'
  return formatTimeParts(new Date(date), prefs)
}

export function formatUserDateTime(date: Date | string | number | null | undefined, prefs: DisplayPreferences): string {
  if (date == null) return '—'
  const d = new Date(date)
  return `${formatDateParts(d, prefs)} · ${formatTimeParts(d, prefs)}`
}

/** Long datetime with weekday (interview schedule style). */
export function formatUserDateTimeLong(
  date: Date | string | number | null | undefined,
  prefs: DisplayPreferences,
): string {
  if (date == null) return '—'
  const d = new Date(date)
  const hour12 = prefs.timeFormat === 'h_mm_a'
  const parts = zonedParts(d, prefs.timezone, hour12, 'short')
  const weekday = part(parts, 'weekday')
  return `${weekday}, ${formatDateParts(d, prefs)} · ${formatTimeParts(d, prefs)}`
}

export function timezoneOptionsFor(current?: string | null) {
  const value = current?.trim()
  if (!value || TIMEZONE_OPTIONS.some((o) => o.value === value)) {
    return TIMEZONE_OPTIONS
  }
  return [{ value, label: value }, ...TIMEZONE_OPTIONS]
}
