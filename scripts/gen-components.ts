import * as fs from 'fs';
import * as path from 'path';

import { extractAllTypeDefs } from './gen-parser';
import type { ComponentBoundary, SubComponent, TypeDef } from './gen-types';

/** 从组件目录读取 metadata.json，解析为使用边界 */
export function extractMetadata(
  componentDir: string,
): ComponentBoundary | undefined {
  const metaPath = path.join(componentDir, 'metadata.json');
  if (!fs.existsSync(metaPath)) return undefined;

  try {
    const raw = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    return {
      description: raw.description,
      antdTypeMap: raw.antdTypeMap,
      useWhen: raw.useWhen || [],
      dontUseWhen: raw.dontUseWhen || [],
      prefer: raw.prefer || {},
    };
  } catch {
    console.log(`  ⚠ metadata.json 解析失败: ${metaPath}`);
    return undefined;
  }
}

/** 从组件 types.ts 提取所有类型定义，并识别主 Props 接口 */
export function extractComponentTypes(
  typesFile: string,
  componentName: string,
): { typeDefs: TypeDef[]; mainPropsName: string; extendsFrom?: string } {
  const empty = {
    typeDefs: [] as TypeDef[],
    mainPropsName: '',
    extendsFrom: undefined as string | undefined,
  };
  if (!fs.existsSync(typesFile)) return empty;

  const content = fs.readFileSync(typesFile, 'utf-8');
  const typeDefs = extractAllTypeDefs(content);

  // 找主 Props 接口：优先精确匹配 ComponentNameProps，其次 S*Props
  const propsNames = typeDefs
    .filter((d) => d.name.endsWith('Props'))
    .map((d) => d.name);
  const mainPropsName =
    propsNames.find((n) => n === `${componentName}Props`) ||
    propsNames.find((n) => n.startsWith('S') && n.endsWith('Props')) ||
    propsNames[0] ||
    '';

  const mainDef = typeDefs.find((d) => d.name === mainPropsName);

  return {
    typeDefs,
    mainPropsName,
    extendsFrom: mainDef?.extendsFrom,
  };
}

/** 从组件 index.tsx 提取静态挂载的子组件与静态方法 */
export function extractStructure(indexFile: string): {
  subComponents: SubComponent[];
  staticMethods: string[];
} {
  const subs: SubComponent[] = [];
  const methods: string[] = [];
  if (!fs.existsSync(indexFile))
    return { subComponents: subs, staticMethods: methods };

  const content = fs.readFileSync(indexFile, 'utf-8');
  // 只匹配「行首顶层静态挂载」如 SForm.Search = Search，
  // 避免误匹配实现内部缩进的局部赋值（如 newCol.render = baseRender，其 Col 会命中大写开头）
  const regex = /^(\w+)\.(\w+)\s*=\s*(\w+)/gm;
  let m: RegExpExecArray | null;

  while ((m = regex.exec(content)) !== null) {
    const subName = m[2];
    const importName = m[3];
    if (
      subName.startsWith('use') ||
      subName === 'ErrorList' ||
      subName === 'List'
    ) {
      methods.push(subName);
    } else {
      const fromAntd = content
        .split('\n')
        .some(
          (l) =>
            l.includes(importName) &&
            (l.includes("from 'antd'") || l.includes('from "antd"')),
        );
      subs.push({
        name: subName,
        source: fromAntd ? 'antd' : 'internal',
        importName,
      });
    }
  }
  // 过滤掉内部变量（如 closingRef.current）和 React 内部属性
  const filteredSubs = subs.filter(
    (s) => !s.name.startsWith('current') && s.name !== 'displayName',
  );
  const filteredMethods = methods.filter(
    (m) => !m.startsWith('current') && m !== 'displayName',
  );
  return { subComponents: filteredSubs, staticMethods: filteredMethods };
}

/** 目录名 → 组件名（search-table → SSearchTable） */
export function dirToComponentName(dirName: string): string {
  return (
    'S' +
    dirName
      .split('-')
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join('')
  );
}
