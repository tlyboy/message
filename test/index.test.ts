import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { message } from '../src'

let log: MockInstance<typeof console.log>

beforeEach(() => {
  vi.stubEnv('NO_COLOR', '1')
  log = vi.spyOn(console, 'log').mockImplementation(() => {})
})

afterEach(() => {
  message.config({ info: undefined, success: undefined, error: undefined, warning: undefined })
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

describe('message.config', () => {
  it('prints string labels as is and keeps defaults for the rest', () => {
    message.config({ info: '💬', success: '✅' })

    message.info('a')
    message.success('b')
    message.error('c')

    expect(lines()).toEqual(['💬 a', '✅ b', ' ERROR  c'])
  })

  it('accepts text with a custom or no format', () => {
    vi.stubEnv('NO_COLOR', '')
    vi.stubEnv('FORCE_COLOR', '1')
    message.config({
      success: { text: '成功' },
      error: { text: '失败', format: null },
      info: { text: 'i', format: 'cyan' },
    })

    message.success('a')
    message.error('b')
    message.info('c')

    const [success, error, info] = lines()
    expect(success).toContain('\u001B[42m')
    expect(success).toContain(' 成功 ')
    expect(error).toBe('失败 b')
    expect(info).toContain('\u001B[36m')
  })

  it('merges with earlier config and restores a level set to undefined', () => {
    message.config({ info: '💬' })
    message.config({ error: '❌' })
    message.info('a')
    message.error('b')

    message.config({ info: undefined })
    message.info('c')
    message.error('d')

    expect(lines()).toEqual(['💬 a', '❌ b', ' INFO  c', '❌ d'])
  })

  it('applies to loggers destructured before config', () => {
    const { info } = message

    message.config({ info: '💬' })
    info('a')

    expect(lines()).toEqual(['💬 a'])
  })
})

describe('message.create', () => {
  it('overrides labels without touching the parent', () => {
    const scoped = message.create({ info: '💬' })

    scoped.info('a')
    message.info('b')

    expect(lines()).toEqual(['💬 a', ' INFO  b'])
  })

  it('inherits the parent config, including later config calls', () => {
    const scoped = message.create({ info: '💬' })

    message.config({ info: 'ℹ', error: '❌' })
    scoped.info('a')
    scoped.error('b')
    message.info('c')

    expect(lines()).toEqual(['💬 a', '❌ b', 'ℹ c'])
  })

  it('keeps config on a child local and falls back to the parent on undefined', () => {
    message.config({ success: '✅' })
    const scoped = message.create()

    scoped.config({ success: '🎉' })
    scoped.success('a')
    message.success('b')

    scoped.config({ success: undefined })
    scoped.success('c')

    expect(lines()).toEqual(['🎉 a', '✅ b', '✅ c'])
  })

  it('supports nested instances', () => {
    const child = message.create({ info: '💬' }).create({ error: '❌' })

    child.info('a')
    child.error('b')

    expect(lines()).toEqual(['💬 a', '❌ b'])
  })
})
