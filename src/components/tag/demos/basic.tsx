/**
 * title: 基础用法
 * description: value 支持 string 与 string[]，无字典时按值稳定哈希取色
 */
import React from 'react';

import { STag } from '@dalydb/sdesign';

export default () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div>
      <h4>单个值（默认 middle）</h4>
      <STag value="running" />
    </div>
    <div>
      <h4>多个值（数组）</h4>
      <STag value={['running', 'stopped', 'pending']} />
    </div>
    <div>
      <h4>逗号分隔字符串</h4>
      <STag value="a,b,c" separator="," />
    </div>
    <div>
      <h4>三档尺寸（small / middle / large）</h4>
      <STag value="running" size="small" />
      <STag value="running" size="middle" style={{ margin: '0 8px' }} />
      <STag value="running" size="large" />
    </div>
    <div>
      <h4>前置圆点 / 方角</h4>
      <STag value="running" showDot />
      <STag value="stopped" shape="square" style={{ marginLeft: 8 }} />
    </div>
  </div>
);
