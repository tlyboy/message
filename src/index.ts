import { styleText } from 'node:util'

type Format = Parameters<typeof styleText>[0]

export type Logger = (...data: unknown[]) => void

export interface Message {
  info: Logger
  success: Logger
  error: Logger
  warning: Logger
}

function createLogger(label: string, format: Format): Logger {
  return (...data) => {
    for (const item of data) console.log(`${styleText(format, ` ${label} `)} ${item}`)
  }
}

export const message: Message = {
  info: createLogger('INFO', ['black', 'bgBlue']),
  success: createLogger('DONE', ['black', 'bgGreen']),
  error: createLogger('ERROR', ['black', 'bgRed']),
  warning: createLogger('WARN', ['black', 'bgYellow']),
}
