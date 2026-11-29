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

`message.create()` 会返回一个新实例。传入字符串时原样输出，可以是 emoji 或任意文字；没传的级别保持默认标签。

```ts
const log = message.create({
  info: '💬',
  success: '✅',
  warning: { text: '警告' }, // 沿用默认的黄色底
  error: { text: 'ERR', format: ['white', 'bgMagenta'] }, // 任意 styleText 格式
})

log.success('done') // ✅ done
```

设置 `format: null` 可以只输出文字、不加样式。新实例还能继续 `log.create()` 扩展，父实例不受影响。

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
