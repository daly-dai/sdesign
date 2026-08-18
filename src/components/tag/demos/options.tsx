/**
 * title: 自定义 options
 * description: 支持 label / value / color，color 可指定该选项主题色
 */
import React from 'react';

import { STag } from '@dalydb/sdesign';

export default () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h4>label / value 自定义选项</h4>
      <STag
        options={[
          { label: '进行中', value: 'doing' },
          { label: '已完成', value: 'done' },
          { label: '已归档', value: 'archive' },
        ]}
        value={['doing', 'done', 'archive']}
      />
      <h4>选项自带颜色</h4>
      <STag
        options={[
          { label: '高危', value: 'high', color: '#DC2626' },
          { label: '中危', value: 'mid', color: '#F59E0B' },
          { label: '低危', value: 'low', color: '#16A34A' },
        ]}
        value={['high', 'mid', 'low']}
      />
      <h4>colorMap 值级覆盖</h4>
      <STag
        options={[
          { label: 'A', value: 'a' },
          { label: 'B', value: 'b' },
        ]}
        colorMap={{ a: '#7C3AED', b: '#0EA5E9' }}
        value={['a', 'b']}
      />
    </div>
  );
};
