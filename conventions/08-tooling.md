# 08 · 工具链与门槛

## 1. 命令速查

| 命令                  | 作用                                                           |
| --------------------- | -------------------------------------------------------------- |
| `npm run dev`         | dumi 本地文档站                                                |
| `npm run lint`        | eslint + stylelint                                             |
| `npm run test`        | vitest 单次跑全部                                              |
| `npm run test:watch`  | vitest watch                                                   |
| `npm run build`       | father 构建（产出 dist/）                                      |
| `npm run ai:generate` | 生成 AI 文档（ai/README.md + ai/components/\*.md + dist 注入） |
| `npm run format`      | prettier 全量格式化                                            |

## 2. 提交前自动检查（已配置）

- **husky + lint-staged**：`git commit` 时自动对暂存文件跑
  `eslint --fix` / `stylelint --fix` / `prettier --write`。
- **commitlint**：提交信息必须符合 Conventional Commits
  （`feat:` / `fix:` / `docs:` / `refactor:` 等）。
- 组件改动的提交信息示例：`feat(components): 新增 STag 字典标签组件`。

## 3. 必跑门槛（⛔）

任何组件增删改，提交前至少跑：

```bash
npm run ai:generate
npm run lint
npm run test
```

涉及类型 / 导出 / 构建相关改动，追加 `npm run build` 确认 dist 正常。

## 4. 各工具配置位置

| 工具        | 配置文件                                                   |
| ----------- | ---------------------------------------------------------- |
| eslint      | `.eslintrc.js`（extends @umijs/lint + import 插件）        |
| stylelint   | `.stylelintrc`                                             |
| prettier    | `.prettierrc.js`（含 organize-imports / packagejson 插件） |
| vitest      | `vitest.config.ts`                                         |
| commitlint  | package.json `commitlint` 字段                             |
| lint-staged | `.lintstagedrc.json`                                       |

## 5. CI 建议门槛（可选，进阶）

如接入 CI，按此顺序跑，全部通过才算绿：

```yaml
- npm run lint
- npm run test
- npm run build
- npm run ai:generate && git diff --exit-code -- ai/ # 产物无漂移
```

最后一行确保「源与产物同步」——任何人改了源却没重跑 `ai:generate` 会直接失败。
