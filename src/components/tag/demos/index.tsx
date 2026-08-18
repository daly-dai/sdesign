/**
 * title: 总览
 * description: STag 能力一览：基础渲染、渲染模式、字典渲染、语义标签
 */
import React from 'react';

import { SConfigProvider, STag } from '@dalydb/sdesign';

const globalDict = { userStatus: { '1': '启用', '2': '禁用', '3': '待审核' } };

const options = [
  { label: '待处理', value: 'pending' },
  { label: '进行中', value: 'doing' },
  { label: '已完成', value: 'done' },
];

export default () => (
  <SConfigProvider globalDict={globalDict}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h4>基础：value 支持 string / string[]，无字典按值稳定取色</h4>
        <STag value={['pending', 'doing', 'done']} />
      </div>
      <div>
        <h4>渲染模式：variant 切换 bright / solid / tinted / gradient</h4>
        <STag
          variant="solid"
          options={options}
          value={options.map((o) => o.value)}
        />
        <STag
          variant="gradient"
          preset="aurora"
          options={options}
          value={options.map((o) => o.value)}
          style={{ marginLeft: 8 }}
        />
      </div>
      <div>
        <h4>字典：dictKey 从 SConfigProvider 读取</h4>
        <STag dictKey="userStatus" value={['1', '2', '3']} />
      </div>
    </div>
  </SConfigProvider>
);
