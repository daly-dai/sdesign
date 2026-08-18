/**
 * title: 渲染模式
 * description: variant 决定颜色如何映射为背景/边框/文字；四种模式配合同一组色板对照
 */
import React from 'react';

import { STag } from '@dalydb/sdesign';

const options = [
  { label: '待处理', value: 'pending' },
  { label: '进行中', value: 'doing' },
  { label: '已完成', value: 'done' },
  { label: '已归档', value: 'archive' },
  { label: '已取消', value: 'cancel' },
];

const variants = [
  { key: 'bright', desc: '亮底 + 同色文字（默认）' },
  { key: 'solid', desc: '实心底色 + 自动黑白文字' },
  { key: 'tinted', desc: '浅底 + 同色文字' },
  { key: 'gradient', desc: '渐变底色' },
] as const;

export default () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    {variants.map(({ key, desc }) => (
      <div key={key}>
        <h4>
          {key} · {desc}
        </h4>
        <STag
          variant={key}
          preset="material"
          options={options}
          value={options.map((o) => o.value)}
        />
      </div>
    ))}
  </div>
);
