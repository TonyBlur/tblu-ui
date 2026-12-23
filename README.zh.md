<div align="center">

<img src="src/studio/mark.svg" width="72" height="72" alt="tblu-ui" />

# tblu-ui

**一套光学设计系统，同时服务 React 与原生 DOM**

液态玻璃 · 磨砂玻璃 · 实色表面 · 深浅双色主题 · 零 Web Awesome 依赖

[English](README.md) · [在线演示站](https://tonyblur.github.io/tblu-ui/) · [组件包指南](docs/PACKAGE.md) · [DOM API](docs/API.md) · [设计规范](DESIGN_SYSTEM.md)

</div>

![tblu-ui 演示站概览（深色液态玻璃）](docs/images/studio-dark.png)

## 核心特性

- **三种统一材质（`liquid` / `frosted` / `solid`）**：React 与 DOM 共用一致的左上主高光与柔和右下回光、实时背景折射，以及 `prefers-reduced-transparency` / `forced-colors` 自动无障碍降级。
- **React 与零依赖原生 DOM 双入口**：既可直接引入带完整类型声明的 React 组件（`@tblu/ui`），也可通过 `@tblu/ui/dom` 无侵入增强原生表单与浮层（原生 ARIA 锚定弹层、提示气泡、开关、取色器、标签页与树选择，完全移除 `@awesome.me/webawesome` 并提供完整 TypeScript 声明）。
- **完备的现代基础原语**：液态玻璃按钮、输入框、选择器、菜单、对话框、气泡与悬浮提示、日期/时间滚轮、多尺寸滑杆（含紧凑 `size="xs"`）、全站统一轨道呼吸动效的加载与进度体系（`Progress`、`CircularProgress`、`Spinner`、`Skeleton`、`GlassButton loading`）、分组偏好行（`SectionTitle`、`ListGroup`、`ListRow`）、上下文悬浮栏（`FloatingToolbar`）、`Alert`、`EmptyState`、`Avatar`、`FormField` 与 `Kbd`。
- **独立几何形状与本地字体**：18 组独立可配圆角家族（`--tblu-radius-*`），本地随包分发 `Cal Sans`、`Geist`、`Geist Mono` 字体及中文字体回退链，统一使用 Lucide 图标体系。
- **112 类组件交互式双语演示站**：按 12 个功能页面组织，支持中英文切换、实时材质与形状调优，并提供 FullCalendar、ECharts、Tiptap、CodeMirror 可选专业引擎适配器。

![tblu-ui 演示站材质调节面板（浅色模式）](docs/images/studio-light.png)

<details>
<summary>更多界面截图 — 数据表格与上下文悬浮工具栏</summary>

![tblu-ui 数据表格与多选悬浮工具栏（深色模式）](docs/images/studio-collections-dark.png)

</details>

## 快速开始

### React 接入（`@tblu/ui`）

```tsx
import '@tblu/ui/styles.css'
import { GlassButton, GlassCard, ListGroup, ListRow, SectionTitle } from '@tblu/ui'

export function SettingsPanel() {
  return (
    <GlassCard className="p-5">
      <SectionTitle as="h2">工作区</SectionTitle>
      <ListGroup>
        <ListRow
          title="液态玻璃"
          description="卡片、控件与弹层共用统一的光学边缘高光与动效。"
          trailing={<GlassButton size="sm">预览</GlassButton>}
        />
      </ListGroup>
    </GlassCard>
  )
}
```

### 原生 DOM 接入（`@tblu/ui/dom`）

```ts
import '@tblu/ui/dom/styles.css'
import { mountUI, showToast } from '@tblu/ui/dom'

const ui = await mountUI(document, {
  theme: 'system',
  material: 'liquid', // 'liquid' | 'frosted' | 'solid'
  locale: 'zh-CN',
})

showToast({ message: '工作区已就绪' })
// 卸载时调用 ui.destroy()
```

## 包导出入口

| 入口路径 | 用途 |
| --- | --- |
| `@tblu/ui` | React 组件库与 TypeScript 类型声明 |
| `@tblu/ui/styles.css` | React 组件样式与本地字体资源 |
| `@tblu/ui/dom` | 原生 DOM 适配器、菜单/弹窗/通知、侧栏、浮动表头及完整 TypeScript 声明 |
| `@tblu/ui/dom/styles.css` | 分层 DOM 样式与设计 Token（`@layer app, tblu.tokens, tblu.base, tblu.material, tblu.components`） |
| `@tblu/ui/dom/view-switch` | 供 DOM 工具栏挂载的共享网格/列表视图切换器 |
| `@tblu/ui/dom/patterns/*` | 表单、导航、集合、工作流与内容控制器 |
| `@tblu/ui/dom/engines` 与 `engines.css` | FullCalendar、ECharts、Tiptap、CodeMirror 可选引擎适配器 |

## 本地预览与开发

需要 Node.js `>= 22.15.0`。组件库与双语演示站共用 `src/` 源码。

```sh
npm ci
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| `npm run check` | TypeScript 类型检查与设计系统契约校验 |
| `npm run build:library` | 构建 `@tblu/ui` React/DOM 库产物、样式与 `.d.ts` 声明 |
| `npm test` | 运行全部 148 项交互、生命周期、几何与包契约测试 |
| `npm run build` | 本地构建演示站到 `dist/` |

## 相关文档

[组件包指南](docs/PACKAGE.md) · [DOM API](docs/API.md) · [设计规范](DESIGN_SYSTEM.md) · [组件覆盖矩阵](docs/COVERAGE.md) · [验证记录](docs/VERIFICATION.md) · [更新日志](CHANGELOG.md) · [MIT 许可](LICENSE) · [第三方许可说明](THIRD_PARTY_NOTICES.md)
