import type { ReactNode, Ref } from 'react';
import React, { forwardRef, memo, useContext, useMemo } from 'react';

import { ConfigContext } from '../config-provider/contexts';
import SLucideIcon from '../lucide-icon';
import {
  DEFAULT_TAG_PALETTE,
  TAG_PRESETS,
  TAG_SIZE_MAP,
  applyVariant,
  pickToken,
  stableHash,
  toPaletteToken,
} from './constant';
import type {
  STagDict,
  STagDictReflect,
  STagOption,
  STagPaletteToken,
  STagProps,
} from './types';

import './index.css';

/** 字典 → 有序选项 */
function dictToOptions(
  dict: STagDict | undefined,
  reflect?: STagDictReflect,
): STagOption[] {
  if (!dict) return [];

  const nameKey = reflect?.name ?? 'name';
  const labelKey = reflect?.label ?? 'label';

  if (Array.isArray(dict)) {
    return dict
      .map((item) => {
        const record = item as Record<string, any>;
        return {
          value: String(record[nameKey] ?? ''),
          label: record[labelKey] as ReactNode,
        };
      })
      .filter((option) => option.value !== '');
  }

  return Object.keys(dict)
    .filter((key) => dict[key] !== undefined && dict[key] !== null)
    .map((key) => ({ value: key, label: dict[key] as ReactNode }));
}

/** 去重（先到先得） */
function dedupe(list: STagOption[]): STagOption[] {
  const seen = new Set<string>();
  return list.filter((option) => {
    if (seen.has(option.value)) return false;
    seen.add(option.value);
    return true;
  });
}

/**
 * 解析最终有序选项：options > dict > dictKey
 * 字典确定 ⇒ 选项顺序确定 ⇒ 整组配色确定
 */
function resolveOptions(
  options: STagOption[] | undefined,
  dict: STagDict | undefined,
  dictKey: string | string[] | undefined,
  globalDict: Record<string, any> | undefined,
  reflect?: STagDictReflect,
): STagOption[] {
  if (options && options.length > 0) return dedupe(options);

  if (dict) return dedupe(dictToOptions(dict, reflect));

  if (dictKey) {
    const keys = Array.isArray(dictKey) ? dictKey : [dictKey];
    const merged = keys.flatMap((key) =>
      dictToOptions(globalDict?.[key], reflect),
    );
    return dedupe(merged);
  }

  return [];
}

const STag = memo(
  forwardRef<HTMLSpanElement, STagProps>((props, ref) => {
    const {
      value,
      separator,
      options,
      dictKey,
      dict,
      dictReflect,
      colorMap,
      palette,
      preset,
      variant = 'bright',
      getColor,
      showDot = false,
      shape = 'pill',
      size = 'middle',
      gap = 8,
      closable,
      closeIcon,
      onClose,
      emptyText,
      className,
      style,
    } = props;

    const { globalDict } = useContext(ConfigContext);

    // 字典确定 ⇒ 选项顺序确定 ⇒ 整组配色确定
    const orderedOptions = useMemo(
      () => resolveOptions(options, dict, dictKey, globalDict, dictReflect),
      [options, dict, dictKey, globalDict, dictReflect],
    );

    const optionMap = useMemo(() => {
      const map = new Map<string, STagOption>();
      orderedOptions.forEach((option) => {
        if (!map.has(option.value)) map.set(option.value, option);
      });
      return map;
    }, [orderedOptions]);

    // 值 → 稳定序号：基于完整字典顺序，不随渲染子集变化
    const indexMap = useMemo(() => {
      const map = new Map<string, number>();
      orderedOptions.forEach((option, index) => {
        if (!map.has(option.value)) map.set(option.value, index);
      });
      return map;
    }, [orderedOptions]);

    // 稳定取色的色板长度：palette（四元）> preset（预置色板）> 默认 10 色
    const paletteLength =
      palette && palette.length > 0
        ? palette.length
        : preset
        ? TAG_PRESETS[preset]?.length ?? DEFAULT_TAG_PALETTE.length
        : DEFAULT_TAG_PALETTE.length;

    const values = useMemo(() => {
      if (value === undefined || value === null) return [];
      if (Array.isArray(value)) return value.map((v) => String(v));
      const str = String(value);
      if (str === '') return [];
      if (separator) {
        return str
          .split(separator)
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return [str];
    }, [value, separator]);

    if (values.length === 0) return <>{emptyText}</>;

    const sizeToken = TAG_SIZE_MAP[size] ?? TAG_SIZE_MAP.middle;
    const borderRadius = shape === 'pill' ? 999 : shape === 'round' ? 6 : 2;

    const resolveTheme = (
      v: string,
      index: number,
      option?: STagOption,
    ): STagPaletteToken => {
      const explicit = getColor?.(v, index, option);
      if (explicit) return toPaletteToken(explicit, variant);
      const mapped = colorMap?.[v];
      if (mapped) return toPaletteToken(mapped, variant);
      if (option?.color) return toPaletteToken(option.color, variant);

      // palette（四元 token）为终极覆盖，不再套 variant
      if (palette && palette.length > 0) return pickToken(palette, index);

      // preset 预置色板（纯色/渐变串），需套 variant
      const presetColors = preset ? TAG_PRESETS[preset] : undefined;
      if (presetColors && presetColors.length > 0) {
        const color = presetColors[index % presetColors.length];
        return applyVariant(color, variant);
      }

      return pickToken(DEFAULT_TAG_PALETTE, index);
    };

    const renderTag = (
      v: string,
      index: number,
      tagRef?: Ref<HTMLSpanElement>,
    ) => {
      const option = optionMap.get(v);
      const orderIndex = indexMap.get(v) ?? stableHash(v) % paletteLength;
      const token = resolveTheme(v, orderIndex, option);
      const label = option ? option.label : v;

      return (
        <span
          key={index}
          ref={tagRef}
          className={`sdesign-tag sdesign-tag-${variant} ${
            className ?? ''
          }`.trim()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            boxSizing: 'border-box',
            width: 'fit-content',
            height: sizeToken.height,
            padding: `0 ${sizeToken.paddingX}px`,
            fontSize: sizeToken.fontSize,
            whiteSpace: 'nowrap',
            background: token.bg,
            color: token.text,
            border: `1px solid ${token.border}`,
            borderRadius,
            ...style,
          }}
        >
          {showDot ? (
            <span
              className="sdesign-tag-dot"
              style={{
                display: 'inline-block',
                width: sizeToken.dotSize,
                height: sizeToken.dotSize,
                borderRadius: '50%',
                background: token.dot,
                marginRight: sizeToken.dotGap,
                flexShrink: 0,
              }}
            />
          ) : null}
          <span style={{ lineHeight: 1 }}>{label}</span>
          {closable ? (
            <div
              role="button"
              tabIndex={0}
              aria-label="关闭"
              className="sdesign-tag-close"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: sizeToken.fontSize + 6,
                height: sizeToken.fontSize + 6,
                padding: 0,
                marginLeft: sizeToken.dotGap,
                border: 'none',
                background: 'transparent',
                borderRadius: '50%',
                color: 'inherit',
                cursor: 'pointer',
              }}
              onClick={(e) => {
                e.stopPropagation();
                onClose?.(v, e);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onClose?.(v);
                }
              }}
            >
              {closeIcon ?? <SLucideIcon name="X" size={sizeToken.fontSize} />}
            </div>
          ) : null}
        </span>
      );
    };

    if (values.length === 1) return renderTag(values[0], 0, ref);

    return (
      <span
        ref={ref}
        className={`sdesign-tag-list ${className ?? ''}`.trim()}
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          width: 'fit-content',
          gap,
        }}
      >
        {values.map((v, i) => renderTag(v, i))}
      </span>
    );
  }),
);

STag.displayName = 'STag';

export default STag;
