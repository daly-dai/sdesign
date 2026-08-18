#!/usr/bin/env tsx
/**
 * scripts/gen-llms-txt.ts — 一键生成精简版 README.md（入口 / 编排）
 *
 * 模块划分（按职责拆分，见同目录 gen-*.ts）：
 *   gen-config.ts      路径常量 + 格式化
 *   gen-types.ts       共享类型定义
 *   gen-parser.ts      TS 类型解析引擎（正则/配平扫描）
 *   gen-components.ts  组件提取（metadata / types / 静态挂载）
 *   gen-hooks.ts       hook 提取
 *   gen-composition.ts 组合引用解析
 *   gen-render.ts      Markdown 渲染
 *
 * 用法: npx tsx scripts/gen-llms-txt.ts
 */
import * as fs from 'fs';
import * as path from 'path';

import {
  dirToComponentName,
  extractComponentTypes,
  extractMetadata,
  extractStructure,
} from './gen-components';
import { buildKnownTypesMap } from './gen-composition';
import {
  COMPONENTS_DIR,
  HOOKS_DIR,
  OUTPUT_DIR,
  ROOT,
  formatFiles,
} from './gen-config';
import { extractHooks } from './gen-hooks';
import { generateComponentDocs, generateLlmsTxt } from './gen-render';
import type { ComponentMeta, LibraryMeta } from './gen-types';

function main(): void {
  console.log('🔍 @dalydb/sdesign AI 文档生成（渐进式）');
  const pkg = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'),
  );
  console.log(`📦 ${pkg.name} v${pkg.version}`);

  // 扫描组件目录
  const componentDirs = fs.readdirSync(COMPONENTS_DIR).filter((d) => {
    const p = path.join(COMPONENTS_DIR, d);
    return (
      fs.statSync(p).isDirectory() && fs.existsSync(path.join(p, 'index.tsx'))
    );
  });

  const components: ComponentMeta[] = componentDirs.map((dirName) => {
    const dir = path.join(COMPONENTS_DIR, dirName);
    const name = dirToComponentName(dirName);
    const { typeDefs, mainPropsName, extendsFrom } = extractComponentTypes(
      path.join(dir, 'types.ts'),
      name,
    );
    const structure = extractStructure(path.join(dir, 'index.tsx'));
    const boundary = extractMetadata(dir);

    return {
      name,
      dirName,
      description: boundary?.description || name,
      mainPropsName,
      typeDefs,
      extendsFrom,
      subComponents: structure.subComponents,
      staticMethods: structure.staticMethods,
      boundary,
    };
  });

  const totalTypes = components.reduce((s, c) => s + c.typeDefs.length, 0);
  const withBoundary = components.filter((c) => c.boundary).length;
  console.log(
    `  ${components.length} 个组件，${totalTypes} 个类型定义，${withBoundary} 个含边界定义`,
  );

  // 扫描 Hooks
  const hooks = extractHooks(HOOKS_DIR);
  const totalHookTypes = hooks.reduce((s, h) => s + h.typeDefs.length, 0);
  console.log(`  ${hooks.length} 个 hooks，${totalHookTypes} 个类型定义`);

  const meta: LibraryMeta = {
    name: pkg.name,
    version: pkg.version,
    components,
    hooks,
  };

  // 确保输出目录存在
  if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  // 清理旧文件
  for (const f of [
    'llms.txt',
    'llms-full.txt',
    'cursorrules',
    'claude.md',
    'copilot-instructions.md',
    'component-metadata.json',
  ]) {
    const p = path.join(OUTPUT_DIR, f);
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
      console.log(`  🗑 删除旧文件: ${f}`);
    }
  }

  console.log('');
  generateLlmsTxt(meta, OUTPUT_DIR);

  // 构建全局类型注册表，用于组合组件交叉引用
  const knownTypes = buildKnownTypesMap(meta);
  generateComponentDocs(meta, OUTPUT_DIR, knownTypes);

  // 格式化所有生成的文件
  formatFiles();

  console.log('\n✅ 完成!');
}

main();
