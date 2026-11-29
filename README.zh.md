# @tlyboy/message

💬 零依赖的终端标签消息

| 类别 | 技术栈                  |
| ---- | ----------------------- |
| 语言 | TypeScript              |
| 着色 | `node:util` `styleText` |
| 构建 | tsdown                  |
| 测试 | Vitest                  |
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

和 `axios.defaults` 一样，`message.defaults` 保存着各级标签，每次输出时读取。在程序入口设置一次，之后各处照常使用 `message.xxx()`。传入字符串时原样输出，可以是 emoji 或任意文字；没设置的级别保持内置标签。

```ts
message.defaults.info = '💬'
message.defaults.success = '✅'
message.defaults.warning = { text: '警告' } // 沿用内置的黄色底
message.defaults.error = { text: 'ERR', format: ['white', 'bgMagenta'] } // 任意 styleText 格式

message.success('done') // ✅ done
```

- 设置 `format: null` 可以只输出文字、不加样式。
- 删除某一级或设为 `undefined` 即恢复内置标签，`message.defaults = {}` 会全部恢复。
- `message.defaults` 对整个进程生效，应在应用或 CLI 里设置；库里请改用 `message.create()`。

### 实例

和 `axios.create()` 一样，`message.create()` 返回一个新实例，它的 defaults 是当前 `message.defaults` 的拷贝再合并传入的配置。创建之后，双方的修改互不影响。

```ts
const log = message.create({ info: '📦' })

log.info('installing') // 📦 installing
message.info('hi') //  INFO  hi

log.defaults.error = '💥' // 只影响 log
```

实例也能继续创建实例：`log.create()`。

`info`、`success` 输出到 stdout，`error`、`warning` 输出到 stderr，重定向 stdout 时错误信息依然可见。颜色会根据 `NO_COLOR`、`FORCE_COLOR` 以及对应的输出流是否为 TTY 自动处理。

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
