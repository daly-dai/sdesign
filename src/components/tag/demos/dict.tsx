/**
 * title: 字典渲染
 * description: dictKey 从 SConfigProvider 读取字典；支持多字典合并、显式 dict 优先级更高；字典确定后整组配色固定
 */
import React from 'react';

import { SConfigProvider, STag } from '@dalydb/sdesign';

const globalDict = {
  userStatus: { '1': '启用', '2': '禁用', '3': '待审核', '4': '已锁定' },
  orderStatus: { '10': '待支付', '20': '已支付', '30': '已发货' },
  refundStatus: { '40': '退款中', '50': '已退款' },
};

export default () => (
  <SConfigProvider globalDict={globalDict}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h4>单值 / 多值（dictKey）</h4>
        <STag dictKey="userStatus" value="1" />
        <STag
          dictKey="userStatus"
          value={['1', '2', '3', '4']}
          style={{ marginLeft: 8 }}
        />
      </div>
      <div>
        <h4>多字典合并（dictKey 数组，前者优先）</h4>
        <STag
          dictKey={['orderStatus', 'refundStatus']}
          value={['10', '20', '40']}
        />
      </div>
      <div>
        <h4>显式 dict 优先级高于 dictKey</h4>
        <STag
          dictKey="userStatus"
          dict={{ '1': '启用', '2': '禁用' }}
          value={['1', '2']}
        />
      </div>
    </div>
  </SConfigProvider>
);
