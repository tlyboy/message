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

Call `message.config()` once, for example at your app's entry, and keep using `message.xxx()` everywhere. A string is printed as is, so you can pass an emoji or any text. Levels you leave out keep the default label.

```ts
message.config({
  info: '💬',
  success: '✅',
  warning: { text: '警告' }, // keeps the default yellow badge
  error: { text: 'ERR', format: ['white', 'bgMagenta'] }, // any styleText format
})

message.success('done') // ✅ done
```

- Pass `format: null` to print the text without styling.
- Later calls merge with earlier ones. Set a level to `undefined` to restore its default.
- The config is global to the process. Set it in apps and CLIs, not in libraries that others depend on.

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
