# STag — 增强标签，支持字典确定性配色（字典固定 ⇒ 整组配色固定）与多渲染模式（bright/solid/tinted/gradient）+ 预置色板

## 使用边界

**适用场景:**

- 展示字典/枚举值对应的状态标签，且需要稳定、可区分的颜色
- 同一字典多值批量渲染（value 传数组）
- 需要「字典确定后整组配色固定不变」的场景
- 需要实心、渐变、浅底等非亮底视觉风格，用 variant + preset 快速切换
  **不适用:**
- 交互式可点击标签（选中/取消选中），应使用 antd CheckableTag 或 SCheckGroup
- 需要用户输入新增标签，应使用 antd Select mode='tags'
  **优先使用:**
- SDetail type 'tag' → 详情页字典标签渲染（后续将复用 STag）
- 语义标签（数据状态/优先级） → 用 colorMap + variant 表达，见 demos/semantic

## 类型定义

**STagProps** — STag 标签 Props

- value?: string | string[] — 待渲染的值，支持单个或多个
- separator?: string — 字符串分隔符：传入后 string 值按分隔符拆分为多个标签
- options?: STagOption[] — 自定义选项（优先级最高）
- dictKey?: string | string[] — 字典 key，支持多个（合并为一个查找表，前者优先）；配合 SConfigProvider globalDict
- dict?: STagDict — 显式字典，优先级高于 dictKey
- dictReflect?: STagDictReflect — 数组字典项的字段映射
- colorMap?: Record<string, STagColor> — 值 → 颜色 显式覆盖
- palette?: STagPaletteToken[] — 自定义调色板（整体替换默认 10 色）
- preset?: STagPreset — 预置色板（精选配色），优先级低于 palette、高于默认 10 色
- variant?: STagVariant — 渲染模式：决定纯色如何映射为背景/边框/文字/圆点
- getColor?: (
  value: string,
  index: number,
  option?: STagOption,
  ) => STagColor | undefined — 完全自定义取色（优先级最高）
- showDot?: boolean — 是否显示前置圆点
- shape?: STagShape — 标签形态
- size?: STagSize — 尺寸
- gap?: number | string — 多标签间距
- closable?: boolean — 是否可关闭（显示 × 按钮）
- closeIcon?: ReactNode — 自定义关闭图标
- onClose?: (value: string, e?: MouseEvent<HTMLElement>) => void — 点击关闭按钮回调，回传被关闭的 value
- emptyText?: ReactNode — 值缺失时的占位（默认不渲染）
- className?: string — 自定义类名
- style?: CSSProperties — 自定义样式

**STagDictReflect** — 字典字段映射：数组字典项的 value/label 字段名（与 SDetail 的 DictReflect 语义一致）

- name?: string — 值字段名
- label?: string — 文案字段名

**STagPaletteToken** — 标签主题四元组：亮底 + 同色系边框/文字/圆点

- bg: string — 背景色
- border: string — 边框色
- text: string — 文字色
- dot: string — 前置圆点色

**STagColor** — 显式覆盖色：6 位 hex（支持 3/8 位简写）或完整主题四元组: `string | STagPaletteToken`

**STagOption** — 自定义选项

- label: ReactNode — 显示文案
- value: string — 匹配值
- color?: STagColor — 覆盖该选项的主题色

**STagDict** — 字典数据：对象映射 或 数组项（数组项配合 dictReflect 取 value/label）: `| Record<string, string | number> | Record<string, string | number>[]`

**STagVariant**: `(typeof STagVariants)[number]`

**STagPreset**: `(typeof STagPresets)[number]`

**STagSize**: `(typeof STagSizes)[number]`

**STagShape**: `(typeof STagShapes)[number]`

## 使用示例

```tsx
/**
 * title: 基础用法
 * description: value 支持 string 与 string[]，无字典时按值稳定哈希取色
 */
import React from 'react';

import { STag } from '@dalydb/sdesign';

export default () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div>
      <h4>单个值（默认 middle）</h4>
      <STag value="running" />
    </div>
    <div>
      <h4>多个值（数组）</h4>
      <STag value={['running', 'stopped', 'pending']} />
    </div>
    <div>
      <h4>逗号分隔字符串</h4>
      <STag value="a,b,c" separator="," />
    </div>
    <div>
      <h4>三档尺寸（small / middle / large）</h4>
      <STag value="running" size="small" />
      <STag value="running" size="middle" style={{ margin: '0 8px' }} />
      <STag value="running" size="large" />
    </div>
    <div>
      <h4>前置圆点 / 方角</h4>
      <STag value="running" showDot />
      <STag value="stopped" shape="square" style={{ marginLeft: 8 }} />
    </div>
  </div>
);
```
