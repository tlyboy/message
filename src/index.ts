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

export type MessageDefaults = Partial<Record<Level, Label>>

export type Logger = (...data: unknown[]) => void

export interface Message extends Record<Level, Logger> {
  /**
   * Labels used by this instance, read on every call. Change a level or
   * replace the whole object; a missing or `undefined` level uses the
   * built-in label.
   */
  defaults: MessageDefaults
  /**
   * Create a new instance from a copy of this instance's defaults merged
   * with `config`. Later changes to either side don't affect the other.
   */
  create(config?: MessageDefaults): Message
}

const builtin: Record<Level, Required<LabelOptions>> = {
  info: { text: 'INFO', format: ['black', 'bgBlue'] },
  success: { text: 'DONE', format: ['black', 'bgGreen'] },
  error: { text: 'ERROR', format: ['black', 'bgRed'] },
  warning: { text: 'WARN', format: ['black', 'bgYellow'] },
}

/** error and warning go to stderr so they stay visible when stdout is redirected. */
const toStderr: Record<Level, boolean> = {
  info: false,
  success: false,
  error: true,
  warning: true,
}

function render(level: Level, label: Label | undefined): string {
  if (typeof label === 'string') return label

  const text = label?.text ?? builtin[level].text
  const format = label?.format === undefined ? builtin[level].format : label.format

  if (!format) return text

  // Decide on colors by the stream the line is written to. Formats are applied
  // one at a time because Node 22.13 skips the stream check for array formats.
  const stream = toStderr[level] ? process.stderr : process.stdout
  const formats = Array.isArray(format) ? format : [format]

  return formats.reduceRight<string>((out, f) => styleText(f, out, { stream }), ` ${text} `)
}

const copy = (label: Label): Label => (typeof label === 'string' ? label : { ...label })

/** Copy `base` and apply `config`, skipping `undefined` like axios does. */
function mergeDefaults(base: MessageDefaults, config: MessageDefaults): MessageDefaults {
  const result: MessageDefaults = {}

  for (const source of [base, config]) {
    for (const [level, label] of Object.entries(source) as [Level, Label | undefined][]) {
      if (label !== undefined) result[level] = copy(label)
    }
  }

  return result
}

function createInstance(defaults: MessageDefaults): Message {
  const instance = { defaults } as Message

  for (const level of Object.keys(builtin) as Level[]) {
    instance[level] = (...data) => {
      const label = render(level, instance.defaults[level])
      const write = toStderr[level] ? console.error : console.log

      for (const item of data) write(`${label} ${item}`)
    }
  }

  instance.create = (config = {}) => createInstance(mergeDefaults(instance.defaults, config))

  return instance
}

export const message: Message = createInstance({})
