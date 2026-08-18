import type {
  STagColor,
  STagPaletteToken,
  STagPreset,
  STagSize,
  STagVariant,
} from './types';

/** 默认明亮调色板（10 色），刻意避开 antd 默认 Tag 配色 */
export const DEFAULT_TAG_PALETTE: STagPaletteToken[] = [
  { text: '#4338CA', bg: '#EEF2FF', border: '#C7D2FE', dot: '#6366F1' }, // 靛蓝
  { text: '#0369A1', bg: '#F0F9FF', border: '#BAE6FD', dot: '#0EA5E9' }, // 天蓝
  { text: '#0F766E', bg: '#F0FDFA', border: '#99F6E4', dot: '#14B8A6' }, // 青
  { text: '#047857', bg: '#ECFDF5', border: '#A7F3D0', dot: '#10B981' }, // 绿
  { text: '#4D7C0F', bg: '#F7FEE7', border: '#D9F99D', dot: '#84CC16' }, // 黄绿
  { text: '#B45309', bg: '#FFFBEB', border: '#FDE68A', dot: '#F59E0B' }, // 琥珀
  { text: '#C2410C', bg: '#FFF7ED', border: '#FED7AA', dot: '#F97316' }, // 橙
  { text: '#BE123C', bg: '#FFF1F2', border: '#FECDD3', dot: '#F43F5E' }, // 玫红
  { text: '#6D28D9', bg: '#F5F3FF', border: '#DDD6FE', dot: '#8B5CF6' }, // 紫
  { text: '#A21CAF', bg: '#FDF4FF', border: '#F5D0FE', dot: '#D946EF' }, // 品红
];

/** 尺寸 token：字号 / 高度 / 左右内边距 / 圆点尺寸 / 圆点间距 */
export interface STagSizeToken {
  fontSize: number;
  height: number;
  paddingX: number;
  dotSize: number;
  dotGap: number;
}

export const TAG_SIZE_MAP: Record<STagSize, STagSizeToken> = {
  small: { fontSize: 12, height: 22, paddingX: 8, dotSize: 6, dotGap: 4 },
  middle: { fontSize: 14, height: 30, paddingX: 12, dotSize: 8, dotGap: 6 },
  large: { fontSize: 16, height: 38, paddingX: 16, dotSize: 10, dotGap: 8 },
};

const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

/** 归一化 hex（3/6/8 位）为 6 位，非法返回 null */
function normalizeHex(color: string): string | null {
  const match = color.trim().match(HEX_RE);
  if (!match) return null;
  let hex = match[1];
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return hex.slice(0, 6);
}

/** 将显式覆盖色（hex 或主题四元组）转为主题四元组 */
export function colorToToken(color: STagColor): STagPaletteToken {
  if (typeof color !== 'string') return color;

  const hex = normalizeHex(color);
  if (!hex) {
    // 非 hex（如颜色名）：纯色文字 + 透明底 + 同色边框圆点
    return { text: color, bg: 'transparent', border: color, dot: color };
  }

  const base = `#${hex}`;
  return {
    text: base,
    bg: `${base}1A`, // ~10% 透明度
    border: `${base}40`, // ~25% 透明度
    dot: base,
  };
}

/** FNV-1a 32 位稳定哈希：同一字符串任意环境结果一致 */
export function stableHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** 按序号从调色板取主题（空调色板回退默认色板） */
export function pickToken(
  palette: STagPaletteToken[] | undefined,
  index: number,
): STagPaletteToken {
  const list = palette && palette.length > 0 ? palette : DEFAULT_TAG_PALETTE;
  const normalized = ((index % list.length) + list.length) % list.length;
  return list[normalized];
}

/** 预置色板（精选自历史 tagRender 色板，去重归一），纯色或渐变串 */
export const TAG_PRESETS: Record<STagPreset, string[]> = {
  // 通用十色（吸收 chakra / mantine 近重复项）
  material: [
    '#1976D2',
    '#2E7D32',
    '#ED6C02',
    '#D32F2F',
    '#7B1FA2',
    '#0288D1',
    '#388E3C',
    '#F57C00',
    '#C2185B',
    '#512DA8',
  ],
  // 科技蓝 - 数据平台标配
  'tech-blue': [
    '#0EA5E9',
    '#0284C7',
    '#0369A1',
    '#075985',
    '#0C4A6E',
    '#194D66',
    '#1E40AF',
    '#1D4ED8',
  ],
  // 莫兰迪 - 高级灰
  morandi: [
    '#8B9DC3',
    '#C3B1E1',
    '#D4A5A5',
    '#A8D8B9',
    '#F5DEB3',
    '#B5B9C4',
    '#C1B7B3',
    '#9CB4C4',
  ],
  // 森林 - 自然绿色系
  forest: [
    '#2D5016',
    '#4A7C23',
    '#6B8E23',
    '#8FBC8F',
    '#228B22',
    '#32CD32',
    '#90EE90',
    '#556B2F',
  ],
  // 海洋 - 蓝色深浅
  ocean: [
    '#001F3F',
    '#0074D9',
    '#7FDBFF',
    '#39CCCC',
    '#3D9970',
    '#001B4A',
    '#004E89',
    '#2E86AB',
  ],
  // 马卡龙 - 甜软（吸收 mint / peach / grape / dopamine 近重复项）
  macaron: [
    '#FFB7B2',
    '#B5EAD7',
    '#E2F0CB',
    '#FFDAC1',
    '#C7CEEA',
    '#F8B500',
    '#97C1A9',
    '#FF9AA2',
  ],
  // 极光 - 渐变（吸收 cyberpunk / gradient-business 近重复项）
  aurora: [
    'linear-gradient(135deg, #00F260 0%, #0575E6 100%)',
    'linear-gradient(135deg, #7F00FF 0%, #E100FF 100%)',
    'linear-gradient(135deg, #00D2FF 0%, #3A7BD5 100%)',
    'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    'linear-gradient(135deg, #FC466B 0%, #3F5EFB 100%)',
    'linear-gradient(135deg, #F80759 0%, #BC4E9C 100%)',
  ],
  // 落日 - 暖渐变
  sunset: [
    'linear-gradient(135deg, #FF512F 0%, #DD2476 100%)',
    'linear-gradient(135deg, #FA709A 0%, #FEE140 100%)',
    'linear-gradient(135deg, #F2994A 0%, #F2C94C 100%)',
    'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)',
    'linear-gradient(135deg, #FF9966 0%, #FF5E62 100%)',
    'linear-gradient(135deg, #FDC830 0%, #F37335 100%)',
  ],
  // Chakra UI 风格（第二个通用色板）
  chakra: [
    '#3182CE',
    '#38A169',
    '#D69E2E',
    '#E53E3E',
    '#805AD5',
    '#319795',
    '#DD6B20',
    '#00B5D8',
    '#718096',
    '#4A5568',
  ],
  // 温柔渐变 - 用户友好
  'soft-gradient': [
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
    'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
    'linear-gradient(135deg, #fddb92 0%, #d1fdff 100%)',
    'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
  ],
};

/** 判断是否为 CSS 渐变串 */
function isGradientColor(color: string): boolean {
  return color.includes('gradient');
}

/** 按背景亮度选择可读文字色：浅底返回深色，深底/渐变返回白色 */
export function readableTextColor(bg: string): string {
  const hex = normalizeHex(bg);
  if (!hex) return '#fff';

  const n = parseInt(hex, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.72 ? '#333' : '#fff';
}

/**
 * 按渲染模式把纯色/渐变串映射为四元主题 token。
 * 渐变无法染色：bright/tinted 下按 solid 兜底。
 */
export function applyVariant(
  color: string,
  variant: STagVariant = 'bright',
): STagPaletteToken {
  const hex = normalizeHex(color);

  switch (variant) {
    case 'solid': {
      const text = isGradientColor(color) ? '#fff' : readableTextColor(color);
      return { text, bg: color, border: 'transparent', dot: text };
    }
    case 'tinted': {
      if (!hex) return applyVariant(color, 'solid');
      const base = `#${hex}`;
      return { text: base, bg: `${base}14`, border: `${base}2E`, dot: base };
    }
    case 'gradient': {
      if (isGradientColor(color)) {
        return { text: '#fff', bg: color, border: 'transparent', dot: '#fff' };
      }
      if (!hex) return applyVariant(color, 'solid');
      const base = `#${hex}`;
      const text = readableTextColor(base);
      return {
        text,
        bg: `linear-gradient(135deg, ${base} 0%, ${base}99 100%)`,
        border: 'transparent',
        dot: text,
      };
    }
    case 'bright':
    default: {
      if (isGradientColor(color)) return applyVariant(color, 'solid');
      return colorToToken(color);
    }
  }
}

/** 把显式覆盖色（纯色或主题四元组）按渲染模式转为四元 token */
export function toPaletteToken(
  color: STagColor,
  variant: STagVariant,
): STagPaletteToken {
  return typeof color === 'string' ? applyVariant(color, variant) : color;
}
