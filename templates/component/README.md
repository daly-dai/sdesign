# 组件模板

新增组件时：

1. 复制本目录到 `src/components/{dir-name}/`（dir-name 用 kebab-case）。
2. 全局替换占位符：`SXxx` → 实际组件名（如 `STag`），`xxx` → 目录名。
3. 按 `conventions/07-workflow.md` 完成填充与校验。

占位符清单：

| 占位符 | 含义                     | 示例   |
| ------ | ------------------------ | ------ |
| `SXxx` | 组件名（S + PascalCase） | `STag` |
| `xxx`  | 目录名（kebab-case）     | `tag`  |
