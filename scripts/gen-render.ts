import * as fs from 'fs';
import * as path from 'path';

import {
  generateCompositionSection,
  resolveCompositionRefs,
} from './gen-composition';
import { COMPONENTS_DIR, ROOT, filesToFormat } from './gen-config';
import { parseExtendsClause } from './gen-parser';
import type {
  KnownTypeEntry,
  LibraryMeta,
  PropInfo,
  TypeDef,
} from './gen-types';

/** 将 prop 列表格式化为 Markdown 列表 */
export function formatProps(props: PropInfo[], indent = '  '): string {
  if (props.length === 0) return '';
  return props
    .map((p) => {
      const comment = p.description ? ` — ${p.description}` : '';
      return `${indent}- ${p.name}${p.required ? '' : '?'}: ${
        p.type
      }${comment}`;
    })
    .join('\n');
}

/** 将单个 TypeDef 格式化为 Markdown 片段（含继承信息） */
export function formatTypeDef(
  def: TypeDef,
  localTypeDefs?: TypeDef[],
  antdTypeMap?: Record<string, string>,
): string {
  const lines: string[] = [];
  let ext = def.extendsFrom ? ` extends ${def.extendsFrom}` : '';

  // 对有 extends 声明的类型，尝试解析 antd 来源并附加信息
  if (def.extendsFrom && localTypeDefs) {
    const info = parseExtendsClause(
      def.extendsFrom,
      localTypeDefs,
      antdTypeMap,
    );
    if (info.antdBase) {
      const omitStr =
        info.omittedProps.length > 0
          ? `，覆盖: ${info.omittedProps.join(', ')}`
          : '';
      ext += ` (继承自 ${info.antdBase}${omitStr})`;
    }
  }

  if (def.props.length > 0) {
    lines.push(
      `**${def.name}**${ext}${def.description ? ` — ${def.description}` : ''}`,
    );
    lines.push(formatProps(def.props));
  } else if (def.rawType) {
    // 将多行类型定义压缩为单行，移除内部注释，避免 JSDoc 解析错误
    const singleLineType = def.rawType
      .split('\n')
      .map((l) => l.trim())
      .filter(
        (l) =>
          !l.startsWith('/**') && !l.startsWith('*') && !l.startsWith('//'),
      )
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    lines.push(
      `**${def.name}**${
        def.description ? ` — ${def.description}` : ''
      }: \`${singleLineType}\``,
    );
  }
  return lines.join('\n');
}

/** 将生成的 README 内容注入 dist/index.d.ts 顶部 JSDoc */
export function injectIntoDistDts(llmsContent: string): void {
  const DIST_DIR = path.join(ROOT, 'dist');
  const dtsPath = path.join(DIST_DIR, 'index.d.ts');

  if (!fs.existsSync(dtsPath)) {
    console.log('  ⚠ dist/index.d.ts 不存在，跳过注入（请先运行 build）');
    return;
  }

  const original = fs.readFileSync(dtsPath, 'utf-8');

  // 移除旧的 JSDoc 注释块
  // 匹配从 /** @module 开始，到第一个后面跟着非注释行的 */ 结束
  // 这样可以正确处理多行注释块，避免匹配到代码中的 */
  const cleaned = original.replace(
    /\/\*\*\s*\n\s*\*\s*@module\s+@dalydb\/sdesign[\s\S]*?\*\/\n(?!\s*\*\s)/,
    '',
  );

  const jsdocLines = llmsContent
    .split('\n')
    .map((line) => ` * ${line}`)
    .join('\n');
  const jsdocBlock = `/**\n * @module @dalydb/sdesign\n *\n${jsdocLines}\n */\n`;

  const newContent = jsdocBlock + cleaned;

  // 只有内容真正变化时才写入，避免不必要的文件修改
  if (original === newContent) {
    console.log(`  ✓ dist/index.d.ts 内容无变化，跳过写入`);
    return;
  }

  fs.writeFileSync(dtsPath, newContent, 'utf-8');
  console.log(`  ✓ dist/index.d.ts 已注入 README.md 内容`);
}

/** 生成 ai/README.md（索引层，含边界，不含完整类型） */
export function generateLlmsTxt(meta: LibraryMeta, outputDir: string): void {
  const L: string[] = [];

  L.push(`# ${meta.name} v${meta.version}`);
  L.push('');
  L.push('基于 Ant Design 5.x 的企业级 React 组件库。所有组件以 S 前缀命名。');
  L.push('');

  // ── 渐进式读取指南
  L.push('## 渐进式读取指南');
  L.push('');
  L.push('本文件是组件索引，包含每个组件的用途和使用边界。');
  L.push('每个组件的完整类型定义和使用示例在独立文件中：');
  L.push(
    '- 需要某个组件的详细 API 时，读取 `ai/components/{ComponentName}.md`',
  );
  L.push('- 不要一次性读取所有组件文件，按当前场景按需读取');
  L.push('- 使用边界中的"不适用"描述了该组件不应使用的场景，请严格遵守');
  L.push('');

  // ── 导入示例
  L.push('## 导入');
  L.push('```ts');
  L.push(
    "import { SForm, STable, SSearchTable, SButton, SDetail } from '@dalydb/sdesign';",
  );
  L.push(
    "import type { SFormItems, SColumnsType, SDetailItem } from '@dalydb/sdesign';",
  );
  L.push("import { useSearchTable } from '@dalydb/sdesign/hooks';");
  L.push('```');
  L.push('');

  // ── 组件速查表（含边界）
  L.push('## 组件速查表');
  L.push('');
  for (const c of meta.components) {
    const subs =
      c.subComponents.length > 0
        ? ` [${c.subComponents.map((s) => `.${s.name}`).join(', ')}]`
        : '';
    const methods =
      c.staticMethods.length > 0
        ? ` [${c.staticMethods.map((m) => `.${m}`).join(', ')}]`
        : '';
    L.push(`### ${c.name}${subs}${methods} — ${c.description}`);
    L.push(`> 详细 API: ai/components/${c.name}.md`);
    L.push('');

    if (c.boundary) {
      if (c.boundary.useWhen.length > 0) {
        L.push(`- **适用场景**: ${c.boundary.useWhen.join('; ')}`);
      }
      if (c.boundary.dontUseWhen.length > 0) {
        L.push(`- **不适用**: ${c.boundary.dontUseWhen.join('; ')}`);
      }
      const preferEntries = Object.entries(c.boundary.prefer);
      if (preferEntries.length > 0) {
        const preferStr = preferEntries
          .map(([comp, reason]) => `${comp} → ${reason}`)
          .join('; ');
        L.push(`- **优先使用**: ${preferStr}`);
      }
    } else {
      L.push(`- **适用场景**: ${c.description}`);
    }
    L.push('');
  }

  // ── Hook 速查
  L.push('## Hook 列表');
  L.push('');
  for (const h of meta.hooks) {
    const desc =
      h.description !== `${h.name} hook` ? ` — ${h.description}` : '';
    L.push(`- **${h.name}**${desc} (详细 API: ai/components/${h.name}.md)`);
  }
  L.push('');

  // ── 注意事项
  L.push('## 注意事项');
  L.push('1. 优先使用 S 前缀组件而非 antd 原生组件');
  L.push('2. SForm 通过 items 数组配置，不需要手动写 Form.Item');
  L.push('3. SSearchTable = SForm.Search + STable 一体化，列表页首选');
  L.push('4. SConfigProvider 提供全局字典，STable/SDetail 自动读取');
  L.push('5. SButton 用 actionType 选择预设类型，无需设置 children');
  L.push(
    '6. 使用组件前，先在本索引中确认场景是否匹配，再读取对应 ai/components/ 下的详细文档',
  );

  const content = L.join('\n');
  const outputPath = path.join(outputDir, 'README.md');

  // 只有内容变化时才写入，避免不必要的文件修改
  const existingContent = fs.existsSync(outputPath)
    ? fs.readFileSync(outputPath, 'utf-8')
    : '';
  if (existingContent === content) {
    console.log(`  ✓ README.md 内容无变化，跳过写入`);
  } else {
    fs.writeFileSync(outputPath, content, 'utf-8');
    filesToFormat.push(outputPath);
    console.log(`  ✓ README.md 已写入`);
  }

  const bytes = Buffer.byteLength(content);
  console.log(
    `  ✓ README.md 索引 (${(bytes / 1024).toFixed(1)}KB, ~${Math.round(
      bytes / 3,
    )} tokens)`,
  );

  injectIntoDistDts(content);
}

/** 生成 ai/components/{Name}.md（每个组件独立详细文档） */
export function generateComponentDocs(
  meta: LibraryMeta,
  outputDir: string,
  knownTypes: Map<string, KnownTypeEntry>,
): void {
  const componentsDir = path.join(outputDir, 'components');

  // 确保目录存在
  if (!fs.existsSync(componentsDir)) {
    fs.mkdirSync(componentsDir, { recursive: true });
  }

  // 获取现有文件列表，用于后续检测删除
  const existingFiles = new Set(fs.readdirSync(componentsDir));

  let count = 0;
  let writeCount = 0;

  for (const c of meta.components) {
    if (c.typeDefs.length === 0) continue;

    const L: string[] = [];
    L.push(`# ${c.name} — ${c.description}`);
    L.push('');

    // 子组件和静态方法
    if (c.subComponents.length > 0 || c.staticMethods.length > 0) {
      L.push('## 子组件与静态方法');
      for (const sub of c.subComponents) {
        L.push(`- ${c.name}.${sub.name}`);
      }
      for (const method of c.staticMethods) {
        L.push(`- ${c.name}.${method}`);
      }
      L.push('');
    }

    // 使用边界
    if (c.boundary) {
      L.push('## 使用边界');
      if (c.boundary.useWhen.length > 0) {
        L.push('**适用场景:**');
        for (const s of c.boundary.useWhen) {
          L.push(`- ${s}`);
        }
      }
      if (c.boundary.dontUseWhen.length > 0) {
        L.push('**不适用:**');
        for (const s of c.boundary.dontUseWhen) {
          L.push(`- ${s}`);
        }
      }
      const preferEntries = Object.entries(c.boundary.prefer);
      if (preferEntries.length > 0) {
        L.push('**优先使用:**');
        for (const [comp, reason] of preferEntries) {
          L.push(`- ${comp} → ${reason}`);
        }
      }
      L.push('');
    }

    // 继承关系（仅当主 Props 有 extends 声明时显示）
    const mainDef = c.typeDefs.find((d) => d.name === c.mainPropsName);
    if (mainDef?.extendsFrom) {
      const info = parseExtendsClause(
        mainDef.extendsFrom,
        c.typeDefs,
        c.boundary?.antdTypeMap,
      );
      if (info.antdBase) {
        L.push('## 继承关系');
        L.push('');
        if (info.omittedProps.length > 0) {
          L.push(
            `继承自 **${
              info.antdBase
            }** 的全部属性，以下属性已被覆盖：${info.omittedProps.join(', ')}`,
          );
        } else {
          L.push(`继承自 **${info.antdBase}** 的全部属性。`);
        }
        L.push('');
        L.push(`其他 ${info.antdBase} 属性均可直接使用。`);
        L.push('');
      }
    }

    // 完整类型定义
    L.push('## 类型定义');
    L.push('');

    // 主 Props 优先
    const otherDefs = c.typeDefs.filter((d) => d.name !== c.mainPropsName);

    if (mainDef) {
      const formatted = formatTypeDef(
        mainDef,
        c.typeDefs,
        c.boundary?.antdTypeMap,
      );
      if (formatted) {
        L.push(formatted);
        L.push('');
      }
    }

    for (const def of otherDefs) {
      const formatted = formatTypeDef(def, c.typeDefs, c.boundary?.antdTypeMap);
      if (formatted) {
        L.push(formatted);
        L.push('');
      }
    }

    // 组合组件说明：自动检测并内联子组件类型摘要
    const compositionRefs = resolveCompositionRefs(c, knownTypes);
    const compositionSection = generateCompositionSection(
      compositionRefs,
      knownTypes,
    );
    L.push(...compositionSection);

    // 使用示例：从 demos/basic.tsx 读取代码嵌入
    const demoPath = path.join(COMPONENTS_DIR, c.dirName, 'demos', 'basic.tsx');
    if (fs.existsSync(demoPath)) {
      const demoCode = fs.readFileSync(demoPath, 'utf-8');
      L.push('## 使用示例');
      L.push('');
      L.push('```tsx');
      L.push(demoCode.trimEnd());
      L.push('```');
      L.push('');
    }

    const content = L.join('\n');
    const fileName = `${c.name}.md`;
    const filePath = path.join(componentsDir, fileName);
    existingFiles.delete(fileName);

    // 只有内容变化时才写入
    const existingContent = fs.existsSync(filePath)
      ? fs.readFileSync(filePath, 'utf-8')
      : '';
    if (existingContent !== content) {
      fs.writeFileSync(filePath, content, 'utf-8');
      filesToFormat.push(filePath);
      writeCount++;
    }
    count++;
  }

  // Hook 文档也写入 components 目录
  for (const h of meta.hooks) {
    if (h.typeDefs.length === 0 && h.signature === h.name) continue;

    const L: string[] = [];
    const desc =
      h.description !== `${h.name} hook` ? ` — ${h.description}` : '';
    L.push(`# ${h.name}${desc}`);
    L.push('');

    if (h.signature && h.signature !== h.name) {
      L.push('## 签名');
      L.push('```ts');
      L.push(h.signature);
      L.push('```');
      L.push('');
    }

    if (h.typeDefs.length > 0) {
      L.push('## 类型定义');
      L.push('');
      for (const def of h.typeDefs) {
        const formatted = formatTypeDef(def, h.typeDefs);
        if (formatted) {
          L.push(formatted);
          L.push('');
        }
      }
    }

    const content = L.join('\n');
    const fileName = `${h.name}.md`;
    const filePath = path.join(componentsDir, fileName);
    existingFiles.delete(fileName);

    // 只有内容变化时才写入
    const existingContent = fs.existsSync(filePath)
      ? fs.readFileSync(filePath, 'utf-8')
      : '';
    if (existingContent !== content) {
      fs.writeFileSync(filePath, content, 'utf-8');
      filesToFormat.push(filePath);
      writeCount++;
    }
    count++;
  }

  // 删除不再需要的文件
  for (const fileName of existingFiles) {
    fs.unlinkSync(path.join(componentsDir, fileName));
    console.log(`  🗑 删除过时文件: ${fileName}`);
  }

  console.log(`  ✓ ai/components/ (${count} 个文档, ${writeCount} 个写入)`);
}
