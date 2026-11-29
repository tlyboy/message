# @tlyboy/message

💬 零依赖的终端标签消息

| 类别 | 技术栈                  |
| ---- | ----------------------- |
| 语言 | TypeScript              |
| 着色 | `node:util` `styleText` |
| 构建 | tsdown                  |
| 规范 | oxlint、oxfmt           |

## 安装

```sh
npm install @tlyboy/message
```

需要 Node.js 22.13 及以上版本，仅发布 ESM。

## 使用说明

```ts
// ESM
import { message } from '@tlyboy/message'

// CommonJS（Node.js 22.12 起支持 require ESM）
const { message } = require('@tlyboy/message')
```

```ts
message.info('info')
message.success('success')
message.error('error')
message.warning('warning')

// 每个参数单独输出一行
message.info('first', 'second')
```

### 自定义标签

在程序入口调用一次 `message.config()`，之后各处照常使用 `message.xxx()`。传入字符串时原样输出，可以是 emoji 或任意文字；没设置的级别保持默认标签。

```ts
message.config({
  info: '💬',
  success: '✅',
  warning: { text: '警告' }, // 沿用默认的黄色底
  error: { text: 'ERR', format: ['white', 'bgMagenta'] }, // 任意 styleText 格式
})

message.success('done') // ✅ done
```

- 设置 `format: null` 可以只输出文字、不加样式。
- 多次调用会与之前的配置合并，把某一级设为 `undefined` 即恢复默认。
- 配置对整个进程生效，应在应用或 CLI 里设置；库里请改用 `message.create()`。

### 独立实例

`message.create()` 返回一个拥有独立标签的实例。它会继承全局配置（包括之后的 `message.config()`），自身的设置优先，且不会影响外部。

```ts
const log = message.create({ info: '📦' })

log.info('installing') // 📦 installing
log.success('done') // 跟随全局的 success 标签
message.info('hi') //  INFO  hi

log.config({ error: '💥' }) // 只影响 log
```

实例可以用 `log.create()` 继续嵌套。在 `log.config()` 里把某一级设为 `undefined`，会回退到继承来的标签。

颜色会根据 `NO_COLOR`、`FORCE_COLOR` 以及 stdout 是否为 TTY 自动处理。

### 开发

```sh
pnpm install
pnpm build
pnpm test
pnpm lint
pnpm format
pnpm typecheck
```

## 使用许可

[MIT](https://opensource.org/licenses/MIT) © tlyboy
