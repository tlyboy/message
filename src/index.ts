import { styleText } from 'node:util'

export type Format = Parameters<typeof styleText>[0]

export type Level = 'info' | 'success' | 'error' | 'warning'

export interface LabelOptions {
  text: string
  /** `styleText` format for the label. `null` prints the text as is. */
  format?: Format | null
}

/** A string is printed as is, e.g. an emoji. */
export type Label = string | LabelOptions

export type MessageOptions = Partial<Record<Level, Label>>

export type Logger = (...data: unknown[]) => void

export interface Message extends Record<Level, Logger> {
  /**
   * Override labels for every later call. Options merge with the current ones;
   * set a level to `undefined` to restore its default.
   */
  config(options: MessageOptions): void
}

const defaults: Record<Level, Required<LabelOptions>> = {
  info: { text: 'INFO', format: ['black', 'bgBlue'] },
  success: { text: 'DONE', format: ['black', 'bgGreen'] },
  error: { text: 'ERROR', format: ['black', 'bgRed'] },
  warning: { text: 'WARN', format: ['black', 'bgYellow'] },
}

function render(level: Level, label: Label | undefined): string {
  if (typeof label === 'string') return label

  const text = label?.text ?? defaults[level].text
  const format = label?.format === undefined ? defaults[level].format : label.format

  return format ? styleText(format, ` ${text} `) : text
}

let options: MessageOptions = {}

function createLogger(level: Level): Logger {
  return (...data) => {
    const label = render(level, options[level])

    for (const item of data) console.log(`${label} ${item}`)
  }
}

export const message: Message = {
  info: createLogger('info'),
  success: createLogger('success'),
  error: createLogger('error'),
  warning: createLogger('warning'),
  config(overrides) {
    options = { ...options, ...overrides }
  },
}
