# @dalydb/sdesign 组件库 AGENTS.md

> AI / agent 进入本组件库开发的唯一入口。
> 完整规约在 `conventions/` 目录（8 篇），本文件只做索引与铁律速查。

## 组件定位

所有组件基于 antd 5.x 二次封装：`antd 组件 → S 前缀包裹 → 增强能力`。
不满足任何「增强能力」的场景直接用 antd 原生，不封装成 S 组件。

## ⛔ 铁律（违反即返工）

1. **类型**：用 `Omit<XxxProps, 'onChange'>` + `extends`，禁止 `HTMLAttributes<object> &`。
2. **onChange**：改写值语义时必须 Omit 原 onChange；S 组件 onChange 返回业务值，不返回 event。
3. **泛型组件**用 function 声明（不用 FC）；非泛型统一 `forwardRef + memo` + `displayName`。
4. **demo 目录**统一 `demos/`，禁止 `demo/`。
5. **`ai/` 是生成产物，禁止手写**；改源后跑 `npm run ai:generate`。

## 规约路由（改组件前先读对应篇）

| 要做什么                    | 读                               |
| --------------------------- | -------------------------------- |
| 新增组件（结构 / 文件职责） | conventions/01-structure.md      |
| 写类型                      | conventions/02-types.md          |
| 写实现                      | conventions/03-implementation.md |
| 写 demo                     | conventions/04-demos.md          |
| 写测试                      | conventions/05-tests.md          |
| metadata / AI 文档          | conventions/06-docs.md           |
| 增删改完整流程              | conventions/07-workflow.md       |
| 命令与门槛                  | conventions/08-tooling.md        |
| 命名 / 决策门槛             | conventions/00-overview.md       |

## 新增组件 checklist（完整流程见 conventions/07-workflow.md）

| 步骤                        | 文件                                                  |
| --------------------------- | ----------------------------------------------------- |
| 1. 复制模板                 | `templates/component/` → `src/components/{dir}/`      |
| 2. types.ts                 | Props + Ref，全部 export + JSDoc                      |
| 3. index.tsx                | forwardRef + memo + displayName                       |
| 4. demos/                   | index.tsx + basic.tsx                                 |
| 5. index.md                 | dumi 文档页                                           |
| 6. metadata.json            | description + useWhen / dontUseWhen / prefer          |
| 7. **tests**/index.test.tsx | 核心组件至少 1 渲染测试                               |
| 8. src/components/index.ts  | 注册导出                                              |
| 9. 校验                     | `npm run ai:generate && npm run lint && npm run test` |

## 已知限制（历史负债，勿在新增代码中复制）

- **SForm fieldProps TS2590**：22 组件联合类型超 TS 复杂度上限，`HTMLAttributes<object>` 无法移除。修法需重构 `FormFieldMapType` 为非联合结构。
- **useSearchTable 接口碎片化**：`formConfig` / 重复导出的 `dataSource` / `pagination` / `loading` 是历史负债，不修以免破坏 SSearchTable。新增代码用 `useProTable`。
- **实现模式不统一**：部分老组件（如 SInput）裸用 `FC`，新增 / 重构一律用 `forwardRef + memo`（见 conventions/03-implementation.md）。
