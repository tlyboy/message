import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { message } from '../src'

let log: MockInstance<typeof console.log>

beforeEach(() => {
  vi.stubEnv('NO_COLOR', '1')
  log = vi.spyOn(console, 'log').mockImplementation(() => {})
})

afterEach(() => {
  message.defaults = {}
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const lines = () => log.mock.calls.map((args) => args.join(' '))

describe('message', () => {
  it('prints default labels', () => {
    message.info('a')
    message.success('b')
    message.error('c')
    message.warning('d')

    expect(lines()).toEqual([' INFO  a', ' DONE  b', ' ERROR  c', ' WARN  d'])
  })

  it('prints each argument on its own line', () => {
    message.info('a', 1)

    expect(lines()).toEqual([' INFO  a', ' INFO  1'])
  })

  it('applies default colors when color is enabled', () => {
    vi.stubEnv('NO_COLOR', '')
    vi.stubEnv('FORCE_COLOR', '1')
    message.info('a')

    expect(lines()[0]).toContain('\u001B[44m')
  })
})

describe('message.defaults', () => {
  it('prints string labels as is and keeps built-in labels for the rest', () => {
    message.defaults.info = '💬'
    message.defaults.success = '✅'

    message.info('a')
    message.success('b')
    message.error('c')

    expect(lines()).toEqual(['💬 a', '✅ b', ' ERROR  c'])
  })

  it('accepts text with a custom or no format', () => {
    vi.stubEnv('NO_COLOR', '')
    vi.stubEnv('FORCE_COLOR', '1')
    message.defaults = {
      success: { text: '成功' },
      error: { text: '失败', format: null },
      info: { text: 'i', format: 'cyan' },
    }

    message.success('a')
    message.error('b')
    message.info('c')

    const [success, error, info] = lines()
    expect(success).toContain('\u001B[42m')
    expect(success).toContain(' 成功 ')
    expect(error).toBe('失败 b')
    expect(info).toContain('\u001B[36m')
  })

  it('restores the built-in label when a level is removed', () => {
    message.defaults.info = '💬'
    message.info('a')

    delete message.defaults.info
    message.info('b')

    message.defaults.info = undefined
    message.info('c')

    expect(lines()).toEqual(['💬 a', ' INFO  b', ' INFO  c'])
  })

  it('applies to loggers destructured earlier', () => {
    const { info } = message

    message.defaults.info = '💬'
    info('a')

    expect(lines()).toEqual(['💬 a'])
  })
})

describe('message.create', () => {
  it('merges config over a copy of the current defaults', () => {
    message.defaults.success = '✅'
    const log = message.create({ info: '📦', error: undefined })

    log.info('a')
    log.success('b')
    message.info('c')

    expect(log.defaults).toEqual({ success: '✅', info: '📦' })
    expect(lines()).toEqual(['📦 a', '✅ b', ' INFO  c'])
  })

  it('is independent from the parent after creation', () => {
    message.defaults.error = { text: 'E' }
    const log = message.create()

    message.defaults.success = '✅'
    log.defaults.info = '📦'
    ;(log.defaults.error as { text: string }).text = 'X'

    log.success('a')
    message.info('b')
    message.error('c')

    expect(lines()).toEqual([' DONE  a', ' INFO  b', ' E  c'])
  })

  it('supports creating from an instance', () => {
    const child = message.create({ info: '💬' }).create({ error: '❌' })

    child.info('a')
    child.error('b')

    expect(lines()).toEqual(['💬 a', '❌ b'])
  })
})
