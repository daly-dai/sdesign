# 02 · 类型规约

类型是组件库的 API 契约，也是 AI 文档生成的唯一来源。以下前三条为铁律。

## 1. ⛔ 用 Omit + extends，不用 HTMLAttributes<object> &

```ts
// ✅ 正确
interface SSelectProps extends SelectProps {
  dictKey?: string;
}

// ❌ 错误——触发 onChange / onFocus / onBlur 与 antd 同名属性交叉
type SelectType = HTMLAttributes<object> & ComponentProps<typeof Select>;
```

**已修复**：SSelect、SCheckGroup、SRadioGroup 已清除。
**已知例外**：SForm 的 `fieldProps` 因 22 组件联合触发 TS2590 编译器限制，暂无法移除（见 AGENTS.md 已知限制）。

## 2. ⛔ 自定义 onChange 用 Omit 排除原 onChange

当组件要「改写」onChange 的值语义（返回 string 而非 event）时：

```ts
// ✅ 正确
interface SInputProps extends Omit<InputProps, 'onChange'> {
  onChange?: (value: string) => void;
}
```

不 Omit 会导致同名属性交叉成 never 或类型冲突。

## 3. ⛔ 需要泛型推导的组件用 function 声明，不用 FC

```ts
// ✅ 正确——RecordType 可推导
function STable<RecordType = Record<string, unknown>>(
  props: STableProps<RecordType>,
) { ... }

// ❌ 错误——RecordType 锁死
const STable: FC<STableProps> = (props) => { ... }
```

非泛型组件统一用 `forwardRef + memo` 骨架（见 03-implementation.md），不要裸写 `FC`。

## 4. Ref 类型

需要暴露 ref 的组件：

```ts
export interface SInputProps extends Omit<InputProps, 'onChange'> { ... }
export type SInputRef = InputRef; // 或自定义

const SInput = memo(forwardRef<SInputRef, SInputProps>((props, ref) => { ... }));
```

Ref 类型必须 `export`，供消费方 `useRef<SInputRef>(null)`。

## 5. JSDoc 强制（⛔）

所有导出类型和 prop 必须带 JSDoc。AI 文档脚本会：

1. 提取 `export interface` / `export type` 及其属性。
2. 把 prop 的 JSDoc 作为字段说明写入 `ai/components/*.md`。

没有 JSDoc 的 prop 在 AI 文档里是「裸字段」，等于该字段对 AI 不可见。

```ts
export interface SButtonProps extends ButtonProps {
  /** 预设操作类型，自动设置文字和样式 */
  actionType?: SButtonActionType;
}
```

## 6. 字面量联合用 tuple()

```ts
import { tuple } from '@dalydb/sdesign/utils';

export const SButtonActionTypes = tuple('add', 'save', 'delete');
export type SButtonActionType = (typeof SButtonActionTypes)[number];
```

禁止手写 `'a' | 'b' | 'c'` 联合（tuple 可同时拿到值和类型）。

## 7. 导出要求

- types.ts 里所有 `export interface` / `export type` 会被 `src/components/index.ts` 汇总 `export *`。
- 新增组件记得在 index.ts 加 `export * from './{dir}/types'`。
- Hook 的入参 / 返回类型必须 `export`，否则 AI 文档不生成该 hook 的独立文档
  （历史 `useGetDictData` / `useScale` 因此缺失，已修复）。
