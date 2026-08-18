# SLucideIcon — Lucide 图标

## 使用边界

**适用场景:**

- 需要 Lucide 风格图标
  **不适用:**
- 项目已使用 @ant-design/icons 体系，保持一致性优先用 antd 图标
- 仅需少量图标，评估是否值得引入 lucide-react 依赖

## 类型定义

**AntdLucideIconProps**: `{ name: LucideIconName; size?: number | string; strokeWidth?: number; color?: string; } & Omit<LucideProps, 'size' | 'strokeWidth' | 'color'> & ComponentPropsWithoutRef<'svg'>`

**LucideIconName**: `keyof typeof LucideIcons`

## 使用示例

```tsx
import { SLucideIcon } from '@dalydb/sdesign';
import React from 'react';

export default () => <SLucideIcon name="Home" size={24} color="#1677ff" />;
```
