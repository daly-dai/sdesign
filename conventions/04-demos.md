# 04 · Demo 规约

## 1. 目录与命名（⛔）

- **统一 `demos/`（复数）**，禁止 `demo/`（历史遗留的 error-boundary / frame-animation / lucide-icon 已迁移）。
- 每个组件至少两个 demo：
  - `demos/index.tsx` —— dumi 聚合演示页
  - `demos/basic.tsx` —— 最小可运行示例

## 2. demos/index.tsx（dumi 聚合页）

- 顶部 frontmatter 注释声明 `title`（可选 `description`）。
- 从 `@dalydb/sdesign` 导入组件，不要用相对路径导入实现文件。

```tsx
/**
 * title: 基础使用
 * description: 展示 SButton 组件的基础使用
 */

import React from 'react';

import { SButton } from '@dalydb/sdesign';

export default () => (
  <div style={{ padding: '20px' }}>
    <SButton actionType="save" />
  </div>
);
```

## 3. demos/basic.tsx（AI 文档示例）

- 会被 `ai:generate` **原样嵌入** AI 文档的「使用示例」，务必：
  - 精简、单屏、可独立运行；
  - 只演示核心用法，不堆砌边界场景；
  - 从 `@dalydb/sdesign` 导入。
- 没有 `basic.tsx` 的组件，AI 文档里就没有使用示例。

```tsx
import React from 'react';

import { SButton } from '@dalydb/sdesign';

export default () => (
  <div>
    <SButton actionType="save" />
    <SButton actionType="delete" />
  </div>
);
```

## 4. index.md 引用

```md
<code src="./demos/index.tsx"></code>
<code src="./demos/basic.tsx"></code>
```

路径相对当前组件目录，指向 `demos/`。
