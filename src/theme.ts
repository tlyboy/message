import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { styleText } from 'node:util'
import type { Format, Label, Level, MessageDefaults } from './types'

const LEVELS: Level[] = ['info', 'success', 'error', 'warning']

/**
 * Path of the user theme file, or `undefined` when it's turned off.
 * `TLYBOY_MESSAGE_CONFIG` points to another file; `false` or `0` turns it off.
 */
export function themePath(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const override = env.TLYBOY_MESSAGE_CONFIG

  if (override === 'false' || override === '0') return undefined
  if (override) return override

  return join(env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'tlyboy', 'message.json')
}

function isFormat(value: unknown): value is Format {
  const formats = Array.isArray(value) ? value : [value]

  if (!formats.length || !formats.every((f) => typeof f === 'string')) return false

  try {
    styleText(formats as Format, '', { validateStream: false })
    return true
  } catch {
    return false
  }
}

function parseLabel(value: unknown): Label | undefined {
  if (typeof value === 'string') return value
  if (typeof value !== 'object' || value === null) return undefined

  const { text, format } = value as Record<string, unknown>

  if (typeof text !== 'string') return undefined
  if (format === undefined) return { text }
  if (format === null) return { text, format: null }

  return isFormat(format) ? { text, format } : { text }
}

/** Keep only valid labels; anything else in the file is ignored. */
export function parseTheme(json: string): MessageDefaults {
  let data: unknown

  try {
    data = JSON.parse(json)
  } catch {
    return {}
  }

  if (typeof data !== 'object' || data === null || Array.isArray(data)) return {}

  const theme: MessageDefaults = {}

  for (const level of LEVELS) {
    const label = parseLabel((data as Record<string, unknown>)[level])

    if (label !== undefined) theme[level] = label
  }

  return theme
}

let cached: MessageDefaults | undefined

/** The user theme, read on first use. A missing or broken file means no theme. */
export function loadTheme(): MessageDefaults {
  if (cached) return cached

  const path = themePath()

  try {
    cached = path ? parseTheme(readFileSync(path, 'utf8')) : {}
  } catch {
    cached = {}
  }

  return cached
}
