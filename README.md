# @tlyboy/message

💬 Labeled terminal messages with zero dependencies

| Category | Stack                   |
| -------- | ----------------------- |
| Language | TypeScript              |
| Styling  | `node:util` `styleText` |
| Build    | tsdown                  |
| Test     | Vitest                  |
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

Like `axios.defaults`, `message.defaults` holds the labels and is read on every call. Set it once, for example at your app's entry, and keep using `message.xxx()` everywhere. A string is printed as is, so you can pass an emoji or any text. Levels you leave out keep the built-in label.

```ts
message.defaults.info = '💬'
message.defaults.success = '✅'
message.defaults.warning = { text: '警告' } // keeps the built-in yellow badge
message.defaults.error = { text: 'ERR', format: ['white', 'bgMagenta'] } // any styleText format

message.success('done') // ✅ done
```

- Pass `format: null` to print the text without styling.
- Delete a level or set it to `undefined` to restore the built-in label. `message.defaults = {}` resets all of them.
- `message.defaults` applies to the whole process, so set it in apps and CLIs. Libraries should use `message.create()` instead.

### Instances

Like `axios.create()`, `message.create()` returns a new instance whose defaults are a copy of the current `message.defaults` merged with the given config. After that, changes on either side don't affect the other.

```ts
const log = message.create({ info: '📦' })

log.info('installing') // 📦 installing
message.info('hi') //  INFO  hi

log.defaults.error = '💥' // only affects log
```

Instances can create instances too: `log.create()`.

`info` and `success` are written to stdout, `error` and `warning` to stderr, so errors stay visible when stdout is redirected. Colors follow `NO_COLOR`, `FORCE_COLOR` and whether each stream is a TTY.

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
