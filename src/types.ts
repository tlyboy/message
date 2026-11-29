import type { styleText } from 'node:util'

export type Format = Parameters<typeof styleText>[0]

export type Level = 'info' | 'success' | 'error' | 'warning'

export interface LabelOptions {
  text: string
  /** `styleText` format for the label. `null` prints the text as is. */
  format?: Format | null
}

/** A string is printed as is, e.g. an emoji. */
export type Label = string | LabelOptions

export type MessageDefaults = Partial<Record<Level, Label>>

export type Logger = (...data: unknown[]) => void

export interface Message extends Record<Level, Logger> {
  /**
   * Labels used by this instance, read on every call. Change a level or
   * replace the whole object; a missing or `undefined` level falls back to
   * the user theme file, then to the built-in label.
   */
  defaults: MessageDefaults
  /**
   * Create a new instance from a copy of this instance's defaults merged
   * with `config`. Later changes to either side don't affect the other.
   */
  create(config?: MessageDefaults): Message
}
