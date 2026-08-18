// ─── 共享类型定义 ───────────────────────────────────────────────

export interface PropInfo {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

/** 一个 interface 或 type 的完整定义 */
export interface TypeDef {
  name: string;
  kind: 'interface' | 'type';
  /** extends 声明（仅 interface 有） */
  extendsFrom?: string;
  /** 提取到的属性列表（type alias 无法结构化解析时为空） */
  props: PropInfo[];
  /** type alias 的原始定义文本（当 props 为空时用于输出） */
  rawType?: string;
  /** JSDoc 描述 */
  description: string;
}

export interface SubComponent {
  name: string;
  source: 'internal' | 'antd';
  importName: string;
}

/** 组件使用边界（从 metadata.json 读取） */
export interface ComponentBoundary {
  description?: string;
  /** antd 类型名 → 可读名的就近覆盖（命名不规则的例外） */
  antdTypeMap?: Record<string, string>;
  useWhen: string[];
  dontUseWhen: string[];
  prefer: Record<string, string>;
}

export interface ComponentMeta {
  name: string;
  /** 组件目录名（如 form, search-table） */
  dirName: string;
  description: string;
  /** 主 Props 接口名 */
  mainPropsName: string;
  /** 该组件 types.ts 中所有类型定义 */
  typeDefs: TypeDef[];
  extendsFrom?: string;
  subComponents: SubComponent[];
  staticMethods: string[];
  /** 使用边界（从 metadata.json 提取） */
  boundary?: ComponentBoundary;
}

export interface HookMeta {
  name: string;
  description: string;
  /** 所有相关类型定义（参数、返回值等） */
  typeDefs: TypeDef[];
  /** 主签名文本（从 hook 函数声明提取） */
  signature: string;
}

/** 全局类型注册表中的条目 */
export interface KnownTypeEntry {
  source: 'component' | 'hook';
  sourceName: string;
  typeDef: TypeDef;
}

/** 组合引用：某个 prop 引用了外部组件/Hook 的类型 */
export interface CompositionRef {
  propName: string;
  propDescription: string;
  typeName: string;
  entry: KnownTypeEntry;
}

export interface LibraryMeta {
  name: string;
  version: string;
  components: ComponentMeta[];
  hooks: HookMeta[];
}

/** 解析 extends 子句中的继承信息 */
export interface ExtendsInfo {
  /** 解析出的 antd 组件名（如 "antd Cascader"） */
  antdBase?: string;
  /** 被 Omit 覆盖的属性名列表 */
  omittedProps: string[];
}
