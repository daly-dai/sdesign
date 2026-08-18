# SProTable — 管理后台标准列表页（搜索条件 + 数据表格 + 分页），新项目优先使用

## 使用边界

**适用场景:**

- 管理后台标准列表页（搜索条件 + 数据表格 + 分页）
- 搜索、分页、数据加载需要自动联动的场景
- 新项目优先使用 SProTable
  **不适用:**
- 纯展示表格，无搜索条件，直接用 STable
- 需要完全自定义搜索区域布局，退回 useSearchTable + SForm.Search + STable
- 表格数据不来自接口请求（如本地静态数据）
  **优先使用:**
- useSearchTable + SForm.Search + STable → 多 Tab、多表格等复杂交互场景
- SSearchTable → 历史项目兼容

## 类型定义

**SProTableProps** — SProTable Props `tsx <SProTable<User> request={{ service: userApi.getListByGet, options: { paginationFields: { current: 'pageNum' } } }} searchProps={{ items: searchItems, columns: 3 }} tableProps={{ columns, rowKey: 'id', pagination: { showQuickJumper: false } }} title="用户管理" ref={tableRef} /> `

- request: RequestConfig<TParams> — 请求配置
- title?: | React.ReactNode
  | { children?: React.ReactNode; actionNode?: React.ReactNode } — 页面标题栏 - 传字符串 / ReactNode：只显示标题 - 传对象 `{ children, actionNode }`：标题（左）+ 操作按钮（右）
- tableTitle?: {
  children?: React.ReactNode;
  actionNode?: React.ReactNode;
  } — 表格标题栏 - `children`: 标题文字（左侧） - `actionNode`: 操作按钮（右侧）
- searchProps?: SearchProps — 透传 SForm.Search 全部属性。 form / onFinish / onReset：传了用外部，不传走内置默认。
- tableProps?: STableProps<RecordType> — 透传 STable 全部属性。不传走 hook 内置，传了覆盖内置。 pagination 做 deep-merge：current/pageSize/total/onChange 也参与合并。
- style?: React.CSSProperties
- className?: string
- margin?: number | boolean | string — 组件外边距 - number: 四边统一 px 值 - boolean: true 使用默认值 16px - string: 直接作为 CSS margin 值（如 '16px 24px'）

**SProTableRef** — SProTable Ref 方法

- refresh: () => void — 刷新（重新查询，回第一页）
- reset: () => void — 重置搜索条件并刷新
- getForm: () => FormInstance<any> — 获取内部表单实例
- clearData: () => void — 清空表格数据（不触发请求）

**RequestConfig** — 请求配置，service + options 收拢到一处

- service: ProService<TParams> — 数据请求函数（必填）
- options?: Omit<UseProTableOptions, 'form'> — useProTable 请求配置

## 组合组件说明

以下是本组件 props 中引用的子组件/Hook 类型的核心属性摘要，无需额外查阅即可理解完整能力：

### searchProps → SForm (SearchProps) (extends SFormProps<Values>)

> 完整 API: ai/components/SForm.md

- defaultExpand?: `boolean` — 是否默认展开所有搜索项
- showExpand?: `boolean` — 是否显示展开/收起按钮
- onExpand?: `(expand: boolean) => void` — 展开/收起回调
- maxRows?: `number` — 收起时最大显示行数
- actionNode?: `ReactNode` — 搜索栏右侧自定义操作节点
- container?: `React.ComponentType<any>` — 自定义组件容器
- isCard?: `boolean` — 是否包裹在卡片中
- gap?: `number | [number, number]` — 行列间距，number 统一间距，[rowGap, columnGap] 分别设置
- _... 共 20 个属性，详见完整文档_

### tableProps → STable (STableProps) (extends Omit<TableProps<RecordType>, 'columns'>)

> 完整 API: ai/components/STable.md

- columns?: `SColumnsType<RecordType>` — 列定义，支持 dictKey 和字符串 render

## 使用示例

```tsx
/**
 * background: '#f6f7f9'
 * title: 基础用法 — 最简单的列表页，搜索 + 表格 + 分页，表格无标题
 */

import React from 'react';

import type { SColumnsType } from '@dalydb/sdesign';
import { SProTable } from '@dalydb/sdesign';

interface User {
  id: number;
  name: string;
  email: string;
  status: number;
  createTime: string;
}

const mockData: User[] = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: `用户${i + 1}`,
  email: `user${i + 1}@example.com`,
  status: i % 3,
  createTime: new Date(Date.now() - i * 86400000).toISOString(),
}));

const mockRequest = async (params: Record<string, unknown>) => {
  await new Promise((r) => {
    setTimeout(r, 400);
  });
  const pageNum = Number(params.pageIndex) || 1;
  const pageSize = 10;
  const start = (pageNum - 1) * pageSize;
  return {
    list: mockData.slice(start, start + pageSize),
    total: mockData.length,
  };
};

export default () => {
  const columns: SColumnsType<User> = [
    { title: '姓名', dataIndex: 'name', width: 120 },
    { title: '邮箱', dataIndex: 'email', width: 200 },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
      render: 'datetime' as const,
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <SProTable<User>
        request={{ service: mockRequest }}
        searchProps={{
          items: [{ label: '关键词', name: 'keyword', type: 'input' as const }],
        }}
        tableProps={{ columns, rowKey: 'id' }}
      />
    </div>
  );
};
```
