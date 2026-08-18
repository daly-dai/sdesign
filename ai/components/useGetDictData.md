# useGetDictData

## 签名

```ts
useGetDictData({ dictKey, dict }: UseGetDictType)
```

## 类型定义

**UseGetDictType** — useGetDictData 入参

- dictKey: string | undefined — 字典 key，从 SConfigProvider 全局字典读取
- dict?: Record<string, string> — 直接传入的字典，优先级高于 dictKey
