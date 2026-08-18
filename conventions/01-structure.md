# 01 · 组件目录结构与文件职责

每个组件一个目录，目录名 kebab-case。以下文件为**强制项**，缺一不可
（`templates/component/` 已内置，新增组件直接复制改名）。

## 1. 标准结构

```
{component}/
├── types.ts                    # ⛔ 全部 Props + 子类型 + 常量类型，必须带 JSDoc
├── index.tsx                   # ⛔ 组件实现（forwardRef + memo）
├── index.md                    # ⛔ dumi 文档页
├── metadata.json               # ⛔ AI 使用边界 + description（源）
├── demos/                      # ⛔ 至少 index.tsx + basic.tsx
│   ├── index.tsx               # dumi 聚合 demo
│   └── basic.tsx               # 最小示例（被 ai:generate 嵌入 AI 文档）
└── __tests__/                  # 核心组件至少 index.test.tsx
    └── index.test.tsx
```

可选文件：`constant.tsx`、`instance.tsx`、`index.css`、`components/`（子组件目录）。

## 2. 各文件职责

### types.ts

- 定义全部**导出**类型：主 Props、子组件 Props、Ref 类型、常量类型。
- 所有导出类型必须带 JSDoc（AI 文档从 JSDoc 提取字段说明）。
- 类型规约见 02-types.md。

### index.tsx

- 组件唯一实现入口，`export default`。
- 统一 `forwardRef + memo` 骨架（见 03-implementation.md）。
- 静态挂载子组件（`SForm.Search = ...`）也在本文件完成。

### index.md

- dumi 文档页，frontmatter 声明 group / order。
- demo 用 `<code src="./demos/xxx.tsx">` 引用，路径相对当前组件目录。
- 写法规约见 06-docs.md。

### metadata.json

- AI 使用边界的**源数据**，schema 见 06-docs.md。
- 字段：`description`（必填）、`useWhen`、`dontUseWhen`、`prefer`。
- 手写；改这里后跑 `npm run ai:generate` 才生效。

### demos/

- **目录名统一 `demos/`（复数），禁止 `demo/`**（历史遗留已迁移）。
- `index.tsx`：dumi 聚合演示页，frontmatter 带 `title`。
- `basic.tsx`：最小可运行示例，会被 `ai:generate` 原样嵌入 AI 文档，务必精简、可独立运行。

### **tests**/

- vitest 测试，命名 `{目标}.test.tsx`，入口至少 `index.test.tsx`。
- 规约见 05-tests.md。

## 3. 子组件与静态挂载的文件组织

当组件有多个子组件（如 SForm.Group / SForm.Search / SForm.FormItem）：

```
form/
├── index.tsx                 # 主入口：import 各子组件并静态挂载
├── types.ts                  # 所有子组件 Props 汇总导出
└── components/
    ├── group/index.tsx
    ├── search/index.tsx
    └── form-field/index.tsx
```

- 子组件放 `components/{sub-name}/`，各自独立 index.tsx。
- 主入口 `SForm.Search = Search` 完成挂载（写法见 03-implementation.md）。

## 4. 命名一致性（⛔）

| 目录/文件           | 约定                                                        |
| ------------------- | ----------------------------------------------------------- |
| demo 目录           | `demos/`（禁止 `demo/`）                                    |
| 测试目录            | `__tests__/`                                                |
| AI 文档脚本扫描路径 | `types.ts`、`index.tsx`、`metadata.json`、`demos/basic.tsx` |

路径写错会导致该组件在 AI 文档里「消失」或降级（描述退化成组件名）。
