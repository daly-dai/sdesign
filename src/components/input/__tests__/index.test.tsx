import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import SInput from '../index';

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

describe('SInput', () => {
  it('onChange 返回 string 而非 event', () => {
    const onChange = vi.fn();
    render(<SInput onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'abc' },
    });
    expect(onChange).toHaveBeenCalledWith('abc');
  });

  it('trim 时去除首尾空格', () => {
    const onChange = vi.fn();
    render(<SInput trim onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '  abc  ' },
    });
    expect(onChange).toHaveBeenCalledWith('abc');
  });
});
