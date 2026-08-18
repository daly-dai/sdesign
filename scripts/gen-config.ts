import { execSync } from 'child_process';
import * as path from 'path';

export const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
export const COMPONENTS_DIR = path.join(SRC, 'components');
export const HOOKS_DIR = path.join(SRC, 'hooks');
export const OUTPUT_DIR = path.join(ROOT, 'ai');

/** 需要格式化的文件列表（由 render 模块填充） */
export const filesToFormat: string[] = [];

/** 使用 prettier 格式化指定文件 */
export function formatFiles(): void {
  if (filesToFormat.length === 0) return;

  try {
    const cmd = `npx prettier --write ${filesToFormat.join(' ')}`;
    execSync(cmd, { cwd: ROOT, stdio: 'pipe' });
    console.log(`  ✓ 已格式化 ${filesToFormat.length} 个文件`);
  } catch {
    // prettier 格式化失败不影响主流程
    console.log(`  ⚠ 格式化失败，跳过`);
  }
}
