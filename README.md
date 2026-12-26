# Draft Canvas by Xingli

**Edit AI drafts directly in chat.** Revise the text yourself, send your edits back to the agent, and compare what changed between versions.

**Draft Canvas · 星黎** 是一组 AI 对话内改稿工具。助手把草稿放进编辑面板，你可以直接改文字、选一段请 AI 重写，再对比新旧版本。

![Draft Canvas inline editing and selection rewrite comments](docs/screenshots/edit-and-comment.png)

<details>
<summary>查看更多界面截图：逐段审阅对比 &amp; 口播分镜卡片 / More screenshots: Hunk review &amp; Shot list</summary>

![Hunk-by-hunk version review](docs/screenshots/hunk-review.png)

![Video shot-list card mode](docs/screenshots/shot-list.png)

</details>

## Choose your version · 选择版本

| Platform | How it works | Install |
| --- | --- | --- |
| WorkBuddy / CodeBuddy Code | Edit drafts and shot lists in a card inside the conversation. | [Repository &amp; install](https://github.com/chenzhao1221/draft-canvas-workbuddy#安装) · [v0.1.20 release](https://github.com/chenzhao1221/draft-canvas-workbuddy/releases/tag/v0.1.20) |
| Google Antigravity Desktop | Edit drafts and shot lists in the desktop app's MCP Apps side panel. | [Repository &amp; install](https://github.com/chenzhao1221/draft-canvas-antigravity#安装) · [v0.1.20 release](https://github.com/chenzhao1221/draft-canvas-antigravity/releases/tag/v0.1.20) |
| Kiro Crew / DeepSeek Harness Desktop | Edit drafts in the panel and compare versions. The Kiroween 2026 release contains both builds. | [Repository](https://github.com/chenzhao1221/draft-canvas-kiro-crew) · [Kiroween 2026 release](https://github.com/chenzhao1221/draft-canvas-kiro-crew/releases/tag/kiroween-2026) |

## Packages in this repository · 本仓内子版本

除 Kiro Crew 外，其余三个版本的完整源码已合并到本仓的 `packages/` 目录，可在对应子目录查看说明与安装步骤：

| Directory | Platform / Description | Install & docs |
| --- | --- | --- |
| `packages/dsh` | DSH / DeepSeek Harness Desktop — 编辑草稿并对比版本，DSH 插件市场分发 | [Directory](https://github.com/chenzhao1221/draft-canvas/tree/main/packages/dsh) · [README](https://github.com/chenzhao1221/draft-canvas/tree/main/packages/dsh#readme) |
| `packages/workbuddy` | WorkBuddy / CodeBuddy Code — 在对话卡片内编辑草稿与分镜表 | [Directory](https://github.com/chenzhao1221/draft-canvas/tree/main/packages/workbuddy) · [README](https://github.com/chenzhao1221/draft-canvas/tree/main/packages/workbuddy#readme) |
| `packages/antigravity` | Google Antigravity Desktop — 在桌面端 MCP Apps 侧栏编辑草稿与分镜表 | [Directory](https://github.com/chenzhao1221/draft-canvas/tree/main/packages/antigravity) · [README](https://github.com/chenzhao1221/draft-canvas/tree/main/packages/antigravity#readme) |

- Kiro Crew 独立版仍维护在 https://github.com/chenzhao1221/draft-canvas-kiro-crew （未合并进本仓）。
- DSH 插件市场分发仓为 https://github.com/chenzhao1221/draft-canvas-dsh （对应 [polang233/dsh-plugin-index#1320](https://github.com/polang233/dsh-plugin-index/issues/1320)）。

## How it works

1. Ask the assistant for a draft. It publishes the text to Draft Canvas.
2. Edit the draft in the panel, or select a passage and ask the assistant to rewrite it.
3. Send your changes back. When the assistant publishes the next draft, compare the two versions in the panel.
