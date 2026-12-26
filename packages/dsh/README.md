# Draft Canvas for DeepSeek Harness（draft-canvas-dsh）

在 DeepSeek Harness（DSH）的原生右侧栏里直接修改助手写出的草稿：改字、划词批注、逐段审阅两个版本的差异，改动会随你的下一条消息发回给助手。

Edit the assistant's drafts in the native right sidebar of DeepSeek Harness (DSH): change the text, comment on a selected passage, review the differences between two versions hunk by hunk, and send your edits back with your next message.

本仓库是独立的 DSH 插件仓，源码来自 [draft-canvas-kiro-crew](https://github.com/chenzhao1221/draft-canvas-kiro-crew) 的 `dsh-0.1.3` 分支（提交 `a1093d9`），插件清单已放到仓库根目录，`@draft-canvas/core` 与 `@draft-canvas/ui` 已打包进 `lib/`。

This is a standalone DSH plugin repository built from the `dsh-0.1.3` branch of draft-canvas-kiro-crew (commit `a1093d9`). The plugin manifest sits at the repository root, and `@draft-canvas/core` and `@draft-canvas/ui` are bundled into `lib/`.

## 截图 / Screenshots

| DSH Web 右侧栏 / DSH Web sidebar | 修改后 / After an edit |
| --- | --- |
| ![DSH Web 右侧栏中的 Draft Canvas](docs/screenshots/dsh-web.png) | ![在侧栏中修改草稿](docs/screenshots/dsh-web-edit.png) |

上面两张是 DSH Web 右侧栏的真实截图，使用预置的助手消息，没有调用模型。
The two screenshots above are real captures of the DSH Web right sidebar, taken with a pre-seeded assistant message and no model call.

| 编辑与批注 / Edit and comment | 逐段审阅 / Hunk review | 分镜 / Shot list |
| --- | --- | --- |
| ![编辑与批注](docs/screenshots/edit-and-comment.png) | ![逐段审阅](docs/screenshots/hunk-review.png) | ![分镜](docs/screenshots/shot-list.png) |

下面三张是同一套 Draft Canvas 面板在其他宿主中的截图，用来展示面板功能，不是 DSH 界面。
The three screenshots below show the same Draft Canvas panel in other hosts. They illustrate panel features and are not DSH screens.

## 安装 / Install

需要 Node.js 20 或更高版本。已构建的 `lib/index.js` 和 `lib/client.js` 已提交到仓库，安装时不需要再构建。
Node.js 20 or newer is required. The built `lib/index.js` and `lib/client.js` are committed, so installing needs no build step.

Desktop profile：

```sh
dsh plugin --profile desktop add github:chenzhao1221/draft-canvas-dsh
```

Web profile：

```sh
dsh plugin --profile web add github:chenzhao1221/draft-canvas-dsh
```

Windows 上如果 PATH 里没有 `dsh`，用 DeepSeek Harness Desktop 随附的 CLI，例如 `& 'H:\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd' plugin --profile desktop add github:chenzhao1221/draft-canvas-dsh`。
On Windows, if `dsh` is not on PATH, use the CLI bundled with DeepSeek Harness Desktop, for example `& 'H:\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd' plugin --profile desktop add github:chenzhao1221/draft-canvas-dsh`.

本地目录安装 / Install from a local checkout：

```sh
dsh plugin --profile desktop add H:\Work\draft-canvas-dsh
```

装好后重启 DeepSeek Harness，打开一个会话，点会话标题栏的 **Draft Canvas** 按钮，或在右侧栏引导页选择 **Draft Canvas**。
After installing, restart DeepSeek Harness, open a Session, and click the **Draft Canvas** button in the Session header, or pick **Draft Canvas** on the right sidebar's guide page.

> 远程仓库 `chenzhao1221/draft-canvas-dsh` 尚未创建，`github:` 安装要等推送后才能用。本地目录安装已在本机实测。
> The remote repository `chenzhao1221/draft-canvas-dsh` does not exist yet, so the `github:` install works only after it is pushed. Installing from a local directory has been tested on this machine.

### 更新 / Update

```sh
dsh plugin --profile desktop update draft-canvas-dsh
dsh plugin --profile web update draft-canvas-dsh
```

本地目录是以链接方式装入的，重新构建后无需更新。
A local directory is linked, so after rebuilding it no update is needed.

### 卸载 / Remove

```sh
dsh plugin --profile desktop remove draft-canvas-dsh
dsh plugin --profile web remove draft-canvas-dsh
```

卸载不会删除浏览器 localStorage 里的工作副本，也不会删除可选安装的 skill。
Removing the plugin does not delete working copies kept in the browser's localStorage, nor the optionally installed skill.

### 可选：安装 Skill / Optional: install the skill

插件本身不注册 skill。装上 `draft-fence` skill 后，助手会更主动地把可修改的文字写成 `draft` 代码块；不装也不影响面板，直接让助手“把这段写成 Draft Canvas 草稿块”即可。
The plugin does not register a skill by itself. With the `draft-fence` skill installed, the agent is more likely to write editable text as a `draft` block. Without it the panel still works; you can ask the agent to write a Draft Canvas draft block.

```sh
node scripts/install-skill.mjs          # 只打印目标路径 / dry run
node scripts/install-skill.mjs --write  # 复制到 <DSH_HOME 或 ~/.dsh>/skills/draft-fence/SKILL.md
```

## 支持的宿主 / Supported hosts

- DeepSeek Harness Desktop（Windows）和 Web profile，客户端界面为 `web` 平台，使用 DSH 原生右侧栏。
- 本仓库声明 `engines.dsh` 为 `>=0.1.5 || >=0.2.0-0`。上游 `dsh-0.1.3` 文档写明该宿主面向 DSH 0.2.2 及以上。本机实测的是随附 CLI `0.2.2-rc.3` 的插件安装、加载和卸载。
- DeepSeek Harness Desktop (Windows) and the Web profile. The client UI targets the `web` platform and uses the native DSH right sidebar.
- This repository declares `engines.dsh` as `>=0.1.5 || >=0.2.0-0`. The upstream `dsh-0.1.3` docs say the host targets DSH 0.2.2 and newer. What was tested here is plugin add, load and remove with the bundled CLI `0.2.2-rc.3`.

## 权限与隐私 / Permissions and privacy

- 插件在 DSH 客户端里读取当前会话的消息，用来找出 `draft` 草稿块，并在右侧栏和会话标题栏注册界面。
- 草稿的工作副本和偏好设置保存在当前站点的浏览器 localStorage 中，前缀为 `draft-canvas:` 相关键。
- 你在面板里确认发送的改动，会作为 `draft-changelog` / `draft-rewrite` 块写进你的下一条消息，之后按 DSH 和模型服务商的策略处理。
- 插件不读取 Cookie 或凭证，不主动联网，不上传草稿，也没有遥测。
- The plugin reads the messages of the current Session inside the DSH client to find `draft` blocks, and registers UI in the right sidebar and the Session header.
- Working copies and preferences are stored in the browser's localStorage for the current site.
- Edits you choose to send are written into your next message as `draft-changelog` / `draft-rewrite` blocks, and are then handled under the policies of DSH and the model provider.
- The plugin does not read cookies or credentials, makes no network requests of its own, uploads nothing, and has no telemetry.

## 开发 / Development

```sh
npm ci
npm test      # 构建、类型检查、core/ui/dsh 单元测试、产物检查、包级测试
npm run build
```

目录 / Layout：

- `packages/core`：与宿主无关的草稿逻辑 / host-agnostic draft logic
- `packages/ui`：React 面板（CodeMirror 6）/ React panel
- `packages/hosts/dsh`：DSH 宿主适配和右侧栏客户端 / DSH adapter and sidebar client
- `lib/`：提交的构建产物 / committed build output
- `skill/draft-fence/SKILL.md`：可选 skill / optional skill

## 许可证与第三方依赖 / License and third-party dependencies

Apache-2.0，见 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)。`lib/client.js` 打包了 CodeMirror 6、Lezer 和 diff（MIT / BSD），完整许可证文本见 [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)。React 和 DSH 客户端模块由宿主提供，不随包分发。
Apache-2.0, see LICENSE and NOTICE. `lib/client.js` bundles CodeMirror 6, Lezer and diff (MIT / BSD); full license texts are in THIRD_PARTY_LICENSES.txt. React and the DSH client modules are provided by the host and are not redistributed.

## DSH Plugin 收录 / DSH Plugin listing

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库并展示其插件信息。
