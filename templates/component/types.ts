import { BaseProps } from 'antd';

/**
 * SXxx 组件 Props
 *
 * 继承 antd 基类；若改写 onChange 值语义，用 `Omit<BaseProps, 'onChange'>` 排除原签名。
 *
 * @example
 * ```tsx
 * <SXxx prop="value" onChange={(v) => console.log(v)} />
 * ```
 */
export interface SXxxProps extends Omit<BaseProps, 'onChange'> {
  /** 属性说明（JSDoc 必写，AI 文档从这里提取字段说明） */
  prop?: string;
  /** onChange 返回业务值，而非 event */
  onChange?: (value: string) => void;
}

/** SXxx 组件 Ref 类型 */
export type SXxxRef = HTMLDivElement; // 或 antd 基类的 Ref 类型
