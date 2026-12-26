# draft-canvas-dsh 独立仓验收记录 / Standalone repository acceptance record

日期：2026-12-26（UTC+8）。Windows，Node 26.13.0，npm 11.20.0，DeepSeek Harness 随附 CLI `dsh.cmd` 0.2.2-rc.3（pnpm 11.28.5）。

## 来源 / Source

- 只读来源：`C:\Users\chenxiao\.kiro\crew\workspace\draft-canvas\dsh-sync-0.1.20`，分支 `dsh-0.1.3`，提交 `a1093d9`。来源目录未修改。
- 复制内容：`packages/core`、`packages/ui`、`packages/hosts/dsh`（源码、skill、测试）、`fixtures/conformance`、`LICENSE`、`NOTICE`、`tsconfig.base.json`、许可证脚本。Kiro Crew 宿主和 e2e 脚本未复制。
- 截图来自 `H:\Work\draft-canvas\docs\screenshots`。

## 实现 / Implementation

- 根目录 `package.json` 即插件清单：`name` 为 `draft-canvas-dsh`，无 `private`，无运行时 `dependencies`，无 `"*"` 工作区依赖。保留 `type: module`、`main`、`exports`（`.`、`./client`、`./cordis.patch.yml`、`./package.json`）、`dsh.bundle.patch` 和 `dsh.client`（`platform: web`，六个 inject 与上游一致）。`peerDependencies.react` 保留。
- `engines`：`node >=20`，`dsh >=0.1.5 || >=0.2.0-0`。
- 根目录 `cordis.patch.yml` 插入 `id: draft-canvas`，`name: 'draft-canvas-dsh'`，与包名一致。
- 插件标识同步改名：Host face 导出的 `name`、客户端 `window.__ModuleLoader__.load` 的 `id`、右侧栏 tab 类型 id（上游注释写明 tab id 即包名）由 `@draft-canvas/host-dsh` 改为 `draft-canvas-dsh`，对应测试断言同步修改。
- `scripts/build.mjs` 沿用上游 `scripts/package-dsh.mjs` 的 esbuild 配置：Host face 为 ESM；Client face 为压缩的 lazy-CJS，外层包 DSH 模块加载器包装。`@draft-canvas/core`、`@draft-canvas/ui` 通过 alias 从源码打包；`react`、`react/jsx-runtime`、`react-dom`、`react-dom/client` 保持 external。产物写到根目录 `lib/` 并提交。
- 构建同时把 skill 复制到根目录 `skill/`，并按实际打包输入生成 `THIRD_PARTY_LICENSES.txt`。
- skill 文中的安装脚本路径改为 `scripts/install-skill.mjs`。

## 测试结果 / Test results

| 项目 | 结果 |
| --- | --- |
| `npm run build` | 通过。打包进客户端的第三方包 23 个（CodeMirror、Lezer、diff 等），平台模块保持 `require()`：react, react/jsx-runtime, react-dom, react-dom/client |
| `npm run typecheck`（`tsc -b`） | 通过 |
| core 单元测试 | 10 个文件，272 通过，3 跳过 |
| ui 单元测试 | 8 个文件，97 通过 |
| dsh 宿主单元测试 | 14 个文件，212 通过 |
| `npm run check`（产物自检） | 通过：包装 id 为 `draft-canvas-dsh`，客户端导出 `apply` 和 `inject`（slots, locale, theme, sessions, sidebarRight, sidebarRightTabs），Host face 导出 `name = draft-canvas-dsh` 和 `apply` |
| `node --test test/package.test.mjs` | 5/5 通过 |
| `npm pack` | 8 个文件：LICENSE、NOTICE、lib/client.js、lib/index.js、package.json、skill/draft-fence/SKILL.md、THIRD_PARTY_LICENSES.txt、cordis.patch.yml |

### 真机 dsh.cmd / Real dsh.cmd

隔离环境：`DSH_HOME=%TEMP%\dsh-dc-standalone-home`，未触碰用户真实的 `~/.dsh` 和 desktop profile（其中已装有 `@draft-canvas/host-dsh`）。

| 步骤 | 结果 |
| --- | --- |
| `dsh plugin --profile dsh-dc-standalone-test add H:\Work\draft-canvas-dsh` | 退出码 0；profile `package.json` 的 `dsh.profile.bundles` 含 `draft-canvas-dsh`；依赖为 `link:H:/Work/draft-canvas-dsh` |
| 在 profile 目录 `import('draft-canvas-dsh')` | `name = draft-canvas-dsh`，`apply` 为函数，调用成功 |
| `draft-canvas-dsh/client` | 解析到 `lib/client.js`，开头为 `window.__ModuleLoader__.load({id:"draft-canvas-dsh"` |
| `dsh plugin --profile dsh-dc-standalone-test remove draft-canvas-dsh` | 退出码 0；依赖和 bundle 条目消失。但 `node_modules/draft-canvas-dsh` 这个指向本地目录的 junction 仍留在 profile 中，重复装卸结果相同 |
| `dsh plugin --profile dsh-dc-tgz-test add <draft-canvas-dsh-0.1.3.tgz> --offline` | 退出码 0；bundle 已注册；从 profile 内的实际安装副本导入成功，client 713493 字节 |
| `dsh plugin --profile dsh-dc-tgz-test remove draft-canvas-dsh` | 退出码 0；包目录和 `.pnpm` 条目均消失，无残留 |

测试 profile 目录在验证后删除。

## 兼容性 / Compatibility

- 与上游 `@draft-canvas/host-dsh` 是不同的包名和 tab id。两者同时装进同一个 profile 时会出现两个 Draft Canvas 入口，建议只保留一个。用户真实 desktop profile 目前装的是 `@draft-canvas/host-dsh`。
- 浏览器 localStorage 中的工作副本键名未改动。
- 未验证：DSH 界面中实际渲染右侧栏、模型对话闭环、`github:` 远程安装（远程仓尚未创建）、desktop profile 实装、其他 DSH 版本、其他操作系统。

## 遗留问题 / Open items

- 本地目录安装卸载后残留 junction，属于 pnpm link 行为；发布后的 tgz 或 git 安装不受影响（tgz 已验证无残留）。
- skill 仍需手动安装，插件不会自动注册。
- `H:\Work\draft-canvas` 的 `feat/dsh-integration` 分支另有一个 `dsh-plugin-draft-canvas@0.2.0` 候选包（侧栏加 MCP 版本服务）。发布前需要决定对外发布哪一个，避免两个 DSH 包并存造成混淆。

## GitHub Topics 建议 / Suggested topics

`dsh-plugin`、`deepseek-harness`、`dsh`、`markdown-editor`、`writing-tools`

## dsh-plugin.org 收录检查清单 / Listing checklist

- [x] 根目录 `package.json` 含 `dsh.bundle.patch`，`cordis.patch.yml` 在根目录
- [x] 安装后无需构建（`lib/` 已提交）
- [x] 中英文简介
- [x] 安装、更新、卸载命令
- [x] 截图
- [x] 许可证与第三方依赖说明
- [x] 权限与隐私说明
- [x] README 含收录授权句并链接 https://dsh-plugin.org/
- [ ] 创建并推送公开仓库 `chenzhao1221/draft-canvas-dsh`
- [ ] 设置 Topics
- [ ] 在干净环境用 `github:` 命令复测安装
- [ ] 在 https://dsh-plugin.org/submit 提交

以上发布动作均未执行。
