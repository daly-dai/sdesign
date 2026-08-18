import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { TAG_PRESETS, applyVariant, readableTextColor } from '../constant';
import STag from '../index';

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

describe('STag — 渲染', () => {
  it('单值渲染为标签文本', () => {
    render(<STag value="running" />);
    expect(screen.getByText('running')).toBeInTheDocument();
  });

  it('值不在 options 时回退渲染原始值', () => {
    render(
      <STag options={[{ label: '进行中', value: 'doing' }]} value="unknown" />,
    );
    expect(screen.getByText('unknown')).toBeInTheDocument();
  });

  it('variant 修饰类挂到标签上', () => {
    render(<STag variant="solid" value="a" />);
    const tag = screen.getByText('a').parentElement as HTMLElement;
    expect(tag.className).toContain('sdesign-tag-solid');
  });

  it('preset 下不同值取到不同颜色', () => {
    render(<STag preset="material" variant="solid" value={['a', 'b']} />);
    const first = screen.getByText('a').parentElement as HTMLElement;
    const second = screen.getByText('b').parentElement as HTMLElement;
    expect(first.style.background).not.toBe(second.style.background);
  });

  it('closable 点击关闭回传被关闭的 value', () => {
    const onClose = vi.fn();
    render(<STag closable value={['a', 'b']} onClose={onClose} />);
    fireEvent.click(screen.getAllByRole('button')[0]);
    expect(onClose).toHaveBeenCalledWith('a', expect.anything());
  });
});

describe('STag — 配色工具', () => {
  it('applyVariant solid 返回实心白字 token', () => {
    expect(applyVariant('#EF4444', 'solid')).toEqual({
      text: '#fff',
      bg: '#EF4444',
      border: 'transparent',
      dot: '#fff',
    });
  });

  it('applyVariant tinted 返回浅底同色 token', () => {
    expect(applyVariant('#EF4444', 'tinted')).toEqual({
      text: '#EF4444',
      bg: '#EF444414',
      border: '#EF44442E',
      dot: '#EF4444',
    });
  });

  it('readableTextColor 浅底返回深色，深底返回白色', () => {
    expect(readableTextColor('#FFFFFF')).toBe('#333');
    expect(readableTextColor('#000000')).toBe('#fff');
  });

  it('TAG_PRESETS.material 包含 10 个颜色', () => {
    expect(TAG_PRESETS.material).toHaveLength(10);
  });
});
