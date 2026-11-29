# @tlyboy/message

💬 Labeled terminal messages with zero dependencies

| Category | Stack                   |
| -------- | ----------------------- |
| Language | TypeScript              |
| Styling  | `node:util` `styleText` |
| Build    | tsdown                  |
| Lint     | oxlint, oxfmt           |

## Install

```sh
npm install @tlyboy/message
```

Requires Node.js 22.13 or later. Published as ESM only.

## Usage

```ts
// ESM
import { message } from '@tlyboy/message'

// CommonJS (require(esm) is supported since Node.js 22.12)
const { message } = require('@tlyboy/message')
```

```ts
message.info('info')
message.success('success')
message.error('error')
message.warning('warning')

// Each argument is printed on its own line
message.info('first', 'second')
```

### Custom labels

`message.create()` returns a new instance. A string is printed as is, so you can pass an emoji or any text. Levels you leave out keep the default label.

```ts
const log = message.create({
  info: '💬',
  success: '✅',
  warning: { text: '警告' }, // keeps the default yellow badge
  error: { text: 'ERR', format: ['white', 'bgMagenta'] }, // any styleText format
})

log.success('done') // ✅ done
```

Pass `format: null` to print the text without styling. Instances can be extended again with `log.create()`, and the parent is left unchanged.

Colors follow `NO_COLOR`, `FORCE_COLOR` and whether stdout is a TTY.

### Development

```sh
pnpm install
pnpm build
pnpm test
pnpm lint
pnpm format
pnpm typecheck
```

## License

[MIT](https://opensource.org/licenses/MIT) © tlyboy
