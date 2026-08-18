import React, { forwardRef, memo } from 'react';

import { SXxxProps, SXxxRef } from './types';

const SXxx = memo(
  forwardRef<SXxxRef, SXxxProps>((props, ref) => {
    // TODO: 实现组件逻辑
    return <div ref={ref} {...props} />;
  }),
);

SXxx.displayName = 'SXxx';

export default SXxx;
