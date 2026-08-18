---
toc: content
group:
  title: 基础组件
  order: 3
---

# STag 标签

## 介绍

独立的标签渲染组件（不基于 antd），提供「明亮配色 + 字典确定性配色 + 三档尺寸」。

- **明亮配色**：亮底 + 同色系边框/文字，默认 10 色（可选前置圆点）。
- **字典确定性配色**：字典确定后，所有字典值的主题风格与颜色即固定（按字典内稳定序号取色，零随机）。
- **多字典**：`dictKey` 支持数组，多个字典合并为一个查找表。
- **三档尺寸**：`small` / `middle`（默认）/ `large`。
- **渲染模式**：`variant` 支持 `bright`（亮底）/ `solid`（实心）/ `tinted`（浅底）/ `gradient`（渐变）。
- **预置色板**：`preset` 提供精选配色（纯色/渐变），配合 `variant` 使用。

<code src="./demos/index.tsx"></code>

<code src="./demos/basic.tsx"></code>

<code src="./demos/dict.tsx"></code>

<code src="./demos/options.tsx"></code>

<code src="./demos/variant.tsx"></code>

<code src="./demos/preset.tsx"></code>

<code src="./demos/semantic.tsx"></code>

<code src="./demos/colors.tsx"></code>

<code src="./demos/closable.tsx"></code>

## API

| 属性名      | 描述                                       | 类型                                       | 默认值   |
| ----------- | ------------------------------------------ | ------------------------------------------ | -------- |
| value       | 待渲染的值，支持单个或多个                 | string \| string[]                         |          |
| separator   | 字符串分隔符，传入后 string 值按分隔符拆分 | string                                     |          |
| options     | 自定义选项（label/value/color）            | STagOption[]                               |          |
| dictKey     | 字典 key，支持多个（合并，前者优先）       | string \| string[]                         |          |
| dict        | 显式字典，优先级高于 dictKey               | Record \| Record[]                         |          |
| dictReflect | 数组字典项的字段映射                       | { name?; label? }                          |          |
| colorMap    | 值 → 颜色 显式覆盖                         | Record<string, string \| STagPaletteToken> |          |
| palette     | 自定义调色板（四元 token，优先级最高）     | STagPaletteToken[]                         |          |
| preset      | 预置色板（精选配色），优先级低于 palette   | STagPreset                                 |          |
| variant     | 渲染模式：亮底/实心/浅底/渐变              | STagVariant                                | 'bright' |
| getColor    | 完全自定义取色                             | (value, index, option) => string \| token  |          |
| showDot     | 是否显示前置圆点                           | boolean                                    | false    |
| shape       | 形态                                       | 'pill' \| 'round' \| 'square'              | 'pill'   |
| size        | 尺寸                                       | 'small' \| 'middle' \| 'large'             | 'middle' |
| gap         | 多标签间距                                 | number \| string                           | 8        |
| closable    | 是否可关闭（显示 × 按钮）                  | boolean                                    | false    |
| closeIcon   | 自定义关闭图标                             | ReactNode                                  |          |
| onClose     | 点击关闭回调，回传被关闭的 value           | (value, e?) => void                        |          |
| emptyText   | 值缺失时的占位                             | ReactNode                                  |          |
