/**
 * title: 默认配色
 * description: 默认 10 色调色板参考（variant=default bright 下的亮底效果与色值明细）
 */
import React from 'react';

import { STag } from '@dalydb/sdesign';

// 与组件内 DEFAULT_TAG_PALETTE 一一对应
const PALETTE = [
  {
    name: '靛蓝',
    text: '#4338CA',
    bg: '#EEF2FF',
    border: '#C7D2FE',
    dot: '#6366F1',
  },
  {
    name: '天蓝',
    text: '#0369A1',
    bg: '#F0F9FF',
    border: '#BAE6FD',
    dot: '#0EA5E9',
  },
  {
    name: '青',
    text: '#0F766E',
    bg: '#F0FDFA',
    border: '#99F6E4',
    dot: '#14B8A6',
  },
  {
    name: '绿',
    text: '#047857',
    bg: '#ECFDF5',
    border: '#A7F3D0',
    dot: '#10B981',
  },
  {
    name: '黄绿',
    text: '#4D7C0F',
    bg: '#F7FEE7',
    border: '#D9F99D',
    dot: '#84CC16',
  },
  {
    name: '琥珀',
    text: '#B45309',
    bg: '#FFFBEB',
    border: '#FDE68A',
    dot: '#F59E0B',
  },
  {
    name: '橙',
    text: '#C2410C',
    bg: '#FFF7ED',
    border: '#FED7AA',
    dot: '#F97316',
  },
  {
    name: '玫红',
    text: '#BE123C',
    bg: '#FFF1F2',
    border: '#FECDD3',
    dot: '#F43F5E',
  },
  {
    name: '紫',
    text: '#6D28D9',
    bg: '#F5F3FF',
    border: '#DDD6FE',
    dot: '#8B5CF6',
  },
  {
    name: '品红',
    text: '#A21CAF',
    bg: '#FDF4FF',
    border: '#F5D0FE',
    dot: '#D946EF',
  },
];

export default () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h4>实际渲染（10 色）</h4>
      <STag
        options={PALETTE.map((c) => ({ label: c.name, value: c.name }))}
        value={PALETTE.map((c) => c.name)}
      />

      <h4>带圆点（10 色）</h4>
      <STag
        showDot
        options={PALETTE.map((c) => ({ label: c.name, value: c.name }))}
        value={PALETTE.map((c) => c.name)}
      />

      <h4>色值明细</h4>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
          gap: 12,
        }}
      >
        {PALETTE.map((c) => (
          <div
            key={c.name}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              padding: 12,
              border: `1px solid ${c.border}`,
              borderRadius: 8,
              background: c.bg,
              color: c.text,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: c.dot,
                }}
              />
              <b>{c.name}</b>
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: 12 }}>
              text {c.text} · bg {c.bg}
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: 12 }}>
              border {c.border} · dot {c.dot}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
