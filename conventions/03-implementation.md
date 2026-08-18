# 03 · 实现规约

## 1. ⛔ 统一 forwardRef + memo 骨架

```tsx
import React, { forwardRef, memo } from 'react';

import { SXxxProps, SXxxRef } from './types';

const SXxx = memo(
  forwardRef<SXxxRef, SXxxProps>((props, ref) => {
    // 实现
    return <div ref={ref} {...props} />;
  }),
);

SXxx.displayName = 'SXxx';

export default SXxx;
```

- `displayName` 必写，便于 React DevTools 与静态挂载识别。
- 需要泛型推导的组件例外，用 function 声明（见 02-types.md 铁律 3），不套 memo。
- 裸写 `FC` 是历史遗留（如 SInput），新增 / 重构时一律改用上述骨架。

## 2. onChange 值语义

统一约定：**S 组件的 onChange 返回业务值，不返回 event**。

| 组件                | onChange 返回     |
| ------------------- | ----------------- |
| SInput              | `string`          |
| SSelect / SCascader | 选中值（string）  |
| SCheckGroup         | 逗号分隔 string   |
| SDatePicker         | 格式化后的 string |

实现时用 `Omit<XxxProps, 'onChange'>` 排除原签名（见 02-types.md 铁律 2）。

## 3. 受控 / 非受控

- 组件自身不维护 value 状态，始终受控（value + onChange 由外部传）。
- 半受控组件（如 SCheckGroup 支持 `'a,b'` 反序列化）在实现内做归一化，但状态仍由外部持有。

## 4. 静态挂载子组件

```tsx
import Search from './components/search';

const SForm = Form as SFormType;
SForm.Search = Search;
```

- 挂载写在主入口 index.tsx 顶层。
- 脚本按行首 `SXxx.Sub = Xxx` 识别子组件，用于生成 AI 文档的子组件清单。
- 子组件实现放 `components/{sub-name}/index.tsx`。

## 5. 样式

- 组件私有样式写在 `{component}/index.css`（或 less），在 index.tsx `import './index.css'`。
- className 统一 `sdesign-` 前缀（如 `sdesign-tag`、`sdesign-tag-dot`）。
- 优先内联 style + token 常量，避免污染全局。
- stylelint 规则见 08-tooling.md。

## 6. 依赖与副作用

- 请求用 axios（项目依赖），hook 用 ahooks。
- 全局配置从 `ConfigContext` 读取（SConfigProvider 注入），不要在组件里各自发字典请求。
- 不要 import antd 内部路径（`antd/es/...`）作为实现依赖；类型引用可以。

## 7. 禁止事项

- 不直接修改 antd 组件内部 state / 私有 API。
- 不在组件里写业务逻辑（路由跳转、接口编排）。
- 不留 `any`（除非对齐 antd 泛型，需注释说明原因）。
