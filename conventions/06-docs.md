# 06 · 文档与 AI 产物规约

## 1. 三份文档，三种职责

| 文件                 | 职责                              | 谁来读               |
| -------------------- | --------------------------------- | -------------------- |
| `index.md`           | dumi 组件文档页（人读，网站渲染） | 开发者               |
| `metadata.json`      | AI 使用边界（源数据）             | AI 文档生成脚本      |
| `ai/components/*.md` | AI 消费文档（产物）               | 各类 AI 工具 / agent |

## 2. metadata.json schema（⛔）

```json
{
  "description": "一句话描述组件定位（必填，出现在 ai/README.md 速查表）",
  "antdTypeMap": {
    "RangePickerProps": "antd DatePicker.RangePicker"
  },
  "useWhen": ["适用场景 1", "适用场景 2"],
  "dontUseWhen": ["不适用场景 1"],
  "prefer": {
    "SButton.Group": "多个操作按钮并排时，不要手动排列多个 SButton"
  }
}
```

- `description` **必填**。缺失时 AI 文档里该组件描述退化成裸组件名。
- `antdTypeMap` **可选**。antd 类型名 → 可读名的就近覆盖，仅当该组件的 antd 基类命名不规则时填写（如 `RangePickerProps → "antd DatePicker.RangePicker"`、`ColumnType → "antd ColumnType"`）。常规 `XxxProps → antd Xxx` 由脚本通用规则自动解析，无需填写。
- `useWhen` / `dontUseWhen` / `prefer` 描述使用边界，AI 会据此判断该用哪个组件。

## 3. 源 vs 产物（⛔）

```
types.ts（导出类型 + JSDoc）      ┐
metadata.json（description/边界） ├─ npm run ai:generate ─→ ai/README.md
demos/basic.tsx（示例）          ┘                            ai/components/*.md
                                                             dist/index.d.ts（JSDoc 注入）
```

- **`ai/` 目录是生成产物，禁止手写。** 手写会被 `ai:generate` 覆盖。
- 改类型 / metadata / demo 后，跑 `npm run ai:generate` 重新生成。
- 组件描述从脚本的硬编码表下沉到 `metadata.json.description` 后，脚本不再维护描述表。

## 4. index.md（dumi）

- frontmatter 声明 `group`（分组标题）与 `order`（组内顺序）。

```md
---
toc: content
group:
  title: 基础组件
  order: 2
---

# SButton 按钮组件
```

- API 表放在文档尾部，列属性名 / 描述 / 类型 / 默认值。
- demo 引用见 04-demos.md。

## 5. 注册导出

新增组件后，在 `src/components/index.ts` 完成三处注册：

1. `import SXxx from './xxx';`
2. `export * from './xxx/types';`
3. 在底部 `export { ..., SXxx, ... }` 列出。

漏注册 = 组件不对外发布，也不会出现在 AI 文档扫描结果里。
