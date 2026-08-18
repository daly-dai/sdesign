import { render, screen } from '@testing-library/react';
import React from 'react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import SButton from '../index';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: () => ({
      matches: false,
      media: '',
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

afterAll(() => {
  (window.matchMedia as any) = undefined;
});

describe('SButton', () => {
  it('actionType="save" 预设按钮文字', () => {
    render(<SButton actionType="save" />);
    expect(screen.getByRole('button', { name: '保存' })).toBeInTheDocument();
  });

  it('自定义 children 覆盖预设文字', () => {
    render(<SButton actionType="save">自定义</SButton>);
    expect(screen.getByRole('button', { name: '自定义' })).toBeInTheDocument();
  });
});
