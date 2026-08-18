import * as fs from 'fs';
import * as path from 'path';

import { extractAllTypeDefs } from './gen-parser';
import type { HookMeta, TypeDef } from './gen-types';

/**
 * 从 hook 文件中提取函数签名（参数 + 返回值）
 * 支持 `const useFoo = (...) =>` 和 `function useFoo(...)` 两种风格
 */
export function extractHookSignature(
  content: string,
  hookName: string,
): string {
  // 匹配 const hookName = (...): ReturnType =>
  const arrowMatch = content.match(
    new RegExp(
      `const\\s+${hookName}\\s*=\\s*\\(([^)]*)\\)\\s*(?::\\s*([^=>{]+))?\\s*=>`,
    ),
  );
  if (arrowMatch) {
    const params = arrowMatch[1].replace(/\s+/g, ' ').trim();
    const ret = arrowMatch[2]?.trim();
    return ret ? `${hookName}(${params}): ${ret}` : `${hookName}(${params})`;
  }

  // 匹配 function hookName(...): ReturnType
  const fnMatch = content.match(
    new RegExp(
      `function\\s+${hookName}\\s*\\(([^)]*)\\)\\s*(?::\\s*([^{]+))?\\s*\\{`,
    ),
  );
  if (fnMatch) {
    const params = fnMatch[1].replace(/\s+/g, ' ').trim();
    const ret = fnMatch[2]?.trim();
    return ret ? `${hookName}(${params}): ${ret}` : `${hookName}(${params})`;
  }

  return hookName;
}

/** 扫描 hooks 目录，提取所有 hook 的名称、描述、签名和类型定义 */
export function extractHooks(hooksDir: string): HookMeta[] {
  const indexPath = path.join(hooksDir, 'index.ts');
  if (!fs.existsSync(indexPath)) return [];

  const indexContent = fs.readFileSync(indexPath, 'utf-8');
  const hooks: HookMeta[] = [];

  // 匹配所有 import/export 的 hook 名称和路径
  const exportMatches = indexContent.matchAll(
    /(?:import\s+(\w+)|export\s+\{\s*(\w+)\s*(?:as\s+\w+)?\s*\})\s+from\s+['"](\.[^'"]+)['"]/g,
  );

  for (const match of exportMatches) {
    const hookName = match[1] || match[2];
    const hookPath = match[3];
    if (!hookName?.startsWith('use')) continue;

    // 解析文件路径（支持 ./useXxx、./useXxx/index.ts 等）
    let filePath = path.join(hooksDir, `${hookPath}.ts`);
    if (!fs.existsSync(filePath))
      filePath = path.join(hooksDir, `${hookPath}.tsx`);
    if (!fs.existsSync(filePath))
      filePath = path.join(hooksDir, hookPath, 'index.ts');
    if (!fs.existsSync(filePath)) continue;

    const content = fs.readFileSync(filePath, 'utf-8');

    // 顶部 JSDoc 作为描述
    const topComment = content.match(/^\/\*\*[\s\S]*?\*\//);
    let description = `${hookName} hook`;
    if (topComment) {
      const parsed = topComment[0]
        .replace(/\/\*\*|\*\//g, '')
        .split('\n')
        .map((l) =>
          l
            .replace(/^\s*\*\s?/, '')
            .replace(/@\w+[^\n]*/g, '')
            .trim(),
        )
        .filter(Boolean)
        .join(' ')
        .trim();
      if (parsed) description = parsed;
    }

    // 提取类型定义：优先从同级 types.ts，再从 hook 文件本身
    let typeDefs: TypeDef[] = [];
    const typesPath = path.join(path.dirname(filePath), 'types.ts');
    if (fs.existsSync(typesPath)) {
      typeDefs = extractAllTypeDefs(fs.readFileSync(typesPath, 'utf-8'));
    }
    // 从 hook 文件本身补充内联类型（不重复）
    const inlineTypes = extractAllTypeDefs(content);
    for (const t of inlineTypes) {
      if (!typeDefs.some((d) => d.name === t.name)) {
        typeDefs.push(t);
      }
    }

    const signature = extractHookSignature(content, hookName);

    hooks.push({ name: hookName, description, typeDefs, signature });
  }

  return hooks;
}
