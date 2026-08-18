/**
 * title: 预置色板
 * description: preset 选择精选配色（纯色/渐变），优先级低于 palette、高于默认 10 色；搭配不同 variant 使用
 */
import React from 'react';

import { STag } from '@dalydb/sdesign';

const options = [
  { label: '前端', value: 'fe' },
  { label: '后端', value: 'be' },
  { label: '设计', value: 'design' },
  { label: '产品', value: 'pm' },
  { label: '测试', value: 'qa' },
];

const presets = [
  { key: 'material', variant: 'solid', desc: '通用十色' },
  { key: 'chakra', variant: 'solid', desc: 'Chakra 风格' },
  { key: 'tech-blue', variant: 'solid', desc: '科技蓝' },
  { key: 'morandi', variant: 'tinted', desc: '莫兰迪高级灰' },
  { key: 'forest', variant: 'tinted', desc: '森林绿' },
  { key: 'ocean', variant: 'tinted', desc: '海洋蓝' },
  { key: 'macaron', variant: 'solid', desc: '马卡龙甜系' },
  { key: 'aurora', variant: 'gradient', desc: '极光渐变' },
  { key: 'sunset', variant: 'gradient', desc: '落日暖渐变' },
  { key: 'soft-gradient', variant: 'gradient', desc: '温柔渐变' },
] as const;

export default () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    {presets.map(({ key, variant, desc }) => (
      <div key={key}>
        <h4>
          {key} · {desc}
        </h4>
        <STag
          preset={key}
          variant={variant}
          options={options}
          value={options.map((o) => o.value)}
        />
      </div>
    ))}
  </div>
);
