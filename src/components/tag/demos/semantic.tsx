/**
 * title: 语义配方
 * description: 数据状态 / 优先级等语义标签，用 colorMap + variant 表达，无需额外 API
 */
import React from 'react';

import { STag } from '@dalydb/sdesign';

const statusOptions = [
  { label: '成功', value: 'success' },
  { label: '警告', value: 'warning' },
  { label: '失败', value: 'error' },
  { label: '信息', value: 'info' },
];
const statusMap = {
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
};

const priorityOptions = [
  { label: 'P0 紧急', value: 'P0' },
  { label: 'P1 高', value: 'P1' },
  { label: 'P2 中', value: 'P2' },
  { label: 'P3 低', value: 'P3' },
  { label: 'P4 最低', value: 'P4' },
];
const priorityMap = {
  P0: '#EF4444',
  P1: '#F97316',
  P2: '#EAB308',
  P3: '#22C55E',
  P4: '#6B7280',
};

export default () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div>
      <h4>数据状态（variant=tinted）</h4>
      <STag
        variant="tinted"
        options={statusOptions}
        colorMap={statusMap}
        value={statusOptions.map((o) => o.value)}
      />
    </div>
    <div>
      <h4>优先级（variant=solid，P0~P4）</h4>
      <STag
        variant="solid"
        options={priorityOptions}
        colorMap={priorityMap}
        value={priorityOptions.map((o) => o.value)}
      />
    </div>
  </div>
);
