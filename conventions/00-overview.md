# 00 · 架构总览与命名

> 本目录 `conventions/` 是 @dalydb/sdesign 组件库开发的**唯一权威规约**。
> `AGENTS.md` 只是索引入口，正文全部在本目录。任何 AI 工具、agent、IDE 插件都以此为准，
> 与 `.qoder/`、`.claude/` 等工具私有配置无关（那些是过渡产物，不维护、不作约定）。

## 1. 组件定位

所有组件基于 antd 5.x 二次封装，统一模式：

```
antd 组件 → S 前缀包裹 → 增强能力
```

可枚举的「增强能力」（新增组件必须命中**至少一条**，否则直接用 antd 原生，不要封装）：

| 能力            | 说明                                                  | 代表组件                           |
| --------------- | ----------------------------------------------------- | ---------------------------------- |
| `dictKey`       | 经 SConfigProvider 全局字典自动映射 值 → 文案         | STable / SDetail / STag            |
| `onChange` 简化 | onChange 直接返回业务值（string / value），而非 event | SInput / SSelect / SDatePicker     |
| 配置化声明      | 用数组 / 配置对象声明，而非命令式书写                 | SForm / SDetail / SButton.Group    |
| 预设 actionType | 预设操作按钮文字 / 图标 / 样式                        | SButton                            |
| 容器工厂        | `createXxx` + ref 命令式打开/关闭                     | SModalContainer / SDrawerContainer |

## 2. 命名规范（⛔ 铁律）

| 对象          | 规则                        | 示例                            |
| ------------- | --------------------------- | ------------------------------- |
| 组件目录      | kebab-case                  | `date-picker-range/`            |
| 组件名        | `S` + PascalCase            | `SDatePickerRange`              |
| 主 Props 接口 | `{ComponentName}Props`      | `SButtonProps`                  |
| 子组件挂载    | `{ComponentName}.{SubName}` | `SButton.Group`、`SForm.Search` |
| Hook          | `use` + PascalCase          | `useSearchTable`                |
| 字面量常量    | `tuple()` 生成              | `SButtonActionTypes`            |

> 目录名 → 组件名的转换是**机械规则**（`dirToComponentName`）：`search-table` → `SSearchTable`。
> 违反命名会导致 AI 文档生成脚本无法识别组件，务必遵守。

## 3. 新增组件决策门槛

在动手前先回答：**这个组件满足上面哪条「增强能力」？**

- 仅换肤 / 仅改默认值 → 不新增，用 SConfigProvider 或样式覆盖。
- 组合多个 S 组件 → 优先做成复合组件或 hook，而不是再包一层。
- 已有组件能覆盖 → 扩展已有组件，不新增。
- 一条增强能力都不命中 → 让业务方直接用 antd 原生组件。

## 4. 目录总览

```
src/
├── components/           # 组件（每个目录一个组件，结构见 01-structure.md）
├── hooks/                # hooks（index.ts 集中导出）
├── utils/                # 纯函数工具
└── __tests__/setup.ts    # vitest 全局 setup
```

## 5. 源 vs 产物（重要）

| 源（手写，唯一事实来源）                                        | 产物（生成，禁止手写）            |
| --------------------------------------------------------------- | --------------------------------- |
| `types.ts` 的导出类型 + JSDoc                                   | `ai/components/*.md`              |
| `metadata.json`（description / useWhen / dontUseWhen / prefer） | `ai/README.md`                    |
| `demos/basic.tsx`                                               | `dist/index.d.ts` 顶部 JSDoc 注入 |

改源之后跑 `npm run ai:generate` 重新生成产物。**永远不要手改 `ai/` 下的产物文件**，详见 06-docs.md。

## 6. 规约文件索引

| 文件                 | 内容                                              |
| -------------------- | ------------------------------------------------- |
| 00-overview.md       | 本文件：架构、命名、决策门槛                      |
| 01-structure.md      | 组件目录结构与文件职责                            |
| 02-types.md          | 类型规约（Omit/extends、泛型、JSDoc）             |
| 03-implementation.md | 实现规约（forwardRef/memo、受控、静态挂载、样式） |
| 04-demos.md          | demo 目录与写法                                   |
| 05-tests.md          | 测试规约                                          |
| 06-docs.md           | dumi 文档 / metadata / AI 产物                    |
| 07-workflow.md       | 增 / 删 / 改组件标准流程                          |
| 08-tooling.md        | lint / test / build / ai:generate 命令与门槛      |
