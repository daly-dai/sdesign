# 07 · 增 / 删 / 改组件标准流程

## 1. 新增组件

1. 先过决策门槛（见 00-overview.md 第 3 节），确认值得新增。
2. 复制 `templates/component/` 到 `src/components/{dir-name}/`。
3. 按序填写：
   - `types.ts`：Props + Ref + 子类型，全部 export + JSDoc
   - `index.tsx`：`forwardRef + memo` 骨架 + `displayName`
   - `demos/index.tsx` + `demos/basic.tsx`
   - `index.md`：frontmatter + API 表
   - `metadata.json`：`description`（必填）+ useWhen/dontUseWhen/prefer
   - `__tests__/index.test.tsx`：至少 1 渲染测试
4. 在 `src/components/index.ts` 注册（import + export type + export 组件）。
5. 跑完整校验：

```bash
npm run ai:generate   # 生成 AI 文档
npm run lint          # eslint + stylelint
npm run test          # vitest
npm run build         # father build（产出 dist/index.d.ts）
```

## 2. 修改组件

| 改了什么              | 必须同步                                                   |
| --------------------- | ---------------------------------------------------------- |
| Props 增删改          | types.ts 的 JSDoc + index.md API 表 + demo（如有语义变化） |
| 使用边界变化          | metadata.json 的 useWhen / dontUseWhen / prefer            |
| 默认行为 / 值语义变化 | 更新 demos/basic.tsx 示例 + 测试                           |
| 破坏性变更            | 在 AGENTS.md「已知限制」登记，评估 deprecation 过渡        |

改完跑 `npm run ai:generate && npm run lint && npm run test`。

## 3. 删除组件

1. **先评估破坏性**：已发布的组件不能直接删，需 deprecation 过渡
   （保留导出 + 控制台 warning + 文档标记 `@deprecated`）。
2. 确认可删后：
   - 从 `src/components/index.ts` 摘除 import / export type / export。
   - 删除组件目录（含 metadata.json）。
   - 跑 `npm run ai:generate`（脚本会自动删掉 `ai/components/` 里的过时产物）。
3. 跑 `npm run test && npm run build` 确认无残留引用。

## 4. 完成的定义（Definition of Done）

一个组件改动算「完成」必须同时满足：

- [ ] 目录结构符合 01-structure.md
- [ ] 类型符合 02-types.md（Omit/extends、JSDoc、导出完整）
- [ ] 实现符合 03-implementation.md（骨架 / 值语义 / displayName）
- [ ] demo 在 `demos/` 且 index.md 引用正确
- [ ] metadata.json 有 `description` 与使用边界
- [ ] 核心组件有测试，且 `npm run test` 全绿
- [ ] `npm run lint` 全绿
- [ ] `npm run ai:generate` 已跑，产物已更新
