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
   * Override labels of this instance for every later call. Options merge with
   * the current ones; set a level to `undefined` to fall back to the inherited
   * or default label.
   */
  config(options: MessageOptions): void
  /**
   * Create a child instance. It inherits this instance's labels, including
   * later `config()` calls, and its own `config()` only affects itself.
   */
  create(options?: MessageOptions): Message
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

/** Merge options, treating `undefined` as "remove this level". */
function merge(base: MessageOptions, overrides: MessageOptions): MessageOptions {
  const result = { ...base }

  for (const [level, label] of Object.entries(overrides) as [Level, Label | undefined][]) {
    if (label === undefined) delete result[level]
    else result[level] = label
  }

  return result
}

function createMessage(initial: MessageOptions, inherited?: () => MessageOptions): Message {
  let own = merge({}, initial)
  const resolve = (): MessageOptions => ({ ...inherited?.(), ...own })

  const createLogger =
    (level: Level): Logger =>
    (...data) => {
      const label = render(level, resolve()[level])

      for (const item of data) console.log(`${label} ${item}`)
    }

  return {
    info: createLogger('info'),
    success: createLogger('success'),
    error: createLogger('error'),
    warning: createLogger('warning'),
    config(overrides) {
      own = merge(own, overrides)
    },
    create(options = {}) {
      return createMessage(options, resolve)
    },
  }
}

export const message: Message = createMessage({})
