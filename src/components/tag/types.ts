import { tuple } from '@dalydb/sdesign/utils';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';

/** 字典字段映射：数组字典项的 value/label 字段名（与 SDetail 的 DictReflect 语义一致） */
export interface STagDictReflect {
  /** 值字段名 @default 'name' */
  name?: string;
  /** 文案字段名 @default 'label' */
  label?: string;
}

/** 标签主题四元组：亮底 + 同色系边框/文字/圆点 */
export interface STagPaletteToken {
  /** 背景色 */
  bg: string;
  /** 边框色 */
  border: string;
  /** 文字色 */
  text: string;
  /** 前置圆点色 */
  dot: string;
}

/** 显式覆盖色：6 位 hex（支持 3/8 位简写）或完整主题四元组 */
export type STagColor = string | STagPaletteToken;

/** 自定义选项 */
export interface STagOption {
  /** 显示文案 */
  label: ReactNode;
  /** 匹配值 */
  value: string;
  /** 覆盖该选项的主题色 */
  color?: STagColor;
}

/** 字典数据：对象映射 或 数组项（数组项配合 dictReflect 取 value/label） */
export type STagDict =
  | Record<string, string | number>
  | Record<string, string | number>[];

/** 标签渲染模式：决定纯色如何映射为背景/边框/文字/圆点 */
export const STagVariants = tuple('bright', 'solid', 'tinted', 'gradient');
export type STagVariant = (typeof STagVariants)[number];

/** 预置色板名（精选自历史 tagRender 色板，去重归一） */
export const STagPresets = tuple(
  'material',
  'tech-blue',
  'morandi',
  'forest',
  'ocean',
  'macaron',
  'aurora',
  'sunset',
  'chakra',
  'soft-gradient',
);
export type STagPreset = (typeof STagPresets)[number];

/** 标签尺寸 */
export const STagSizes = tuple('small', 'middle', 'large');
export type STagSize = (typeof STagSizes)[number];

/** 标签形态 */
export const STagShapes = tuple('pill', 'round', 'square');
export type STagShape = (typeof STagShapes)[number];

/** STag 标签 Props */
export interface STagProps {
  /** 待渲染的值，支持单个或多个 */
  value?: string | string[];
  /** 字符串分隔符：传入后 string 值按分隔符拆分为多个标签 */
  separator?: string;

  /** 自定义选项（优先级最高） */
  options?: STagOption[];
  /** 字典 key，支持多个（合并为一个查找表，前者优先）；配合 SConfigProvider globalDict */
  dictKey?: string | string[];
  /** 显式字典，优先级高于 dictKey */
  dict?: STagDict;
  /** 数组字典项的字段映射 */
  dictReflect?: STagDictReflect;

  /** 值 → 颜色 显式覆盖 */
  colorMap?: Record<string, STagColor>;
  /** 自定义调色板（整体替换默认 10 色） */
  palette?: STagPaletteToken[];
  /** 预置色板（精选配色），优先级低于 palette、高于默认 10 色 */
  preset?: STagPreset;
  /** 渲染模式：决定纯色如何映射为背景/边框/文字/圆点 @default 'bright' */
  variant?: STagVariant;
  /** 完全自定义取色（优先级最高） */
  getColor?: (
    value: string,
    index: number,
    option?: STagOption,
  ) => STagColor | undefined;

  /** 是否显示前置圆点 @default false */
  showDot?: boolean;
  /** 标签形态 @default 'pill' */
  shape?: STagShape;
  /** 尺寸 @default 'middle' */
  size?: STagSize;
  /** 多标签间距 @default 8 */
  gap?: number | string;
  /** 是否可关闭（显示 × 按钮）@default false */
  closable?: boolean;
  /** 自定义关闭图标 */
  closeIcon?: ReactNode;
  /** 点击关闭按钮回调，回传被关闭的 value */
  onClose?: (value: string, e?: MouseEvent<HTMLElement>) => void;
  /** 值缺失时的占位（默认不渲染） */
  emptyText?: ReactNode;

  /** 自定义类名 */
  className?: string;
  /** 自定义样式 */
  style?: CSSProperties;
}
