import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Never read the theme file of the machine running the tests.
    env: { TLYBOY_MESSAGE_CONFIG: 'false' },
  },
})
