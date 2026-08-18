# SFrameAnimation — 帧动画

## 使用边界

**适用场景:**

- 精灵图帧动画（Loading 动效、交互动画）
  **不适用:**
- 简单 Loading 状态，使用 antd Spin
- CSS 动画可实现的效果，不需要帧动画组件

## 类型定义

**FrameAnimationProps**

- direction?: 'vertical' | 'horizontal'
- imgNumber: number
- frameNumber?: number
- width: React.CSSProperties['width']
- height: React.CSSProperties['height']
- icon: string
- style?: React.CSSProperties

## 使用示例

```tsx
import { SFrameAnimation } from '@dalydb/sdesign';
import React from 'react';

export default () => (
  <SFrameAnimation
    imgNumber={24}
    frameNumber={60}
    width={64}
    height={64}
    icon="https://gw.alipayobjects.com/zos/rmsportal/VDnmPZrdjVgxQFqjEcED.png"
  />
);
```
