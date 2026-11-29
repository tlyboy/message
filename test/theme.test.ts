import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { parseTheme, themePath } from '../src/theme'

describe('themePath', () => {
  it('uses XDG_CONFIG_HOME, then ~/.config', () => {
    expect(themePath({ XDG_CONFIG_HOME: '/xdg' })).toBe(join('/xdg', 'tlyboy', 'message.json'))
    expect(themePath({})).toBe(join(homedir(), '.config', 'tlyboy', 'message.json'))
  })

  it('can point elsewhere or be turned off', () => {
    expect(themePath({ TLYBOY_MESSAGE_CONFIG: '/a.json' })).toBe('/a.json')
    expect(themePath({ TLYBOY_MESSAGE_CONFIG: 'false' })).toBeUndefined()
    expect(themePath({ TLYBOY_MESSAGE_CONFIG: '0' })).toBeUndefined()
  })
})

describe('parseTheme', () => {
  it('keeps valid labels', () => {
    expect(
      parseTheme(
        JSON.stringify({
          info: '💬',
          success: { text: '成功' },
          error: { text: 'E', format: ['white', 'bgRed'] },
          warning: { text: 'W', format: null },
        }),
      ),
    ).toEqual({
      info: '💬',
      success: { text: '成功' },
      error: { text: 'E', format: ['white', 'bgRed'] },
      warning: { text: 'W', format: null },
    })
  })

  it('drops invalid parts instead of throwing', () => {
    expect(parseTheme('not json')).toEqual({})
    expect(parseTheme('[]')).toEqual({})
    expect(
      parseTheme(
        JSON.stringify({
          info: 1,
          success: { format: 'red' },
          error: { text: 'E', format: 'not-a-color' },
          warning: { text: 'W', format: [] },
          debug: '🐛',
        }),
      ),
    ).toEqual({ error: { text: 'E' }, warning: { text: 'W' } })
  })
})

describe('message with a theme file', () => {
  let dir: string
  let output: string[]

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'message-theme-'))
    output = []
    vi.stubEnv('NO_COLOR', '1')
    vi.spyOn(console, 'log').mockImplementation((line) => output.push(line))
    vi.spyOn(console, 'error').mockImplementation((line) => output.push(line))
    vi.resetModules()
  })

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  async function load(theme: unknown) {
    const path = join(dir, 'message.json')

    writeFileSync(path, typeof theme === 'string' ? theme : JSON.stringify(theme))
    vi.stubEnv('TLYBOY_MESSAGE_CONFIG', path)

    return (await import('../src')).message
  }

  it('replaces built-in labels but not the ones set in code', async () => {
    const message = await load({ info: '💬', success: '✅', error: '❌' })

    message.defaults.success = '🎉'
    const log = message.create({ error: '💥' })

    message.info('a')
    message.success('b')
    message.warning('c')
    log.error('d')
    log.info('e')

    expect(output).toEqual(['💬 a', '🎉 b', ' WARN  c', '💥 d', '💬 e'])
  })

  it('falls back to the theme when a level is removed from defaults', async () => {
    const message = await load({ info: '💬' })

    message.defaults.info = 'I'
    message.info('a')
    delete message.defaults.info
    message.info('b')

    expect(output).toEqual(['I a', '💬 b'])
  })

  it('ignores a broken file', async () => {
    const message = await load('{ broken')

    message.info('a')

    expect(output).toEqual([' INFO  a'])
  })
})
