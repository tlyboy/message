import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { message } from '../src'

let log: MockInstance<typeof console.log>

beforeEach(() => {
  vi.stubEnv('NO_COLOR', '1')
  log = vi.spyOn(console, 'log').mockImplementation(() => {})
})

afterEach(() => {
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

describe('message.create', () => {
  it('prints string labels as is and keeps defaults for the rest', () => {
    const emoji = message.create({ info: '💬', success: '✅' })

    emoji.info('a')
    emoji.success('b')
    emoji.error('c')

    expect(lines()).toEqual(['💬 a', '✅ b', ' ERROR  c'])
  })

  it('accepts text with a custom or no format', () => {
    vi.stubEnv('NO_COLOR', '')
    vi.stubEnv('FORCE_COLOR', '1')
    const zh = message.create({
      success: { text: '成功' },
      error: { text: '失败', format: null },
      info: { text: 'i', format: 'cyan' },
    })

    zh.success('a')
    zh.error('b')
    zh.info('c')

    const [success, error, info] = lines()
    expect(success).toContain('\u001B[42m')
    expect(success).toContain(' 成功 ')
    expect(error).toBe('失败 b')
    expect(info).toContain('\u001B[36m')
  })

  it('inherits from the parent instance without changing it', () => {
    const parent = message.create({ info: '💬' })
    const child = parent.create({ error: '❌' })

    child.info('a')
    child.error('b')
    parent.error('c')
    message.info('d')

    expect(lines()).toEqual(['💬 a', '❌ b', ' ERROR  c', ' INFO  d'])
  })
})
