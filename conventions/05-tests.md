# 05 · 测试规约

## 1. 技术栈

- vitest + @testing-library/react + @testing-library/jest-dom
- 环境 jsdom，`globals: true`（全局 `describe` / `it` / `expect` 可用）
- 配置在 `vitest.config.ts`，setup 在 `src/__tests__/setup.ts`

## 2. 目录与命名（⛔）

- 测试放组件的 `__tests__/` 目录，命名 `{目标}.test.tsx`。
- 入口测试统一 `__tests__/index.test.tsx`。
- 工具函数测试放 `src/__tests__/utils/`。

```
{component}/__tests__/index.test.tsx
```

## 3. antd 必需 mock

antd 组件依赖 `window.matchMedia`，渲染前在 `beforeAll` 注入 mock（否则 jsdom 报错）：

```tsx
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
```

## 4. 最低门槛（⛔）

- **核心组件**（表单 / 表格 / 选择类 / 按钮 / 标签 / 详情等高频组件）：至少 1 个渲染测试。
- **有 onChange 值语义的组件**：必须测 onChange 返回的业务值类型（string / 逗号分隔等）。

```tsx
it('非受控点击后 onChange 返回逗号分隔字符串', () => {
  const onChange = vi.fn();
  render(<SCheckGroup onChange={onChange} options={options} />);
  fireEvent.click(screen.getAllByRole('checkbox')[0]);
  expect(onChange).toHaveBeenCalledWith('a');
});
```

- 纯展示 / 工具函数：覆盖核心分支即可，不追求覆盖率数字。

## 5. 运行

```bash
npm run test            # 单次跑全部
npm run test:watch      # watch 模式
```

新增组件完成标准（DoD）里包含「测试通过」，见 07-workflow.md。
