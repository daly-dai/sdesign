import * as ts from 'typescript';

import type { ExtendsInfo, PropInfo, TypeDef } from './gen-types';

/**
 * 解析 antd 类型名 → 可读组件名。
 * 优先级：组件 metadata.json 的 antdTypeMap 覆盖 > 通用规则（XxxProps → antd Xxx）。
 * 通用规则覆盖绝大多数 antd 命名；少数命名不规则的例外（如 RangePickerProps、
 * ColumnType）由各自组件在 metadata.json 的 antdTypeMap 里就近声明。
 */
export function resolveAntdBase(
  typeName: string,
  overrides?: Record<string, string>,
): string | undefined {
  if (overrides?.[typeName]) return overrides[typeName];
  const propsMatch = typeName.match(/^(\w+)Props$/);
  if (propsMatch) return `antd ${propsMatch[1]}`;
  return undefined;
}

/** 从类型字符串（type alias 的 rawType）中模糊解析 antd 基类 */
export function resolveAntdBaseFromText(
  rawType: string,
  overrides?: Record<string, string>,
): string | undefined {
  for (const [tn, antdName] of Object.entries(overrides ?? {})) {
    if (rawType.includes(tn)) return antdName;
  }
  for (const tn of rawType.match(/\b\w+Props\b/g) ?? []) {
    const resolved = resolveAntdBase(tn, overrides);
    if (resolved) return resolved;
  }
  return undefined;
}

/** 提取紧贴在某位置之前的 JSDoc 注释文本 */
export function extractLeadingJSDoc(content: string, pos: number): string {
  const before = content.slice(0, pos).trimEnd();
  const commentEndMatch = before.match(/\*\/\s*$/);
  if (!commentEndMatch) return '';
  const commentEnd =
    before.length - (before.length - before.lastIndexOf('/**'));
  const commentBlock = before.slice(commentEnd);
  return commentBlock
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
}

/**
 * 从 extendsFrom 字符串中解析 antd 基类和 Omit 属性。
 * 支持直接引用（如 ButtonProps）和间接引用（如 SelectType → ComponentProps<typeof Select>）。
 */
export function parseExtendsClause(
  extendsFrom: string,
  localTypeDefs: TypeDef[],
  antdTypeMap?: Record<string, string>,
): ExtendsInfo {
  const result: ExtendsInfo = { omittedProps: [] };

  const isLocalType = (name: string) =>
    localTypeDefs.some((d) => d.name === name);

  // 1. 尝试匹配 Omit<XxxProps<...>, 'a' | 'b'> 模式
  const omitMatch = extendsFrom.match(
    /Omit<\s*(\w+)(?:<[^>]*>)?\s*,\s*([^>]+)>/,
  );
  if (omitMatch) {
    const typeName = omitMatch[1];
    // 提取被 Omit 的属性名
    const keysStr = omitMatch[2];
    const keys = keysStr.match(/'(\w+)'/g);
    if (keys) {
      result.omittedProps = keys.map((k) => k.replace(/'/g, ''));
    }
    // 直接匹配 antd 类型（本地类型不走通用规则，避免把 SXxxProps 误判成 antd）
    if (!isLocalType(typeName)) {
      const directBase = resolveAntdBase(typeName, antdTypeMap);
      if (directBase) {
        result.antdBase = directBase;
        return result;
      }
    }
    // Omit 目标是本地类型时，追溯其 rawType 中的 antd 来源
    const localDef = localTypeDefs.find((d) => d.name === typeName);
    if (localDef?.rawType) {
      const compMatch = localDef.rawType.match(
        /ComponentProps<typeof\s+(\w+)(?:\.(\w+))?>/,
      );
      if (compMatch) {
        const compName = compMatch[2]
          ? `${compMatch[1]}.${compMatch[2]}`
          : compMatch[1];
        result.antdBase = `antd ${compName}`;
      } else {
        result.antdBase = resolveAntdBaseFromText(
          localDef.rawType,
          antdTypeMap,
        );
      }
    }
    return result;
  }

  // 2. 尝试直接匹配 XxxProps 模式（如 extends ButtonProps）
  const parts = extendsFrom.split(',').map((s) => s.trim());
  for (const part of parts) {
    const directMatch = part.match(/^(\w+Props)(?:<[^>]*>)?$/);
    if (directMatch && !isLocalType(directMatch[1])) {
      const directBase = resolveAntdBase(directMatch[1], antdTypeMap);
      if (directBase) {
        result.antdBase = directBase;
        return result;
      }
    }
  }

  // 3. 间接引用：检查 localTypeDefs 的 rawType 中是否包含 antd 类型
  for (const part of parts) {
    const localDef = localTypeDefs.find((d) => d.name === part.trim());
    if (localDef?.rawType) {
      // 匹配 ComponentProps<typeof Xxx> 模式
      const compMatch = localDef.rawType.match(
        /ComponentProps<typeof\s+(\w+)(?:\.(\w+))?>/,
      );
      if (compMatch) {
        const compName = compMatch[2]
          ? `${compMatch[1]}.${compMatch[2]}`
          : compMatch[1];
        result.antdBase = `antd ${compName}`;
        return result;
      }
      // 匹配 rawType 中的 antd 类型名
      const resolved = resolveAntdBaseFromText(localDef.rawType, antdTypeMap);
      if (resolved) {
        result.antdBase = resolved;
        return result;
      }
    }
  }

  return result;
}

// ─── 以下：基于 ts.createSourceFile 的 AST 提取 ─────────────────

/** 是否为「export」且非「export default」的声明 */
function isExportedDeclaration(node: ts.Statement): boolean {
  const modifiers = ts.canHaveModifiers(node)
    ? ts.getModifiers(node)
    : undefined;
  if (!modifiers) return false;
  return (
    modifiers.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) &&
    !modifiers.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)
  );
}

/** 从 interface 的 heritage 子句中提取 extends 原始文本 */
function getExtendsFrom(
  stmt: ts.InterfaceDeclaration,
  sf: ts.SourceFile,
): string | undefined {
  const clause = stmt.heritageClauses?.find(
    (c) => c.token === ts.SyntaxKind.ExtendsKeyword,
  );
  if (!clause) return undefined;
  return clause.types.map((t) => t.getText(sf)).join(', ');
}

/** 属性名 → 字符串（跳过 computed name） */
function propertyNameText(name: ts.PropertyName): string | undefined {
  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNumericLiteral(name)
  ) {
    return name.text;
  }
  return undefined;
}

/** 从 interface / type literal 的成员中提取属性 */
function propsFromMembers(
  members: ts.NodeArray<ts.TypeElement>,
  sf: ts.SourceFile,
  content: string,
): PropInfo[] {
  const props: PropInfo[] = [];
  for (const m of members) {
    if (!ts.isPropertySignature(m)) continue;
    const name = propertyNameText(m.name);
    if (!name) continue;
    props.push({
      name,
      type: m.type ? m.type.getText(sf) : '',
      required: !m.questionToken,
      description: extractLeadingJSDoc(content, m.getStart(sf)),
    });
  }
  return props;
}

/**
 * 从 TypeScript 源文件中提取所有 export interface 和 export type。
 * 基于 ts.createSourceFile 的 AST 遍历，天然支持嵌套泛型、多行定义、联合/交叉类型。
 */
export function extractAllTypeDefs(content: string): TypeDef[] {
  const sourceFile = ts.createSourceFile(
    'types.ts',
    content,
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.TS,
  );

  const defs: TypeDef[] = [];

  for (const stmt of sourceFile.statements) {
    if (!isExportedDeclaration(stmt)) continue;

    if (ts.isInterfaceDeclaration(stmt)) {
      defs.push({
        name: stmt.name.text,
        kind: 'interface',
        extendsFrom: getExtendsFrom(stmt, sourceFile),
        props: propsFromMembers(stmt.members, sourceFile, content),
        description: extractLeadingJSDoc(content, stmt.getStart(sourceFile)),
      });
    } else if (ts.isTypeAliasDeclaration(stmt)) {
      const name = stmt.name.text;
      const description = extractLeadingJSDoc(
        content,
        stmt.getStart(sourceFile),
      );

      if (ts.isTypeLiteralNode(stmt.type)) {
        // 对象类型 → 提取属性块
        defs.push({
          name,
          kind: 'type',
          props: propsFromMembers(stmt.type.members, sourceFile, content),
          description,
        });
      } else {
        // 非对象类型（联合 / 交叉 / 函数等）→ 原始文本
        const rawType = stmt.type.getText(sourceFile).replace(/;$/, '').trim();
        if (rawType && !rawType.startsWith('import(')) {
          defs.push({
            name,
            kind: 'type',
            props: [],
            rawType,
            description,
          });
        }
      }
    }
  }

  return defs;
}
