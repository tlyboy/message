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

Requires Node.js 22.13 or later.

## Usage

```ts
// ESM
import { message } from '@tlyboy/message'

// CommonJS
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

Colors follow `NO_COLOR`, `FORCE_COLOR` and whether stdout is a TTY.

### Development

```sh
pnpm install
pnpm build
pnpm lint
pnpm format
pnpm typecheck
```

## License

[MIT](https://opensource.org/licenses/MIT) © Guany
