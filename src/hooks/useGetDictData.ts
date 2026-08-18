import keys from 'lodash/keys';
import { useContext, useMemo } from 'react';

import { ConfigContext } from '../components/config-provider';

/**
 * useGetDictData 入参
 */
export interface UseGetDictType {
  /** 字典 key，从 SConfigProvider 全局字典读取 */
  dictKey: string | undefined;
  /** 直接传入的字典，优先级高于 dictKey */
  dict?: Record<string, string>;
}

/**
 * 获取字典数据：优先本地 dict，其次按 dictKey 从全局字典读取
 */
function useGetDictData({ dictKey, dict }: UseGetDictType) {
  const { globalDict } = useContext(ConfigContext);

  const dictData = useMemo(() => {
    if (keys(dict ?? {})?.length) return dict;

    if (dictKey && globalDict?.[dictKey]) return globalDict?.[dictKey];

    return {};
  }, [globalDict, dictKey, dict]);

  return {
    dictData,
  };
}

export default useGetDictData;
