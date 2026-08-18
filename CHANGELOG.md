# Changelog

## 1.15.0

### ✨ Features

- **STag**：新增 `variant` 渲染模式 `bright`（亮底）/ `solid`（实心）/ `tinted`（浅底）/ `gradient`（渐变），决定纯色如何映射为背景/边框/文字/圆点
- **STag**：新增 `preset` 预置色板（10 组：material / chakra / tech-blue / morandi / forest / ocean / macaron / aurora / sunset / soft-gradient），优先级低于 `palette`、高于默认 10 色
- **STag**：新增 hover 动效（微抬升 + 按 variant 分档投影/明暗，含 `prefers-reduced-motion` 无障碍降级）

### ✨ Enhancements

- **STag**：取色优先级链扩展为 `getColor > colorMap > option.color > palette > preset > 默认 10 色`，渐变在 bright/tinted 下按 solid 兜底，并新增 `readableTextColor` 自动黑白文字
- **STag**：`STagSize` / `shape` 由手写字面量联合改为 `tuple` 导出（`STagSizes` / `STagShapes`）
- **STag**：demo 重组 — 合并 multi-dict 进 dict、新增 variant / preset / semantic，示例改用真实业务值，`index.md` / `metadata.json` 同步
- **脚本**：`gen-llms-txt.ts` 按职责拆分为 8 个模块（`gen-{config,types,parser,components,hooks,composition,render}.ts`），入口只保留编排逻辑
- **脚本**：类型解析由正则替换为 `ts.createSourceFile` AST，嵌套 / 多行泛型、交叉类型、联合类型不再漏提取；组件描述与 antd 基类映射下沉到各组件 `metadata.json`（`description` / `antdTypeMap`），脚本不再维护硬编码表

### ⚠️ API Changes

- **tagRender**：移除未注册的孤儿组件（无文档、`dictItem` 依赖不存在的 `src/store/dict`，构建即崩）；其「预置风格 + 色板」能力已吸收进 STag 的 `variant` + `preset`

### 🔧 Fixes

- **useGetDictData**：内部函数名 `useGetDict` 对齐导出名 `useGetDictData` 并导出入参类型 `UseGetDictType`，修复该 hook 类型与 AI 文档缺失
- **useScale**：导出 `ScaleFnType`，修复 AI 文档缺失
- **STag**：`index.css` 修复 2 处 stylelint 报错（`alpha-value-notation` / `value-keyword-case`）

### 🧪 Tests

- 新增 `tag` 单测（渲染 / 原值兜底 / variant 类名 / preset 取色 / onClose 回传 / applyVariant / readableTextColor）
- 新增 `button` / `input` 单测（actionType 预设文字与 children 覆盖 / onChange 返回 string / trim）

### 📝 AI 文档

- 补齐此前漏提取的类型：`STableProps` / `SColumn`（STable）、`SProTableProps`（SProTable）、`ModalContainerRef` / `ModalChildProps`（SModalContainer）、`DrawerContainerRef` / `DrawerChildProps`（SDrawerContainer）、`RenderChildren`（SForm）、`RangeValueObjectType`（SDatePickerRange）
- 修复 `SProTable` / `STextEllipsis` 描述退化为裸组件名；补全 SForm 缺失的「继承自 antd Form」
- 组件 demo 目录统一为 `demos/`（error-boundary / frame-animation / lucide-icon 由 `demo/` 迁移）

### 📝 Docs

- 新增 `conventions/` 开发规约（8 篇）+ 精简 `AGENTS.md` + `templates/component/` 组件模板，统一组件增删改的规范与脚手架

## 1.14.0

### ⚠️ API Changes

- **STable**：删除 `isSeq` 序号列属性（与 `render:'index'` 职责重叠），改用 `columns` 中 `render: 'index'`；同步清理类型、文档、demo
- **STable**：补 `forwardRef`，可透传 antd Table 实例（`scrollTo` 等）
- **STable**：`render:'ellipsis'` 由自定义 `STextEllipsis` 迁移为 antd 原生列 `ellipsis`（自带 tooltip + 标准省略号）；`STextEllipsis` 标 `@deprecated` 保留
- **SDetail**：`name` 数组语义澄清——数组表示「取多个顶层字段组成数组」（如 rangeTime 的 `['start','end']`），非嵌套路径；字符串 `'a.b'` 不解析点号（嵌套请用顶层 `detailName`）
- **SDetail**：`gap` 类型 `number` → `number | string`；`SDetailProps` 新增 `data-*` / `aria-*` 透传
- **SDetail**：`TYPE_RENDERERS` 由 `Record<string, ...>` 收紧为 `Record<ItemType, ...>`（新增渲染类型时编译器强制补全渲染器）
- **SCollapse**：`onExpand` 回调参数语义修正为「展开状态」，并修复此前回调拿到点击前旧值
- **useProTable**：`ProService<TParams, TResponse>` 的 `TResponse` 串通到 `UseProTableReturn<TResponse>`，`tableProps.dataSource` 从响应 `list` 字段推导列表项类型
- **useProTable**：`search()` 不再硬编码 `pageSize: 10`，保持用户上次选择的 pageSize

### 🔧 Fixes

- **useProTable**：修复接口返回 `null` / `mutate(null)` 时 `raw[pf.list]` 抛 TypeError
- **useProTable**：修复 `refreshDeps` 漏 `!manual` 守卫（对齐 ahooks useAntdTable）
- **SProTable**：修复 `title` 传 ReactNode 时内容丢失（`$$typeof` Symbol 检测错误，改用 `React.isValidElement`）
- **SProTable**：修复 `tableProps.pagination={false}` 关不掉分页
- **STable**：修复 `render:'datetime'` 空值渲染成当前时间、13 位时间戳字符串误解析成 1681 年
- **STable**：修复字典值 `0`/`''`/`false` 被 `||` 回退（统一 `??`）
- **STable**：`convertToText` 布尔/bigint 转字符串，清理冗余对象分支
- **SForm**：修复 readonly 的 `disabled` 被 `undefined` 覆盖（单独用 `SForm.Item` readonly 仍可编辑）
- **SForm**：实现全局 `required`（此前文档声明但未生效）
- **SDetail**：修复 Group 强制 `hasCardBg=true` 覆盖用户配置；`label` undefined 渲染空单元格；text 值 `false` 渲染空白；file 空数组；`items` 含 null 元素抛错
- **utils/dict**：修复 `||` 吞掉字典值 `0`/`''`

### ✨ Enhancements

- **SDetail**：`restProps` 透传 `data-testid` / `aria-*`；未知渲染 type 增加 dev 环境 warn
- **脚本**：`gen-llms-txt.ts` 修正硬编码组件描述（SForm 18 种、SDetail 8 种渲染类型）与 `extractStructure` 正则误匹配（不再生成伪「STable.render」静态方法）

### 🧪 Tests

- 新增 `detail` 单测（11 用例：基础渲染 / name 数组 / dict / 空值 / label 缺省 / detailName / null 元素 / data-testid 透传 / Group）
- 新增 `collapse` 单测（4 用例：onExpand 展开状态 / setCollapse / disabled）
- `useProTable` 补 `raw=null`、`refreshDeps manual` 回归；`pro-table` 补 `pagination={false}`、`title` ReactNode；`STable` 补 datetime 空值 / 时间戳 / 字典 0；`search.test` 修正 useExpand mock 公式
- 全量测试 372 用例通过

## 1.13.0

### ⚠️ API Changes

- **SForm**：`items[].fieldProps` 类型从 `HTMLAttributes<object> &` 交叉改为判别式联合，随 `type` 精确推导（`type:'select'`→`SelectProps`、`type:'input'`→`SInputProps` 等），并根治声明生成时的 TS2590
- **SForm**：废弃别名 `SDatePicker` / `SDatePickerRange` / `SCascader` 移出 `FormComType` 类型联合（运行时 `FORM_ITEM_COM_MAP` 仍兼容），`items` 中使用这些别名字面量将不再有 `fieldProps` 类型提示，建议迁移到规范名
- **SForm**：移除未使用导出 `FormComPropsType`；`ItemsProps` 改为内部宽松类型，公开配置统一走 `SFormItems`
- **SForm**：`gridColumn` 类型 `number | string` → `number`（字符串值此前从未生效）
- **SForm**：`onFinish` 类型由 `(e?: any) => void` 恢复为 `(values: Values) => void`，`SFormProps` / `SFormGroupProps` / `SearchProps` 泛型化
- **SForm**：`SForm.Item` 单独使用时不再强制 `marginBottom: 0`，恢复 antd 默认下边距（`items` 数组路径行为不变）

### 🔧 Fixes

- **SForm**：`SDatePickerRange` / `SCascader` / `SCheckGroup` 由 `useState + useEffect` 同步外部值改为半受控 `useMemo`，修复受控场景的闪烁 / 丢输入 / 双重渲染
- **SForm**：修复 `Search` 非卡片模式 `style` 覆盖默认 `marginBottom`；key 改用 `namePathToKey`（数组 name 不再变 `a,b`）；`gridColumn` 加 `[1, columns]` clamp；补空 label 项的列间距
- **SForm**：修复 `colProps` / `hidden` / `gridColumn` 泄漏进 `Form.Item`；`formName` 嵌套与 key 生成统一为 `resolveNamePath` / `namePathToKey`
- **DynamicContainer**：移除 `<CustomContainer {...(props as any)}>` 展开函数组件 props 的 hack
- **SInput**：trim 不再作用于显示值，修复光标跳动 / 首尾空格无法输入
- **utils**：修复 `types/reg.d.ts` 的 `key: regKey` 未定义类型；修复 `validate()` 带 `g` 标志正则的 `lastIndex` 残留

### ✨ Enhancements

- **SForm**：移除 ItemRender 全表单 `Form.useWatch`，普通表单项零订阅（输入不再触发全表单重渲染，仅函数型 `customCom` 订阅）
- **SForm**：cascader / table 重组件统一静态加载，删除 `lazy()` + `Suspense`
- **SForm**：抽取 `useFormBehavior` / `resolveLabelCol` / `resolveNamePath` / `namePathToKey`，消除 InstanceForm / Group / Search 重复逻辑
- **SForm**：`DEFAULT_CONFIG_MAP` 去生成函数改字面量；`Group` 补齐 `labelWidth` / `labelCol`；三种模式容器底部 `marginBottom: 16` 统一

### 🧪 Tests

- 新增 `utils/reg.test.ts`（`validate` 的 `g` 标志 lastIndex 回归）
- 新增 `check-group` 半受控单测（受控反序列化 / 非受控 onChange 序列化）
- `form-field` 补 `SDatePicker` / `SDatePickerRange` 废弃别名运行时兼容测试；`item-render` 样式断言强化
- 全量测试 350 用例通过

### 📦 Dependencies

- `jsdom` `^27.4.0` → `^30.0.0`（解决 Node 24 下 ESM 依赖加载问题）
- `test` / `test:watch` 脚本加 `--experimental-require-module`
- 新增 `.nvmrc`（`18.19.0`，用于 dumi 文档站）

## 1.12.0

### ⚠️ API Changes

- **SForm**：移除 `type: 'upload'` 控件类型（此前因懒加载映射缺失已无法正常渲染），`FormFieldMapType`、`FORM_ITEM_COM_MAP`、`DEFAULT_CONFIG_MAP` 中同步清理

### 🔧 Fixes

- **SForm**：修复 `type='treeSelect'` 被错误标记为懒加载导致渲染为"未知组件类型"的 bug（从 `HEAVY_COMPONENTS` 移除，回归直接引用）
- **SForm**：`Search` 组件操作区移除 `|| true` 死代码条件包裹
- **SForm**：`Group` 组件移除 `filter().map()` 后的冗余 `|| []`

### ✨ Enhancements

- **SForm**：性能优化 — 移除 7 处无意义 `useMemo`（`formTypeConfig`×3 / `dynamicSpan` / `formStyle` / `itemName` / `styleData`），消除假 memo 的 GC 开销
- **SForm**：移除未使用的 `FORM_ITEM_COM_MAP_BY_KEY` 和 `LIGHT_COMPONENTS` 死代码

### ✨ Features

- **SButton**：新增 `actionType="add"` 预设类型（图标 `Plus`，文字 `"新增"`，按钮类型 `primary`）

### 🧪 Tests

- **SForm**：单测从 3 文件 26 用例 → 6 文件 131 用例，新增 Search / Group / FormField 三个此前零测试的核心子组件覆盖
- **SForm**：`instance.test.tsx`（6→23）/ `item-render.test.tsx`（8→25）/ `constant.test.ts`（12→28），补全 columns、labelWidth、layout、formName、fieldProps 优先级、22 种 type 全覆盖等场景

### 📝 Docs

- **SForm**：`index.md` / `form-documentation.md` / `ai/components/SForm.md` 移除 upload 类型描述
- **SButton**：`ai/components/SButton.md` 新增 `add` 类型说明

## 1.10.2

### ⚠️ API Changes

- **SDetail**：移除 `img` 图片渲染类型，`type: 'img'` 不再支持。如需展示图片，请使用 `render` 自定义渲染配合 antd `Image` 组件

### ✨ Enhancements

- **SDetail**：`basic` 示例大幅增强，覆盖全部 7 种内置类型（text / dict / file / rangeTime / checkbox / placeholder / empty），并结合 `SConfigProvider` 演示全局字典 `dictKey` 用法
- **SDetail**：移除标签样式硬编码 `minWidth: 98px`，布局更灵活
- **SDetail**：移除内置 base64 图片降级常量 `FALL_BACK_STRING`，减少包体积

### 📝 AI 文档

- 全组件 `ai/components/*.md` 批量更新，与源码保持一致

## 1.10.1

### 🔧 Fixes

- **sdesign-ai CLI**：修复 `bin` 指向 `.ts` 文件导致 `ERR_UNKNOWN_FILE_EXTENSION` 错误，新增编译后的 `.js` 入口
- **sdesign-ai CLI**：修复 `AI_DIR` / `getVersion()` 路径计算错误，`__dirname` 适配 npm 发布后目录结构
- **sdesign-ai CLI**：修正 `init` 命令中 `llms.txt` 引用为 `README.md`

## 1.10.0

### ⚠️ API Changes

- **SProTable**：API 重构，12 个散落 prop 收拢为 `request` / `searchProps` / `tableProps` 三个分组对象，各透传对应组件全部属性
- **SDependency**：移除字段联动组件及 `type: 'dependency'` 类型，`depNames` / `render` 属性同步移除
- **STitle**：移除 `goBack` / `onBackClick` 属性及 react-router 回退按钮逻辑
- **样式系统**：9 个组件从 CSS-in-JS（antd-style）迁移为纯 CSS，移除 `useComStyle` hook
- **依赖清理**：移除 `antd-style`、`react-router`、`react-router-dom` 三个依赖

### ✨ Features

- **SProTable**：新增 `ref.getForm()` / `ref.clearData()` 方法
- **SProTable**：`searchProps.onFinish` / `searchProps.onReset` / `searchProps.form` 传了用外部，不传走内置
- **SProTable**：`tableProps` 透传 STable 全部属性，`pagination` 做 deep-merge
- **SProTable**：默认 `bordered`、`showSizeChanger: true`、`pageSizeOptions: [10,15,20,50,100]`
- **useProTable**：新增 `mutate` 方法，`ProService` 返回类型放宽为 `Promise<any>`

### 🔧 Fixes & Optimizations

- **STable**：4 个 if/if 字符串 render 派发 → `STRING_RENDER_MAP` 查表；移除 3 个无效 `useCallback`；序号列不再因翻页重建；移除 lodash `isString`
- **STitle**：`hasBottomMargin` 逻辑从 15 行优化为 4 行 useMemo
- **useProTable**：分页默认去掉 `showQuickJumper`

### 📦 Migration Guide

```tsx
// SProTable — 旧
<SSearchTable requestFn={fn} headTitle="管理" formProps={{ items, columns: 3 }} tableProps={{ columns, rowKey: 'id' }} />

// SProTable — 新
<SProTable request={{ service: fn }} title="管理" searchProps={{ items, columns: 3 }} tableProps={{ columns, rowKey: 'id' }} />

// SForm — 旧
{ type: 'dependency', depNames: ['field1'], render: (v) => ... }

// SForm — 新（移除）
// 改用 antd Form.Item 的 shouldUpdate 或自定义组件

// STitle — 旧
<STitle goBack onBackClick={fn}>标题</STitle>

// STitle — 新
<STitle>标题</STitle>
```
