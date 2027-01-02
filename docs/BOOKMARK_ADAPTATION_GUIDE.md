# `tblu-bookmark` 接入 `@tblu/ui@0.3.0-rc.1` 设计标准与适配指南

> **适用版本**：`@tblu/ui@0.3.0-rc.1`（分支 `main` / `codex/component-coverage`）
>
> **适用对象**：`D:\Documents\tblu-bookmark` 前端与服务端设置适配
>
> **文档边界**：本指南保存在 `tblu-ui/docs/` 供本地协作参考，不随 npm tarball 发布，不直接修改 `tblu-bookmark` 仓库。

---

## 一、从 `0.3.0-alpha.15` 升级到 `0.3.0-rc.1` 的关键变化

### 1. 包名与入口路径迁移（Breaking Change）

组件库已完成根路径平铺迁移，包名由 `@tblu/ui-next` 正式更名为 **`@tblu/ui`**，旧 `next/` 目录已彻底移除。请在 `tblu-bookmark` 中全局替换所有导入路径：

| 旧导入（`0.3.0-alpha.15`） | 新导入（`0.3.0-rc.1`） | 说明 |
| --- | --- | --- |
| `@tblu/ui-next` | `@tblu/ui` | React 组件库与 `.d.ts` |
| `@tblu/ui-next/styles.css` | `@tblu/ui/styles.css` | React 样式与本地字体 |
| `@tblu/ui-next/dom` | `@tblu/ui/dom` | DOM 核心入口（**新增完整 TypeScript 声明** `library/types/dom/index.d.ts`） |
| `@tblu/ui-next/dom/styles.css` | `@tblu/ui/dom/styles.css` | DOM 样式与本地字体（体积由 ~122 kB 精简至 ~71 kB） |
| `@tblu/ui-next/dom/view-switch` | `@tblu/ui/dom/view-switch` | 共享视图切换器（含 `.d.ts`） |
| `@tblu/ui-next/dom/motion` | `@tblu/ui/dom/motion` | `playMotion` / `transitionLayout` |
| `@tblu/ui-next/dom/material-math` | `@tblu/ui/dom/material-math` | 材质光学数学工具 |
| `@tblu/ui-next/dom/patterns/*` | `@tblu/ui/dom/patterns/*` | `forms` / `navigation` / `collections` / `workflow` / `content` |
| `@tblu/ui-next/dom/engines` | `@tblu/ui/dom/engines` | 可选第三方引擎适配器 |
| `@tblu/ui-next/dom/engines.css` | `@tblu/ui/dom/engines.css` | 可选引擎样式（已统一 LF 行尾） |

### 2. 彻底移除 `@awesome.me/webawesome`（重要适配检查项）

`@tblu/ui/dom` 已**零 Web Awesome 依赖**，全部由轻量原生 DOM + ARIA 原语实现（`anchor-popup.js`、原生 `role="switch"` / `role="tooltip"` / `role="tablist"` / `role="treeitem"`、Popover 取色器）。所有公开 JS API 签名 100% 保持兼容，但请排查 `tblu-bookmark` 中是否残留以下旧选择器或属性：

- **禁止保留**：`wa-popup`、`wa-tooltip`、`wa-switch`、`wa-color-picker`、`wa-select`、`wa-option`、`wa-tab*`、`wa-tree*`、`wa-drawer`、`wa-slider`、`wa-radio*`、`::part(...)`、`--wa-*`。
- **内部属性更名**：`data-tblu-next-surface` -> `data-tblu-glass-surface`、`tblu-next-popup-content` -> `tblu-popup-content`、`data-tblu-next-renderer` -> `data-tblu-glass-renderer`；框架不再保留应用私有的 `.settings-popover`。
- 如 `tblu-bookmark` 自身 `package.json` 或 CSS 中曾为了配合旧版手动引入过 `@awesome.me/webawesome`，升级后请一并移除。

### 3. 三材质体系统一：`liquid | frosted | solid`

`@tblu/ui/dom` 的 `mountUI()`、`ui.setTheme({ material })` 与 `dom/styles.css` 现已完整支持三种材质：

- **`liquid`**：液态玻璃（WebGL 光学折射 + 统一左上主高光与柔和右下回光）
- **`frosted`**：磨砂玻璃（纯 CSS `backdrop-filter: blur(...) saturate(1.3)` + 半透明表面，无折射形变）
- **`solid`**：实色（不透明高可读表面，关闭 `backdrop-filter`）

**`tblu-bookmark` 贯通清单**：
1. 服务端设置校验（如 `server/settings.mjs`）允许 `'liquid' | 'frosted' | 'solid'`，默认与已有用户的 `'liquid'` 偏好保持不变；
2. 前端偏好读取、实时预览（`ui.setTheme({ material })`）、保存、刷新恢复与备份导入/导出同步支持三种取值；
3. 无需应用层手写降级规则：框架已在 `prefers-reduced-transparency: reduce`、`forced-colors: active` 与不支持 `backdrop-filter` 的浏览器下自动将 `frosted` 降级为不透明可读表面。

---

## 二、`tblu-bookmark` 必须遵守的设计标准

### 1. 样式所有权与 CSS 级联层

`@tblu/ui/dom/styles.css` 声明固定级联顺序：

```css
@layer app, tblu.tokens, tblu.base, tblu.material, tblu.components;
```

- **应用层职责（放入 `@layer app`）**：页面布局、网格/分栏排布、路由容器、业务内容排版与区块间距。
- **组件库职责**：控件高度、内边距、材质、色彩、边框、阴影、圆角、焦点环、选中态、弹层定位与滚动条。
- **红线禁止**：
  - 禁止在 `@layer app` 之外编写未分层规则硬覆盖 `.tblu-*` 控件尺寸、背景、边框或焦点样式；
  - 禁止给已有液态玻璃表面再叠加一层 CSS `border` / `box-shadow` 假高光，避免出现双层边缘；
  - 禁止对挂载了 `GlassLayer` 的卡片或顶栏/侧栏表面添加 `overflow: clip`（会裁切 WebGL 外沿光学高光；仅对内部文字或滚动区做 `overflow: hidden / auto`）；
  - 禁止使用 `corner-shape: squircle` 覆盖玻璃表面圆角（会与 WebGL 圆形 SDF 曲率冲突产生折角白边）。

### 2. 语义色彩、字号与几何 Token

始终使用语义变量，不写死孤立色值：

- **色彩**：`--tblu-color-bg`、`--tblu-color-surface`、`--tblu-color-text`、`--tblu-color-muted`、`--tblu-color-accent`、`--tblu-color-accent-ink`、`--tblu-color-accent-soft`、`--tblu-color-border`、`--tblu-color-danger`
- **尺寸**：`--tblu-control-sm`（32px）、`--tblu-control-height`（40px）、`--tblu-control-lg`（48px）——同行文本按钮与图标按钮必须同高
- **间距**：严格使用 4px 栅格令牌 `--tblu-space-1`（4px）、`--tblu-space-2`（8px）、`--tblu-space-3`（12px）、`--tblu-space-4`（16px）、`--tblu-space-5`（20px）、`--tblu-space-6`（24px）、`--tblu-space-8`（32px）；禁止随意使用 `7px`、`9px`、`13px`、`15px`、`25px` 等零散奇数间距。
- **形状**：18 组独立 `--tblu-radius-*` 通过 `ui.setTheme({ radii })` 统一管理；关闭按钮统一标记 `data-tblu-close="true"`（独立默认圆形）
- **字体与图标**：使用随包分发的 `Cal Sans` / `Geist` / `Geist Mono` + CJK 回退链；图标统一通过 `@tblu/ui/dom` 的 `icon(name)`（Lucide 24px 体系），禁止混用第二套图标库或用 Emoji 充当操作图标。

### 3. 统一加载与进度动效标准

全站所有圆形加载器已统一为**同一套 `pathLength="100"` 1.45s 呼吸轨道旋转动效**：

- **确定进度**：实时与数值 1:1 帧级同步（不在高频更新时额外叠加长 `transition` 造成进度落后于百分比数字）；
- **不确定加载**：使用 `.tblu-spinner`（内部两个 `<circle>`：`.tblu-spinner__track` + `pathLength="100"` 的 `.tblu-spinner__arc`），禁止在业务页自造第三方旋转动画；
- **按钮提交态**：按钮进入加载态时必须设置 `aria-busy="true"`、禁用重复点击并显示清晰的进行中文案；
- **骨架屏**：内容区域载入时使用 `.tblu-skeleton`（支持 `data-variant="line | block | circle"`）；
- **减弱动态**：系统 `prefers-reduced-motion: reduce` 或 `data-tblu-motion="reduced"` 下所有旋转/扫光自动降级或静止。

### 4. 列表、表格与弹层无障碍标准

- **表格**：使用 `.tblu-table` + `.tblu-table-scroll` + `mountFloatingTableHeader()`；所有数据行（含首行）统一使用水平内缩直线分割线，悬停或选中行自动隐藏相邻分割线；粘性表头玻璃层必须确保表头文字不落入背景采样（避免文字白晕）；
- **表单控件**：保留原生 `<input>` / `<select>` / `<textarea>` 供 `FormData`、校验与 `reset` 使用，事件绑定在原生控件或 `<form>` 上；无可见标签时必须提供 `aria-label`；错误提示通过 `aria-invalid="true"` + `aria-describedby` 关联；
- **弹层与键盘**：菜单统一走 `openMenu()`，非模态浮层走 `createPopover()`，模态对话框走 `openDialog()`，通知走 `showToast()`；路由切换卸载宿主前调用 `dismissDialogs(root)` / `destroyOverlays(root)`，组件销毁时执行 `controller.destroy()`。

### 5. 布局间距（Padding / Margin / Gap）与「去 AI 低级品味」红线（参考 `gwevans/skills` `deslop-ui`）

- **容器优先用 `gap`，少用孤立 `margin`**：子元素间距统一由父级 `flex` / `grid` 的 `gap` 控制，避免在子控件上硬写 `margin-top` / `margin-right` 破坏复用性；`margin` 仅用于页级标题与正文分隔（`margin-bottom: var(--tblu-space-6)`）或居中定位（`margin: auto`）。
- **严格亲密性比例（`1 : 2 : 3+`）**：
  - 标签 → 自身控件：`4px–6px`
  - 同组工具栏/按钮行/标签行：`8px`（`--tblu-space-2`）
  - 卡片内同级字段或列表项：`12px`（`--tblu-space-3`）
  - 卡片内分组间距与网格列距：`16px`（`--tblu-space-4`）
  - 卡片/面板内边距：紧凑 `16px`、标准 `20px`、对话框与大面板 `24px`（`--tblu-space-4` ~ `--tblu-space-6`）
  - 独立页面区块间距：`24px–32px`（`--tblu-space-6` ~ `--tblu-space-8`）
- **同心圆角纪律**：嵌套容器遵循 $R_{\text{内}} = \max(0, R_{\text{外}} - \text{padding})$，外层 `24px` 卡片搭配 `16px` 内边距时内部区块使用 `12px–16px`，禁止随意混用 `15px` / `17px` / `19px`。
- **视觉克制与去 AI 装饰红线**：
  1. **不堆砌边框与嵌套重阴影**：优先用留白、对齐与字重建立层级，禁止在已有边框卡片内再叠加重阴影浮层卡片；
  2. **禁用低级装饰元素**：禁止给常规指标/空态/列表图标套一层刺眼的蓝底圆角方块，禁止使用 `Sparkles` 星星装饰图标、紫青霓虹发光背景块、彩色发光圆点光晕或无语义彩色左边框；
  3. **色彩仅承载语义**：强调色仅用于激活选中、键盘焦点、主按钮意图与实时交互反馈（如拖拽悬停），静态表面保持克制中性；
  4. **单主操作与精炼文案**：每个表单/工具栏/弹窗底部最多保留 1 个填充主按钮；删除无信息量的副标题与营销套话，按钮直述具体动作（如「保存书签」而非「提交」）；
  5. **防布局抖动（零 CLS）**：异步加载区使用 `Skeleton` / `Spinner` 预留高度，动态数字启用 `font-variant-numeric: tabular-nums`，悬停/按压通过 `scale` 而非改边框厚度实现。

---

## 三、`0.3.0-rc.1` 新增可直接复用的 DOM 样式原语

`@tblu/ui/dom/styles.css` 现已内置与 React 版视觉完全对等的高频业务原语，强烈建议 `tblu-bookmark` 直接采用，减少业务自写 CSS：

### 1. 设置与偏好分组（`SectionTitle` + `ListGroup` + `ListRow`）

适用于书签设置弹窗/设置页、账户偏好、同步选项，内置三槽位内在网格（长标题绝不挤压右侧开关或下拉控件）、内缩分割线与 `< 640px` 自动换行（`data-stack-narrow`）：

```html
<div class="tblu-section-title">
  <h3 class="tblu-section-title__label">外观与材质</h3>
  <span class="tblu-section-title__trailing">即时生效</span>
</div>
<div class="tblu-list-group" role="group" aria-label="外观与材质">
  <div class="tblu-list-row" data-stack-narrow="">
    <span class="tblu-list-row__body">
      <span class="tblu-list-row__title">界面材质</span>
      <span class="tblu-list-row__description">支持液态玻璃、磨砂玻璃与实色。</span>
    </span>
    <span class="tblu-list-row__trailing">
      <!-- 放入原生 select / switch / segmented control -->
    </span>
  </div>
  <button type="button" class="tblu-list-row" data-interactive="">
    <span class="tblu-list-row__body">
      <span class="tblu-list-row__title">导入与导出备份</span>
      <span class="tblu-list-row__description">备份书签数据与个性化设置。</span>
    </span>
    <span class="tblu-list-row__trailing">JSON</span>
  </button>
</div>
```

### 2. 书签批量多选悬浮工具栏（`FloatingToolbar`）

适用于书签列表/网格勾选 1 条以上书签时在底部浮现批量操作（移动分类、打标签、删除、清空选择），窄屏 `< 520px` 自动切换为圆角换行胶囊：

```html
<div class="tblu-floating-toolbar-slot" data-placement="sticky">
  <div class="tblu-floating-toolbar" role="toolbar" aria-label="批量操作">
    <span class="tblu-chip">已选 3 项</span>
    <button type="button" class="tblu-button" data-tblu-size="sm">移动分类</button>
    <button type="button" class="tblu-button" data-tblu-size="sm" data-tblu-variant="danger">删除</button>
    <button type="button" class="tblu-button" data-tblu-size="sm" data-tblu-variant="quiet">清空选择</button>
  </div>
</div>
```

> **设计约定**：当底部 `FloatingToolbar` 已经显示“已选 N 项”徽标时，不要在页面底部再重复渲染第二个选中计数徽标。

### 3. 行内告警（`Alert`）、空态（`EmptyState`）、字段包装（`FormField`）与快捷键键帽（`Kbd`）

- **行内告警**（`data-tone="info | success | warning | danger"`）：
  ```html
  <div class="tblu-alert" data-tone="danger" role="alert">
    <span class="tblu-alert__icon" aria-hidden="true"><!-- icon('OctagonAlert') --></span>
    <div class="tblu-alert__body">
      <strong class="tblu-alert__title">同步失败</strong>
      <div class="tblu-alert__content">无法连接远程服务，请稍后重试。</div>
    </div>
  </div>
  ```
- **空态**（支持 `data-compact=""`）：
  ```html
  <div class="tblu-empty-state" data-compact="" role="status">
    <span class="tblu-empty-state__icon" aria-hidden="true"><!-- icon('FolderSearch') --></span>
    <strong class="tblu-empty-state__title">没有匹配的书签</strong>
    <p class="tblu-empty-state__description">尝试更换关键词或清除筛选条件。</p>
  </div>
  ```
- **表单字段包装**：`.tblu-form-field` + `.tblu-form-field__header` + `.tblu-form-field__label` + `.tblu-form-field__required` / `.tblu-form-field__hint` + `.tblu-form-field__description` / `.tblu-form-field__error`。
- **快捷键键帽**：`<kbd class="tblu-kbd">Ctrl</kbd> + <kbd class="tblu-kbd">K</kbd>`（用于搜索入口提示、命令面板与快捷键说明）。
- **统一加载指示器**：
  ```html
  <span class="tblu-spinner" role="status" aria-label="加载中" style="--tblu-spinner-size:18px">
    <svg viewBox="0 0 22 22" width="18" height="18" aria-hidden="true">
      <circle class="tblu-spinner__track" cx="11" cy="11" r="9.75" stroke-width="2" />
      <circle class="tblu-spinner__arc" pathLength="100" cx="11" cy="11" r="9.75" stroke-width="2.25" />
    </svg>
  </span>
  ```

---

## 四、本地 Tarball 交付与接入步骤（Windows PowerShell）

### 第一步：在 `D:\Documents\tblu-ui` 生成锁定包

```powershell
Set-Location D:\Documents\tblu-ui
npm.cmd run check
npm.cmd run build:library
npm.cmd test
npm.cmd run build
npm.cmd pack --ignore-scripts --dry-run
npm.cmd pack --ignore-scripts
Get-FileHash -Algorithm SHA256 -LiteralPath .\tblu-ui-0.3.0-rc.1.tgz
```

> 产物文件名：`tblu-ui-0.3.0-rc.1.tgz`（已加入 `.gitignore`，打包完成后请将其复制到 `D:\Documents\tblu-bookmark\vendor\`，并移除本地根目录副本以保持仓库干净）。

### 第二步：在 `D:\Documents\tblu-bookmark` 安装与验证

```powershell
Set-Location D:\Documents\tblu-bookmark
# 1. 核对 SHA-256 与 UI 端交付值完全一致
Get-FileHash -Algorithm SHA256 -LiteralPath .\vendor\tblu-ui-0.3.0-rc.1.tgz

# 2. 卸载旧包名并安装新锁定包
npm.cmd uninstall @tblu/ui-next
npm.cmd install --save-dev --ignore-scripts --no-audit --no-fund .\vendor\tblu-ui-0.3.0-rc.1.tgz

# 3. 替换代码中 @tblu/ui-next -> @tblu/ui，并按上面清单适配三材质与移除 wa-* 残留后执行校验
npm.cmd run check:ui
npm.cmd test
npm.cmd run build
```

> 若确认旧版 `vendor/tblu-ui-next-0.3.0-alpha.15.tgz` 不再被任何文件引用，可随本次升级提交一并移除；保留可一次性回退的 Git 提交记录。

---

## 五、`tblu-bookmark` 适配完成后的验收检查清单

- [ ] **全量导入替换**：仓库内零 `@tblu/ui-next`、`@awesome.me/webawesome`、`wa-*` 与 `tblu-next` 残留；
- [ ] **洁净安装验证**：独立副本执行 `npm ci` 成功，锁文件 SHA-512 指向 `vendor/tblu-ui-0.3.0-rc.1.tgz`；
- [ ] **三材质完整闭环**：`liquid` / `frosted` / `solid` 读取、切换、保存、刷新重载、备份导入导出均正常，老用户默认 `liquid` 不丢失；
- [ ] **双主题与双端视口**：深色/浅色 × 桌面（`1440×850`）/移动端（`375×667`）均 0 控制台错误、0 页面异常、0 水平溢出；
- [ ] **核心高频交互**：
  - 侧栏拖拽调宽、收起/图标模式、窄屏抽屉 `Escape` 关闭与焦点恢复；
  - 书签网格/列表切换（`mountCollectionViewSwitch`）保留勾选状态；
  - 书签多选弹出 `FloatingToolbar`，批量操作与清空选择正常；
  - 表格粘性表头（`mountFloatingTableHeader`）随卡片滚动、无表头白晕、行分割线笔直；
  - 右键菜单 / 操作菜单 / 确认弹窗 / Toast / 表单校验与设置分组行在键盘 `Tab` / 方向键 / `Escape` 下操作顺畅。

---

## 六、开发期增量同步记录（供 `tblu-bookmark` AI 实时核对）

> 每次 `tblu-ui` 在 `main` 上有面向下游的更新时，都会实时同步追加到本节并产出新的锁定包（不覆盖已交付版本号）。自 `0.5.0` 起遵循标准 SemVer 2.0.0：正式 `1.0.0` 之前统一使用简洁的 `0.y.z`，不再使用 `-rc.xx` 后缀。

### 2027-01-02 · `0.7.0` 三材质质感精细化（Liquid 控件/内容光学分层、Frosted 缎面光感、Solid 精准触感与双端统一双环焦点，无 Breaking Change）

- **核心升级（React + DOM 双端生效，无需业务侧改动代码）**：
  1. **Liquid Glass 控件层 vs 内容层光学分离（对齐 Apple HIG）**：
     - 新增克制阅读卡片光学配置 `liquidContentOptics`（降低折射/色散/边缘光晕与镜面反射）与 `liquidContentTint = 0.78`；
     - React `GlassCard` 新增可选 `surfaceRole?: 'content' | 'chrome'`（输出 `data-glass-role`，顶栏/侧栏/抽屉标记为 `chrome` 保留灵动高光，内容卡片默认 `content` 保持静谧易读）；DOM 适配层 `createMaterial` 对普通 `.tblu-card`（`data-tblu-surface="card"` 且非 `data-tblu-optics="lens"`）自动启用内容层克制光学；
     - 将原 `GlassCard` 硬编码的 `55.9px` 内联阴影迁移至 `.tblu-glass-card-shadow` 并交由材质样式接管，彻底消除 Solid 与 Frosted 内容卡片及嵌套 `StatCard` 的多余双层阴影。
  2. **Frosted 缎面高光与 Solid 精准触感**：
     - 双端新增 `--tblu-frost-sheen` 顶部缎面光泽渐变，并将 Frosted 背景滤波饱和度统一升级为 `saturate(1.42)`（覆盖 CSS 与 DOM `mountUI` 运行时令牌）；
     - Solid 与 Frosted 交互控件补齐 `:hover` 细边提亮（`--tblu-border-strong`），Solid 按压态补齐微内凹触感（`inset 0 1px 2px rgb(0 0 0 / 0.12)`）。
  3. **双端统一双环键盘焦点（`--tblu-focus-ring`）**：
     - React（`src/styles.css`、`GlassButton`、`glass-tabs.css`）与 DOM（`src/dom/tokens.css`、`src/dom/styles.css`）统一采用 `2px` 底色隔离环 + `2px` 强调色外环（`--tblu-focus-ring`），消除硬编码 `#3291FF` 焦点样式并保留高对比度模式 `Highlight` 轮廓。
- **最新交付包信息（`0.7.0`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.7.0.tgz`（`@tblu/ui@0.7.0`，`879.4 kB`，123 files）
  - SHA-256：`064690010ED695E8864DE8C6D7F0884D30C0ED388D3ED290C67D393D8B22B1C7`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（170/170，含 `test/design-tokens.test.mjs` 光学分层与双端令牌契约断言及 `GlassSurfaceRole` `.d.ts` 校验）、`npm run build`、`npm pack --ignore-scripts`、Chromium 深浅双主题 × 液态/磨砂/实色三材质与键盘 `Tab` 焦点实机验收（0 报错）。

### 2027-01-02 · `0.6.0` 统一设计令牌底座（React + DOM 单一真理源、四级表面深度、三档精度细边、语义色阶与 WCAG AA 对比度门禁，无 Breaking Change）

- **核心升级（React + DOM 完全对齐，所有旧令牌别名 100% 向下兼容）**：
  1. **双端单一真理源（`src/tokens/foundation.mjs`）**：彻底消除 React（`src/styles.css`）与 DOM（`src/dom/tokens.css`、`src/dom/theme.mjs`）之间原有的背景色相、面板亮度与默认强调色分裂；统一默认强调色为 `#3291ff`，并使 DOM 端 `--tblu-color-accent-ink` 在深浅双主题下均采用与 React 一致的自动明度派生（确保浅色文字对比度 ≥ 4.5:1）；
  2. **四级表面深度 + 三档精度细边 + 分层物理投影**：
     - 表面阶梯：`--tblu-surface-canvas` → `--tblu-surface-sunken`（凹槽/代码块/空状态/拖放区）→ `--tblu-surface-base`（卡片/面板）→ `--tblu-surface-elevated`（浮层/弹窗/实色模式下的交互按钮与输入框）；
     - 边界与光感：`--tblu-border-subtle / default / strong` 三档透明细边、`--tblu-highlight-top`（1px 顶部微高光棱线）与 `--tblu-shadow-1 / 2 / 3`（接触阴影 + 漫反射阴影双层组合），显著提升磨砂与实色模式的实体层次质感；
  3. **完整四态语义色阶与字阶/动效令牌**：新增 `--tblu-success / warning / danger` 及其 `-soft` / `-border` 派生令牌（清除 14+ 处组件硬编码色值）、`--tblu-text-xs..2xl` / `--tblu-tracking-tight/normal/wide` 字阶与 `--tblu-duration-press / exit / enter / modal` 非对称动效时长令牌；
  4. **自动化契约与 WCAG 2.1 对比度门禁**：新增 `test/design-tokens.test.mjs`，机器级校验 React/DOM 双端核心令牌一致以及深浅主题下全部文字与语义色达到 WCAG 2.1 AA（≥ 4.5:1）/ AAA（≥ 7.0:1）标准。
- **最新交付包信息（`0.6.0`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.6.0.tgz`（`@tblu/ui@0.6.0`，`877.7 kB`，123 files）
  - SHA-256：`565818D05836DCCDE316CD2CEFF8F5A5ED4FAE66FD030DBD2820DCA25DB83833`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（169/169，含 `test/design-tokens.test.mjs`）、`npm run build`、`npm pack --ignore-scripts`、Chromium 深浅双主题 × 实色/磨砂/液态三材质实机视觉验收（0 报错）。

### 2026-12-30 · `0.5.4` 回应 `tblu-bookmark` 液态玻璃四项机制反馈：滚动反射刷新、下层卡片边框代理、固定侧栏免重拍与视口防漏加载（React + DOM 双端生效，无 Breaking Change）

- **逐项修复与机制说明**：
  1. **边缘环境反射（`reflection`）随滚动刷新**：在 `engine.ts` 新增 `AROUND_SCROLL = 140ms` 与 `view.refreshReflection` 通道；当固定顶栏/悬浮工具栏底层的滚动内容相对位移触发重拍时（`moved && !rides && !staticBackdrop`），自动以 ~140ms 节流刷新周围环境反射并在滚动静止后精确收口（普通随页滚动卡片保持零额外开销）。同时 `createMaterial` 开放可选属性 `data-tblu-live` / `data-glass-live`，供覆盖视频/动画画布的 DOM 表面按需开启逐帧模式；
  2. **上层玻璃折射显示下层卡片边框与彩色按钮**：在 `dom-snapshot.ts` 中为其他已就绪的 `[data-glass-ready]` 宿主绘制零反馈环路的轻量化表面填充与 1px 细边框代理（`tinted` 主色/危险色按钮通过 `data-glass-proxy` 保留真实色值），顶栏滚动经过书签卡片与主色按钮时即可折射出完整圆角边框与彩色光带。（注：浏览器出于跨源/侧信道隔离限制，WebGL 仍需经 Canvas2D `dom-snapshot` 合成纹理，无法直接读取原生 GPU 合成层，本版通过减少无效重拍最大化降低主线程开销）；
  3. **固定大面板（如 `#sidebar`）滚动零重拍**：`dom-snapshot.ts` 自动记录水平/垂直滚动带重叠标记（`scrollOverlapX` / `scrollOverlapY`）；当 `position: fixed` 面板（如停靠左侧的 `#sidebar`）背后无任何与滚动列重叠的滚动内容时，窗口滚动期间直接跳过 `onScroll` 唤醒与 `drawDom()`（同时支持通过 `data-glass-static-backdrop` 或 `data-tblu-backdrop="static"` 显式声明静态背景）；
  4. **彻底消除快速滚回顶偶发 `0×0` 未加载**：将 `createMaterial` 与 `attachGlassLayer` 两个 `IntersectionObserver` 统一扩展至 `rootMargin: '200px 0px'` 预热区，并在 `attachGlassLayer` 挂载时以 `isNearViewport(200)` 同步初始化 `view.visible`、叠加 `onScroll` 兜底唤醒，彻底消除双 IO 竞争导致的画布卡在 `0×0`。
- **最新交付包信息（`0.5.4`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.5.4.tgz`（`@tblu/ui@0.5.4`，`876.8 kB`，123 files）
  - SHA-256：`B793A13C6B1DC40B926394551EADF2574C11D8655075654F36AAAEAA55CB94F1`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（166/166，含 `test/material-scroll-and-io.test.mjs` 4 项新增单测）、`npm run build`、`npm pack --ignore-scripts`、Chromium 浅/深双主题顶栏滚动折射与 `#/catalog` 3 次快速滚底回顶验证（`13/13` 可见宿主全部就绪，`0` 个 `0×0` 画布，0 报错）。

### 2026-12-29 · `0.5.3` 修复视频全屏模式下倍速菜单背景采样与深色磨砂/实色样式（无 Breaking Change）

- **问题根因**：
  1. `GlassPopup` 弹窗面（`panelPage`）此前一律回落至 `document.body` 采样；当 `.tblu-player` 进入全屏后，`drawDom(document.body)` 会因非全屏外层卡片边界裁剪跳过 `.tblu-player:fullscreen`，转而把全屏下方的网页底色与卡片绘入倍速菜单纹理；
  2. `glass-popup.tsx` 的 `glass-backdrop` 事件未同步刷新 `panelPage` / `panelView`，且 `MediaPlayer` 切换全屏时未主动刷新视频玻璃快照；
  3. 浅色模式下磨砂/实色倍速弹层挂载于顶层 `document.body`（脱离 `.tblu-player[data-kind=video]`），在全屏黑底视频上仍呈亮白卡片。
- **修复内容**：
  1. `src/glass/dom-snapshot.ts`：当 `root === document.body` 且存在 `document.fullscreenElement` 时，自动以 `document.fullscreenElement` 为快照根，全局避免全屏顶层被底层页面元素污染；
  2. `src/glass/glass-popup.tsx`：全屏或位于 `backdrop` 容器内的弹层直接以 `backdropEl` 为快照根，并将 `glass-backdrop` 刷新同时传播至 `panelPage` 与 `panelView`；
  3. `src/media-player.tsx` & `src/styles.css`：`fullscreenchange` 自动刷新玻璃快照；为 `.tblu-player__rates` 补充 `data-player-kind={kind}`，视频倍速菜单在磨砂/实色/减弱透明下均统一采用深色影院表面与高对比选中态。
- **最新交付包信息（`0.5.3`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.5.3.tgz`（`@tblu/ui@0.5.3`，`875.7 kB`，123 files）
  - SHA-256：`800831EF44DD317BAA8BDAE0BFD69019937034C67856B98F59F4C34877814EE4`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（162/162）、`npm run build`、`npm pack --ignore-scripts`、Chromium 浅色磨砂倍速弹层复核（0 报错；嵌入式 webview 不响应原生全屏，真机全屏由桌面浏览器实测）。

### 2026-12-29 · `0.5.2` 修复视频播放器玻璃控件背景穿透网页底色，改为真实采样下层视频帧与黑边（无 Breaking Change）

- **问题根因**：
  1. `.tblu-player[data-kind=video] .tblu-player__body` 此前在视频底部叠了一层 `82%` 的 `--tblu-bg`（网页底色）渐变遮罩；
  2. `.tblu-player` 默认使用半透明 `background: var(--tblu-hover)`，导致液态玻璃引擎 `surfaceColorOf()` 穿透视频容器向上读取到了网页卡片背景色，并以 `document.body` 为快照源且在 `<video>` 解码首帧/播放/拖动时未刷新快照；
  3. 实色模式下 `.tblu-player[data-kind=video] .tblu-glass-base` 未显式回落至不透明 `--tblu-panel`，且视频倍速菜单（`.tblu-player__rates`）顶部伸出视频覆盖浅色页面区域时深色玻璃对比度偏低。
- **修复内容（React 媒体组件与玻璃内核生效，DOM 样式无破坏变更）**：
  1. `src/styles.css`：将 `.tblu-player[data-kind=video]` 表面令牌收敛为影院纯黑底（`background: #000`、`--glass-surface: #000000`、`--tblu-panel: #14161a`、`--tblu-frost-background: rgb(16 18 22 / 34%)`），底部遮罩改为纯黑半透明渐变，补齐实色模式不透明按钮与深色倍速菜单选中态高亮；
  2. `src/glass/glass-layer.tsx` 与 `src/glass/glass-popup.tsx`：`GlassSurfaceContext` 支持 `backdrop` 作用域选择器与 `glass-backdrop` 刷新事件，深色 `GlassPopup` 卡片沿用 `dark.tintColor` 并维持 `cardCover >= 0.56` 确保伸出浅色背景时的清晰对比度；
  3. `src/media-player.tsx`：视频控制区通过 `GlassSurfaceContext` 绑定 `backdrop: '.tblu-player'` 与深色透亮光学配置，在视频元数据加载、首帧解码、拖动及播放期间（约 30fps）刷新下层玻璃背景快照。
- **最新交付包信息（`0.5.2`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.5.2.tgz`（`@tblu/ui@0.5.2`，`875.4 kB`，123 files）
  - SHA-256：`0C71ACA4DF8FF9C3A72397515D7A93CF322C50AF2289BFC67CD8A857816AD9C0`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（162/162）、`npm run build`、`npm pack --ignore-scripts`、Chromium 浅/深主题 × 液态/磨砂/实色三材质视频播放与倍速弹层实机验收（0 报错）。

### 2026-12-29 · `0.5.1` 4px 间距与布局设计规范梳理、去 AI 低级品味视觉克制化（React + DOM 双端生效）

- **空间与几何规范落地**：
  1. 在 React（`src/styles.css`）与 DOM（`src/dom/tokens.css`）双端补齐完整的 4px 栅格间距令牌 `--tblu-space-1` ~ `--tblu-space-8`（`4 / 8 / 12 / 16 / 20 / 24 / 32 px`，已在 `test/package-contract.test.mjs` 契约锁定）；
  2. 将零散奇数像素（`7px` / `9px` / `11px` / `13px` / `15px` / `17px` / `22px` / `25px` / `27px`）系统收敛至 4px 栅格与同心圆角（`--tblu-textarea-radius: 16px`、`--tblu-option-radius: 16px`、`.tblu-shell` 栏距 `20px`）；
  3. 参考 `gwevans/skills`（`deslop-ui`）在 `DESIGN_SYSTEM.md` 与本指南第二节固化了 `gap` 优先于孤立 `margin`、亲密性比例（`1 : 2 : 3+`）、同心圆角公式与去 AI 装饰红线。
- **去 AI 低级品味视觉改造（React + DOM 同步生效）**：
  1. **`Timeline`**（React + DOM）：移除彩色圆点发光光晕，改为精准对齐首行字高的 8px 实心圆点与 1px 细轨；
  2. **`StatCard`**（React + DOM）：去掉冗余蓝底圆角图标方块与嵌套重阴影，保留克制无框图标与细腻表面层次；
  3. **`EmptyState` 与 `Dropzone`**（React + DOM）：默认图标容器收敛为中性静谧材质，仅在主动拖放悬停时激活强调色；
  4. **Studio 演示站**：Hero 去除紫青霓虹发光旋转胶囊，目录卡片收敛为静谧中性图标块，替换 `Sparkles` 装饰图标并清理死样式。
- **最新交付包信息（`0.5.1`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.5.1.tgz`（`@tblu/ui@0.5.1`，`874.7 kB`，123 files）
  - SHA-256：`941B482199BEA22209475F6578A4EEEB2A3B655A93B0F4C6BC22CD6CDDC77090`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（162/162，含双端 `--tblu-space-1..8` 契约断言）、`npm run build`、`npm pack --ignore-scripts`、Chromium 深浅双主题磨砂实机验收（0 报错）。

### 2026-12-29 · `0.5.0` 版本号规范化（`0.y.z`）+ 新增 5 个高频组件原语与 DOM 样式对等（无 Breaking Change）

- **版本号规范化**：
  - `scripts/check-contract.mjs`、`test/package-contract.test.mjs` 与 `docs/RELEASES.md` 统一改为校验 pre-1.0 简洁 SemVer `0.y.z`（禁止在 `1.0.0` 之前附加 `-rc.xx` 后缀），本次直接交付 `@tblu/ui@0.5.0`。
- **新增导出原语（`@tblu/ui`，含完整 `.d.ts`）**：
  1. **`Dropzone` / `filterDroppedFiles`**（`src/dropzone.tsx`）：拖放与点击文件选择区，支持 `accept` / `maxFiles` / `maxSize` 过滤、拒绝原因回调、拖拽高亮与键盘 `Enter`/`Space` 激活；
  2. **`AvatarGroup`**（`src/avatar.tsx`）：不透明混合防透底叠放头像组，支持 `max` 溢出 `+N` 胶囊与尺寸继承；
  3. **`Tag`**（`src/tag.tsx`）：语义状态标签胶囊（`default` / `accent` / `success` / `warning` / `danger`），支持彩色圆点 `dot`、图标与可移除按钮；
  4. **`SplitPane` / `clampSplit`**（`src/splitter.tsx`）：水平/垂直可拖拽分栏容器，支持指针捕获拖拽、键盘方向键与 `Home`/`End` 调整、双击复位与完整 ARIA `role="separator"`；
  5. **`CodeBlock`**（`src/code-block.tsx`）：带文件名/语言顶栏、可选行号与内置 `CopyButton` 的等宽代码块组件。
- **DOM 样式新增对等类名（`@tblu/ui/dom/styles.css`）**：
  - 新增 `.tblu-chip`（含 5 档语义色调与圆点）、`.tblu-dropzone`、`.tblu-code-block`。
- **最新交付包信息（`0.5.0`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.5.0.tgz`（`@tblu/ui@0.5.0`，`873.2 kB`，123 files）
  - SHA-256：`5399D3383C7A2B06CB56BBAFE467C35EE0290382DB8108FB3BA7B49BBFD7A1DA`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（162/162，含 `dropzone-and-splitter.test.mjs`、pre-1.0 SemVer 契约及全部新原语 `.d.ts` + DOM CSS 契约断言）、`npm run build`、`npm pack --ignore-scripts`、Chromium 实机交互与截图复核（0 报错）。

### 2026-12-29 · `0.5.0-rc.1` 新增 5 个工作流与数据原语、DOM 对等样式与统一加载态（无 Breaking Change）

- **新增导出原语（`@tblu/ui`，附完整 `.d.ts`）**：
  1. **`OtpInput`**（`src/otp-input.tsx`）：分段式 4–12 位验证码 / PIN 输入框，支持自动前进、退格回退、左右/首尾方向键跳转、整段剪贴板粘贴拆分、`one-time-code` 与 `onComplete` 回调；
  2. **`Stepper` / `resolveStepStatus`**（`src/stepper.tsx`）：水平/垂直多步进度条，支持 `pending` / `active` / `completed` / `error` 状态、对勾路径绘制与连线进度填充，并支持点击已完成步骤回跳；
  3. **`Timeline`**（`src/timeline.tsx`）：时间轴组件，支持语义状态圆点（`default` / `accent` / `success` / `warning` / `danger`）、图标节点、时间戳、描述与右侧附加槽；
  4. **`DescriptionList`**（`src/description-list.tsx`）：1–3 列结构化键值元数据列表，支持 `stacked` / `inline` 与对称网格线 `bordered` 模式；
  5. **`CopyButton`**（`src/copy-button.tsx`）：一键剪贴板复制按钮，内置空闲 / 已复制（绿色对勾）/ 失败回退状态机与 `aria-live="polite"` 播报。
- **DOM 样式新增对等类名（`@tblu/ui/dom/styles.css`）**：
  - 新增 `.tblu-steps`、`.tblu-timeline`、`.tblu-dl` 样式类，书签端无 React 场景可直接复用同套视觉语言。
- **演示站自用与加载统一**：
  - 全面替换 Studio 中的验证码、步骤条、向导、版本历史、属性描述与代码片段复制逻辑，并将 `<Suspense>` 代码分割加载态升级为 `<Spinner size="sm" />` + `<Skeleton />`。
- **最新候选包交付信息（`0.5.0-rc.1`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.5.0-rc.1.tgz`（`@tblu/ui@0.5.0-rc.1`，`869.8 kB`，119 files）
  - SHA-256：`397319758B94BE69C46FE4461B45D1D468C8326F0D0A6D2F879DA1E2AD528825`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（160/160，含 `stepper.test.mjs` 与 5 个新原语 `.d.ts` + DOM CSS 契约断言）、`npm run build`、`npm pack --ignore-scripts`、Chromium 实机全功能与截图复核（0 控制台/页面错误）。

### 2026-12-29 · `0.4.0-rc.2` 稳定性加固与明暗/三材质美学细节打磨（无 Breaking Change，React + DOM 双端生效）

- **稳定性与性能加固**：
  1. **消除 `surface-light` 读写回流与实色空转（`src/glass/surface-light.ts`，React + DOM 共享）**：将 `paintHover()` 拆分为先批量读几何/边框再批量写样式的两阶段，避免单帧内反复触发布局回流；在 `solid` 材质、`data-glass-light=off` 或后台页签（`visibilitychange`）下直接短路跳过 `requestAnimationFrame`；同步跳过 `[data-disabled]:not([data-disabled=false])` 禁用宿主；
  2. **WebGL 后台页签暂停与上下文丢失降级（`src/glass/controls/glass/runtime.ts`）**：`document.hidden` 时暂停共享 WebGL2 渲染循环、返回前台自动重绘；`webglcontextlost` 时即时启用 CSS 降级控件避免冻结白屏，`webglcontextrestored` 自动无缝恢复；补齐 `getContext('2d')` 空值保护；
  3. **DOM 弹层属性同步清理（`src/dom/overlays.js`）**：`syncPortalTheme()` 在宿主移除 `data-tblu-*` 属性（如关闭 `reduced` 动态）时同步清理门户副本，且离场 `liquid` 材质时清除残留 `data-glass-popup` 属性；
  4. **非有限数值边界防护（`src/pagination.tsx`、`src/number-stepper.tsx`）**：为 `Pagination`/`paginationWindow` 与 `NumberStepper` 补齐 `NaN`/`Infinity` 及动态边界收窄防护。
- **美学与视觉层次打磨（明暗双主题 × 液态/磨砂/实色）**：
  1. **解除基础材质选择器优先级压制（`src/styles.css`）**：以 `:where()` 包装磨砂/实色基础表面覆写规则，使 `.tblu-radio-item[data-checked=true]` 与 `.tblu-pagination__page[data-active=true]` 的语义高亮在浅色磨砂与实色下完整呈现；
  2. **`RadioItem` 键盘聚焦环与悬停质感**：去除内部 17px 圆点上的双圈焦点线，将 `:focus-visible` 清晰提升至整枚 `.tblu-radio-item` 胶囊外缘；
  3. **浅色/深色标签滑块与分页激活态（`src/glass/glass-tabs.css`、`src/dom/primitives.css`）**：为浅色滑块补齐通透白底、微细描边与柔和阴影，深色滑块与 DOM `.tblu-tabs-slider` 补充顶部高光微线；
  4. **浅色磨砂滑杆拇指立体度、嵌套 `StatCard` 阴影收敛（含 DOM `.tblu-stat-card`）与浅色实色禁用按钮可读性**：显著提升浅色界面下控件边界清晰度与层次克制度。
- **最新候选包交付信息（`0.4.0-rc.2`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.4.0-rc.2.tgz`（`@tblu/ui@0.4.0-rc.2`，`865.2 kB`，114 files）
  - SHA-256：`49F93FEFFE905CDC2FE87561AFD1F27F6117D82A34356728692FD970C2C978C6`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（158/158，含 `surface-light` 禁用跳过/实色零 RAF/后台页签清理回归、`paginationWindow` 非有限值测试与生命周期监听器计数断言）、`npm run build`、`npm pack --ignore-scripts`、Chromium 明暗双主题 × 磨砂/实色实机复核（0 控制台/页面错误）。

### 2026-12-29 · `0.4.0-rc.1` 潜在缺陷清理（A11y / DOM 材质切换与非线性动效）+ 6 个新导出原语（无 Breaking Change）

- **DOM 侧潜在缺陷修复与体验升级（对 `tblu-bookmark` 直接生效）**：
  1. **DOM 弹层运行时材质切换清理（`src/dom/overlays.js`）**：`createPopover()` 打开期间将 `themeObserver` 同步挂载到 `materialRoot`（含 `document.documentElement`），当宿主在弹层开启状态下把材质从 `liquid` 切换到 `frosted` / `solid` 时立即销毁残留的 `liquidSurface`，避免液态画布滞留；
  2. **DOM 液态弹层光学参数透传（`src/dom/material.js`）**：`mountGlassPopup()` 将当前主题的 `--tblu-lens-blur`、`--tblu-refraction`、`--tblu-dispersion` 透传至 `createMorph()`，消除 DOM 弹层与卡片折射参数偏差；
  3. **DOM 非液态弹层 / 弹窗 / 选项卡非线性动效（`src/dom/liquid-popup.js`、`src/dom/feedback.js`、`src/dom/patterns-navigation.js`、`src/dom/primitives.css`、`src/dom/components.css`）**：
     - 升级非液态（`frosted` / `solid`）DOM 弹层进出动效为方向性非线性弹性（`scale(.94)` + `cubic-bezier(.22,1.18,.36,1)`）；
     - 修复 `openDialog()` 在 `currentScale === 'none'` 时进场缩放异常的问题，并为非液态对话框补充非线性弹性进场动画；
     - 为 DOM `mountTabs()` 新增平滑非线性滑动指示块（`.tblu-tabs-slider` + `ResizeObserver`），并完整遵循减弱动态设置；
     - 补齐 `.tblu-dialog::backdrop`、`.tblu-tooltip`、`.tblu-overlay-panel`、`.tblu-backdrop`、`.tblu-range-shell[data-dragging=true] > .tblu-range-thumb` 的 `-webkit-backdrop-filter` 前置配对（与 `backdrop-filter` 严格成对输出）；
  4. **DOM 样式新增对等类名（`src/dom/patterns.css`）**：新增 `.tblu-separator`（含居中标签横线）与 `.tblu-stat-card`（KPI 指标卡片与趋势胶囊），书签端可直接复用。
- **React 侧无障碍修复与 6 个一等原语晋升（`@tblu/ui`）**：
  1. **A11y 命名修复**：修复 `Switch` 未暴露 `aria-labelledby`/`aria-describedby`、以及 `GlassActionButton` / `GlassDropdownMenuTrigger` / `GlassPopoverTrigger` 在 Tailwind v4 `.sr-only` 下无障碍名称为空的问题；
  2. **新增 6 个导出原语**（带完整 `.d.ts` 与 Studio 全面自用）：`RadioGroup` / `RadioItem`、`NumberStepper`、`PasswordInput`（含可见切换与 4 段密码强度条）、`Pagination` / `paginationWindow`、`Separator`、`StatCard`。
- **最新候选包交付信息（`0.4.0-rc.1`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.4.0-rc.1.tgz`（`@tblu/ui@0.4.0-rc.1`，`864.5 kB`，114 files）
  - SHA-256：`34EA10CF19305EAAD2CD176FEE42BB0F5B4CA6A9A6A59C14CC28FBBEDC1FBDE0`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（156/156，含 `pagination-window.test.mjs`、`mountTabs` 滑动指示器测试与 6 个新原语 `.d.ts` + DOM CSS 契约断言）、`npm run build`、`npm pack --ignore-scripts`、实时 Chromium 磨砂与液态双材质下全组件及 A11y 验收（0 控制台/页面错误）。

### 2026-12-27 · `0.3.0-rc.6` 阻断磨砂高光 `--tblu-light-inset` 继承泄漏、消除侧栏截断与双层圆角嵌套（React + DOM 双端生效）

- **问题根因**：
  1. 带 `1px` 边框的磨砂容器（如侧栏外层 `.tblu-sidebar__surface`、`.tblu-sidebar`、`.tblu-card`）在 `syncBorderInset()` 中写入 `--tblu-light-inset: -1px -1px -1px -1px`；由于此前未通过 `@property` 声明 `inherits: false` 且无边框子项仅做了 `removeProperty`，导致内部所有无边框导航项与控件继承了父级的 `-1px` 外扩偏移，一方面把 `::before` 推到 `.tblu-sidebar__branch > div` 的 `overflow: hidden` 边界外导致右侧照亮被截断，另一方面让高光环与元素自身圆角错开 1px 并叠加在选中态内描边外侧，形成多层杂乱套圈；
  2. `.tblu-sidebar__branch > div` 此前右侧与上下 `padding` 为 `0`，在高分屏小数像素下也会裁切嵌套导航项右边缘；
  3. `.tblu-glass-tabs__item` 在圆角模式下未扣除容器 `4px` 内边距，导致外轨与内选块圆角不同心。
- **修复内容（无 Breaking Change，React + DOM 双端生效）**：
  1. `src/glass/surface-light.css` 将 `--tblu-direct-light`、`--tblu-light-inset`、`--tblu-light-width` 注册为 `inherits: false`，并在 `src/glass/surface-light.ts` 中对无边框宿主显式写入 `--tblu-light-inset: 0px` / `--tblu-light-width: 1px`（新增嵌套子项不继承回归单测 `test/surface-light.test.mjs`）；
  2. `src/styles.css` 为 `.tblu-sidebar__branch > div` 补齐无位移扩展留白（`margin-inline: 7px -3px; padding-inline: 9px 3px;` 与展开态 `margin-block: -2px; padding-block: 2px;`），并精简 `.tblu-sidebar__link[aria-current=page]` 的叠加投影，使选中底色与边缘反光严格贴合同一像素边界；
  3. `src/glass/glass-tabs.css` 将 `.tblu-glass-tabs__item` 改为同心圆角 `max(0px, calc(var(--tblu-tabs-radius, 999px) - 4px))`。
- **最新候选包交付信息（`0.3.0-rc.6`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.3.0-rc.6.tgz`（`@tblu/ui@0.3.0-rc.6`，`858.5 kB`，108 files）
  - SHA-256：`1FB2F937B006F3082A2D2F98085F385935ABEDD12BCDC7023BEEE6F149CE8FD8`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（152/152，含嵌套无边框子项 `--tblu-light-inset: 0px` 回归断言）、`npm run build`、`npm pack --ignore-scripts`、实时 Chromium 磨砂深色侧栏右缘与选中项顶角复核截图（0 控制台/页面错误）。

### 2026-12-27 · `0.3.0-rc.5` 修复 DOM `disabled` 微任务死循环、磨砂临近反光、非液态材质一致性与非线性动效（回应 `tblu-bookmark` 缺陷单与实机验收）

- **DOM 侧修复（直接解决 `tblu-bookmark` 上报的 `disabled` 死循环缺陷）**：
  1. **`src/dom/controls.js` 与 `src/dom/continuous-range.js`**：在 `sync()`、`syncField()`、`createSwitchControl` `checked` setter 与 `mountContinuousRange` `refresh()` 中为 `control.disabled`、`control.checked`、`data-disabled`、`data-readonly`、`data-invalid` 增加变更守卫（仅在值确实变化时才写入 DOM 属性），彻底消除任意 `.tblu-switch input[type=checkbox]` 或 `input[type=color]` 处于 `disabled` 状态时重复写入 `disabled` 属性触发 `MutationObserver` → `queueMicrotask(refresh)` 的微任务死循环；新增 `test/controls-disabled-loop.test.mjs` 回归锁定；
  2. **`src/dom/checkbox-lens.tsx`**：在 `frosted` / `solid` 材质下跳过 WebGL 液态复选框镜头，使 DOM 原生复选框遵循当前材质而非渗出液态玻璃；
  3. **磨砂玻璃临近边缘反光（React + DOM 双端生效）**：`src/glass/surface-light.ts` 与 `src/glass/surface-light.css` 升级为 `96px` 临近照射（`--tblu-hover-proximity` 平滑衰减 + `circle 118px` 径向光晕），鼠标在靠近磨砂卡片/按钮边缘但尚未进入时即平滑点亮最近边缘；`solid` 模式与 `data-glass-light=off` 继续完全静默。
- **材质一致性与非线性动效补全（React + Studio 演示同步升级）**：
  1. **非液态控件不再渗出 WebGL 液态镜头**：`useGlassCanvas` 接入 `GlassSurfaceContext.refraction`，在 `frosted` / `solid` 下自动切至高帧率 CSS 控件（`RangeSlider`、`RangeInterval`、`Switch`、`Checkbox`）并补全全 5 档尺寸（`xs`/`sm`/`md`/`lg`/`xl`）连续拖动、宽度兜底、禁用态清晰区分（修复 `[data-disabled=""]` 未命中导致禁用滑杆看似可拖的问题）与非线性按压缩放；
  2. **彻底清除非液态模式下的液态动效残留**：`GlassLayer` 禁用逻辑覆盖 `material="tinted"`、`GlassActionButton` 在非液态模式下跳过全屏液态 `sweepPage` 波纹、`GlassSlideToConfirm` 关闭液态薄膜鼓包与粘连桥接、`GlassToaster` 关闭页面液态 `gather` 扭曲；
  3. **磨砂 / 实色非线性动效**：`GlassTabs` 新增平滑弹簧滑块（`.tblu-glass-tabs__slider`、`310ms cubic-bezier(.22, 1.18, .36, 1)`），`GlassPopup`（下拉选择、多选、菜单、气泡）新增方向性非线性弹性进出动效，非液态按钮与异步完成态补齐按压/回弹反馈（完整遵循 `prefers-reduced-motion` 与 `data-tblu-motion=reduced`）。
- **`tblu-bookmark` 动作**：
  - 升级至 `0.3.0-rc.5` 后可移除书签侧针对禁用 `.tblu-switch` / `input[type=color]` 临时加的外层 `inert` 规避，并自动获得磨砂临近反光与非液态复选框材质一致体验。
- **最新候选包交付信息（`0.3.0-rc.5`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.3.0-rc.5.tgz`（`@tblu/ui@0.3.0-rc.5`，`858.4 kB`，108 files）
  - SHA-256：`FE51A9F4315087DEE2563494959B7148536BBC78BC083BC3AB0F2D1980C06068`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（152/152，含 `surface-light.test.mjs` 临近光照断言与 `controls-disabled-loop.test.mjs`）、`npm run build`、`npm pack --ignore-scripts`、实时 Chromium 在磨砂/实色/液态三材质下的全控件互动与视觉验收。

### 2026-12-26 · `0.3.0-rc.4` DOM 通知完全脱离 Tailwind，实现 `@tblu/ui/dom/styles.css` 100% 独立自包含

- **架构改进（无 Breaking Change）**：
  1. 将 `GlassToaster`、`GlassToast`、`ToastHead`、`ToastCorner`、`TypeIcon`、`GlassReveal`、`GlassSwap` 的全部布局与过渡动效从 Tailwind 工具类迁移为语义化 CSS 类（写入双端共用的 `src/glass/toast-effects.css`）；
  2. `@tblu/ui/dom` 的 `showToast()`（`ToastHost`）、`mountCollectionViewSwitch()` 与 `Checkbox` 镜头现已 **100% 独立运行**，仅引入 `@tblu/ui/dom/styles.css` 即可完整渲染液态 / 磨砂 / 实色三种材质的通知堆叠、展开、清除与关闭按钮；
  3. 磨砂模式下的 `.tblu-toast` 同步纳入 `--tblu-frost-overlay-background`（浅 82% / 深 84%）与单层 `-1px` 悬停边框对齐；
  4. 新增 `test/surface-light.test.mjs` 补齐 `mountSurfaceLight` 边框内缩同步、离开清理、实色关闭与侧栏邻项环境光的行为单测，并在 `test/package-contract.test.mjs` 断言 `library/dom-styles.css` 包含全部独立 Toast 语义样式。
- **`tblu-bookmark` 收益与动作**：
  - 升级至 `0.3.0-rc.4` 后，`tblu-bookmark` 可**直接移除 `@import "@tblu/ui/styles.css"`**（以及此前为装入 `layer(app)` 或前置 `@layer components;` 的全部兼容代码），净减约 `129 kB` CSS 体积并从根源消除 Tailwind Preflight 干扰。
- **最新候选包交付信息（`0.3.0-rc.4`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.3.0-rc.4.tgz`（`@tblu/ui@0.3.0-rc.4`，`855.1 kB`，108 files）
  - SHA-256：`4F9545821B4884C9E63BA860039FA610CE7FB91DBE4333AFA2CEC2FA9C0EAF94`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（151/151，含 `surface-light.test.mjs` 与独立 DOM Toast 语义样式断言）、`npm run build`、`npm pack --ignore-scripts`、无头 Chromium 深色液态与浅色磨砂 Toast 堆叠/展开/清除实测。

### 2026-12-25 · `0.3.0-rc.3` 移除运行时顶级 `@layer components` 注入，彻底修复液态玻璃覆盖宿主 `fixed` 定位（回应 `tblu-bookmark` 缺陷单）

- **问题根因**：
  - `src/glass/glass-layer.tsx` 的运行时注入样式 `GLASS_CSS`（由 `material.js` 与 `ToastHost` 的 `<GlassStyles />` 注入 `<head>`）包含顶级 `@layer components { :where([data-glass-host]) { position: relative; isolation: isolate; } }`；
  - DOM 宿主按规范声明 `@layer app, tblu.tokens, tblu.base, tblu.material, tblu.components;` 并将 `@tblu/ui/styles.css` 装入 `layer(app)` 时，该运行时注入会在级联最末尾创建顶级 `@layer components`（优先级高于 `app` 与 `tblu.components`），导致切换到 `liquid` 后将 `#sidebar`（`.tblu-sidebar` + `--tblu-surface-position: fixed`）等 `fixed` 宿主强行覆写为 `position: relative`、整页下推约 635px。
- **修复内容（React + DOM 双端生效，无 Breaking Change）**：
  1. 从运行时 `GLASS_CSS` 中彻底移除 `@layer components` 规则，仅保留无层声明的 `:where([data-glass-host]) { isolation: isolate; }`，运行时注入不再改动宿主任何 CSS 级联层顺序；
  2. 将 React 端的默认宿主定位迁移至 `src/styles.css` 的 `@layer components { :where([data-glass-host]) { position: var(--tblu-surface-position, relative); isolation: isolate; } }`（当 DOM 宿主通过 `@import "@tblu/ui/styles.css" layer(app)` 引入时，该规则严格收敛在 `app.components` 内部，绝不外泄为顶级层）；
  3. 在 `attachGlassLayer()` 挂载时仅对计算样式确为 `position: static` 的孤立宿主临时补齐 `position: relative` 并在卸载时完整还原，不干扰任何 `fixed` / `sticky` / `absolute` 宿主；
  4. 在 `test/package-contract.test.mjs` 新增断言，确保 `GLASS_CSS` 永不重新引入 `@layer` 声明且 `dom-styles.css` 不引入顶级 `@layer components`。
- **最新候选包交付信息（`0.3.0-rc.3`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.3.0-rc.3.tgz`（`@tblu/ui@0.3.0-rc.3`，`856.1 kB`，108 files）
  - SHA-256：`17B59ACA04127386BDCEC37322FA3596FCA5893BB5A390778CA1234B5052977A`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（149/149，含 `GLASS_CSS` 禁 `@layer` 与 `backdrop-filter` 成对契约测试）、`npm run build`、构建产物零 `@layer components` 校验、`npm pack --ignore-scripts`。
- **`tblu-bookmark` 升级步骤**：将 `tblu-ui-0.3.0-rc.3.tgz` 拷贝至 `vendor/`，校验 SHA-256 后安装升级，并可移除 `src/app.css` 首行临时前置的 `@layer components;` 缓解代码。

### 2026-12-24 · `0.3.0-rc.2` 修复磨砂弹层/悬浮工具栏透底失焦与弹窗居中（回应 `tblu-bookmark` 缺陷单）

- **根因确认与修复（React + DOM 双端生效，无 Breaking Change）**：
  1. **LightningCSS 丢失标准 `backdrop-filter`**：原样式在多处将 `backdrop-filter` 写在 `-webkit-backdrop-filter` 之前，构建压缩阶段被 LightningCSS 折叠丢弃了标准 `backdrop-filter`，导致 Windows/Chromium 下磨砂卡片、弹层与 `.tblu-floating-toolbar` 无模糊且 `solid` / 减弱透明规则失效。现已统一修正为 `-webkit-backdrop-filter` 在前、`backdrop-filter` 在后（覆盖 `src/dom/styles.css`、`src/dom/patterns.css`、`src/styles.css`），并在 `test/package-contract.test.mjs` 新增编译产物契约断言，永久拦截任何缺失标准 `backdrop-filter` 的规则；
  2. **磨砂弹层被液态规则误清空且不透明度偏低**：
     - 将 `.tblu-overlay-panel[data-glass-popup]` 清除 `box-shadow` / `backdrop-filter` 的规则严格限定为 `.tblu-root[data-tblu-material=liquid] .tblu-overlay-panel[data-glass-popup]:not([data-glass-off])`，不再清空 `frosted` 模式的模糊与投影；
     - 为 `.tblu-overlay-panel` 与 `.tblu-dialog` 补齐默认 `box-shadow: var(--tblu-shadow-floating)`；
     - 新增 `--tblu-frost-overlay-background`（浅色 `82%` / 深色 `84%`）供磨砂模式下的弹层、菜单、对话框与 `.tblu-floating-toolbar` 使用，底层列表文字不再清晰透出干扰前景可读性（常规卡片仍保持 `68%` 磨砂质感）；
  3. **`.tblu-dialog` 居中抗 Preflight 重置**：在 `src/dom/primitives.css` 与 `src/dom/styles.css`（未分层规则 `dialog.tblu-dialog`）显式声明 `inset: 0; margin: auto; height: fit-content;`，即使宿主以任意顺序同时引入 `@tblu/ui/dom/styles.css` 与 `@tblu/ui/styles.css`（Tailwind Preflight），`openDialog()` 均保持视口居中不贴左上。
- **包含的先前修复**：本包一并包含 `main@f24df29` 的磨砂玻璃悬停边缘反光修复（单层 `-1px` 边框对齐、`@property --tblu-direct-light` 平滑进出淡化、浅色通透高光与 DOM 自定义主题色同步、`.tblu-record::after` 避让）。
- **最新候选包交付信息（`0.3.0-rc.2`）**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.3.0-rc.2.tgz`（`@tblu/ui@0.3.0-rc.2`，`855.9 kB`，108 files）
  - SHA-256：`EBB80D3933704203FB3A5AFC9B9DD3C93C4876DE842E31767DFB1161FC3F1133`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（149/149，含 `library/dom-styles.css` 与 `library/styles.css` 全量 `backdrop-filter` 对称校验）、`npm run build`、`npm pack --ignore-scripts`。
- **`tblu-bookmark` 升级步骤**：将 `tblu-ui-0.3.0-rc.2.tgz` 拷贝至 `vendor/`，校验 SHA-256 后执行 `npm.cmd install --save-dev --ignore-scripts --no-audit --no-fund ./vendor/tblu-ui-0.3.0-rc.2.tgz`，随后可移除书签应用在 `@layer app` 中为 `.dialog` 临时补齐的居中兜底。

### 2026-12-24 · 磨砂玻璃悬停边缘反光修复（已并入 `0.3.0-rc.2`）

- **问题根因**：
  1. 带 `1px` 边框的磨砂宿主此前 `::before` 使用 `inset: 0`，绘制在 padding-box 内侧，形成 1px 双层内边与圆角曲率偏差；
  2. 鼠标移出时 `--tblu-direct-light` 未注册为可插值 `@property`，离开瞬间 0ms 闪灭；
  3. 浅色模式下直接复用深蓝文本强调色 `--tblu-accent`，导致浅色磨砂卡片边缘呈深蓝墨渍感；且 `@tblu/ui/dom` 中未定义 `--tblu-accent`，导致 DOM 端自定义主题色未同步到悬停/邻项反光；
  4. `.tblu-record::before` 与 `[data-glass-host]::before` 冲突；`.tblu-sidebar` / `.tblu-search` 缺少默认 `position: relative` 兜底。
- **修复内容（无 Breaking Change，无需应用侧改代码）**：
  - `surface-light.css` 注册 `@property --tblu-direct-light` 实现进出双端平滑淡入淡出，默认使用 `inset: var(--tblu-light-inset, 0px)` 并在带边框宿主自动对齐 `-1px`（同时 `surface-light.ts` 在切换悬停目标时按实际计算边框宽度动态同步 `--tblu-light-inset` / `--tblu-light-width`）；
  - React（`styles.css`）与 DOM（`dom/tokens.css`）均新增深浅主题专用高光色 Token：`--tblu-hover-light-color`、`--tblu-hover-light-core`、`--tblu-hover-light-strength`，DOM 端自动绑定 `--tblu-color-accent`，确保 `tblu-bookmark` 切换任意主题色时磨砂边缘反光与侧栏邻项环境光同步变色；
  - `.tblu-record` 悬停/选中底色迁移至 `::after`，`GlassTextarea` 补齐 `1px` 边框，DOM `.tblu-sidebar` / `.tblu-search` 补齐 `position: relative` 兜底。
- **`tblu-bookmark` 动作**：重新拉取 / 复制最新重打的 `D:\Documents\tblu-ui\tblu-ui-0.3.0-rc.1.tgz` 即可自动获得上述全部 DOM 与样式修复，无需额外改动业务代码。
- **最新交付包校验值**：
  - 文件路径：`D:\Documents\tblu-ui\tblu-ui-0.3.0-rc.1.tgz`（`855.8 kB`，108 files）
  - SHA-256：`2D890EC18D858BC1F88315C1D9367F2B7DB5B14FF657944E4AF0DAFB11E8B8F3`
  - 已测范围：`npm run check`、`npm run build:library`、`npm test`（149/149）、`npm run build`、无头 Chromium 深浅双主题磨砂悬停与液态回归实测。
