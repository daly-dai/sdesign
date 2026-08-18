/**
 * title: 可关闭
 * description: closable + onClose，点击关闭按钮回传被关闭的 value
 */
import React, { useState } from 'react';

import { STag } from '@dalydb/sdesign';

export default () => {
  const [values, setValues] = useState(['running', 'stopped', 'pending']);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h4>点击 × 移除（受控）</h4>
      <STag
        closable
        value={values}
        onClose={(v) => setValues((prev) => prev.filter((item) => item !== v))}
      />
      <h4>自定义关闭图标</h4>
      <STag closable closeIcon="✕" value="custom" />
    </div>
  );
};
