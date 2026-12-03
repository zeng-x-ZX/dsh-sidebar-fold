# dsh-sidebar-fold

把 DSH 侧边栏中「全局面板」那一段收起来，只留新会话与工作区。

侧边栏在 **新会话** 与工作区树之间堆着一组全局入口——**插件**、**插件市场**、**自动化任务**、**上下文洞察**、**免费搜索**、**HyperFrames**、**更多**。这些入口有用但低频，却每天都在占用垂直空间。本插件在这一段上方放一行折叠开关：

- **展开**：原来的面板列表，外加一行更淡的开关。
- **折叠**：整段消失，只留一行淡色开关，工作区与会话列表整体上移。
- 折叠状态存在 `localStorage` 的 `dsh.sidebar.globalPanelsCollapsed`，刷新、重启、宿主升级后保持。
- 开关文案读自那一段自身的可访问名称，跟随界面语言。

## 安装

```bash
dsh plugin --profile web add github:zeng-x-ZX/dsh-sidebar-fold
```

装完刷新一次窗口（`Ctrl+R`），不需要重启。

卸载：在「插件」面板的 bundle 列表里移除 `dsh-sidebar-fold`，注入的行与样式会随 Client 模块一起清除。

## 实现

插件不改宿主文件，也不重新打包 `app.asar`：

- Client 模块用 `MutationObserver`（rAF 节流）找到面板列表（`nav[class*="panelList"]`），在它前面插入一个开关按钮。
- 折叠就是给该 `nav` 设置 `display: none`，不卸载 React 节点；宿主重渲染后观察器会把开关补回并同步状态。

已知边界：如果宿主某版把面板列表容器的类名改掉（不再含 `panelList`），开关会不再出现，其余功能不受影响；修复只需改 `client.js` 里的 `findNav` 选择器。

## 兼容性

在 DeepSeek Harness `0.2.2-rc.5`（Windows 桌面版 Web UI）上构建并验证。只依赖侧边栏的公开 DOM 形态与客户端模块加载器，因此没有 `peerDependencies`。

## 许可

MIT。
