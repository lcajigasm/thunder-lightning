# ⚡ Thunder Lightning

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · **简体中文**

**把当今主流邮件客户端（Superhuman、Spark、HEY、Gmail、Outlook、Apple Mail……）的功能带进 Thunderbird。** 您可以在附加组件的选项中开启或关闭每项功能，并对其进行详细配置。

Thunder Lightning 是一个 Thunderbird MailExtension（需要 Thunderbird 128 或更高版本，Manifest V3）。

界面提供 **11 种语言**：英语、西班牙语、法语、德语、意大利语、葡萄牙语、荷兰语、波兰语、俄语、日语和简体中文。默认跟随 Thunderbird 的语言，您可以在 *选项 › 常规 › 界面语言* 中更改。首次安装时，文件夹和标签名称以及示例片段也会以该语言创建。

网站：<https://lcajigasm.github.io/thunder-lightning/zh/>

<p align="center">
  <img src="docs/screenshots/zh/command-palette.png" alt="筛选推迟操作的命令面板" width="420">
  <img src="docs/screenshots/zh/message-ai-summary.png" alt="包含 AI 摘要、推迟、退订和跟踪器报告的邮件面板" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/zh/options.png" alt="选项页面：每项功能都可以关闭并进行配置" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/zh/packs.png" alt="预设包：让 Thunderbird 像 Gmail、Outlook、Apple Mail、HEY、Spark 等一样工作" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/zh/insights.png" alt="数据洞察：邮件数量、最忙时段、分类、主要发件人和回复时间" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/zh/ai-labels.png" alt="AI 标签：待回复、知悉、会议、营销和陌生推销，每个标签都说明含义和作用" width="860">
</p>

更多截图位于 [docs/screenshots](docs/screenshots)，每种翻译后的界面都有各自的文件夹（例如 [docs/screenshots/es](docs/screenshots/es) 或 [docs/screenshots/de](docs/screenshots/de)）。

## 功能

| 模块 | 作用 |
|---|---|
| **命令面板**（`Ctrl+Shift+L`） | 对所有操作进行模糊搜索，并可跳转到文件夹、按分类筛选以及查看最近操作。 |
| **推迟** | 将邮件隐藏到选定的时间。您可以选择预设、输入自然语言日期（“明天 9:30”、“周五”、“3 天后”），或在日历上选择。如果有人回复，邮件会提前回来，也可以移到某个文件夹或仅添加标签。 |
| **定时发送** | 在撰写窗口中安排邮件的发送时间。Thunderbird 关闭期间错过的发送可以补发、询问或跳过。 |
| **撤销发送** | 可配置的倒计时窗口，用于取消发送，并支持按收件人排除。 |
| **发送检查** | 在每封邮件发出前进行检查，类似 Outlook 的 MailTips：提到了附件却没有附加（支持 11 种语言）、主题或正文为空、收件人在您的组织之外、收件人过多（并提示改用密送）、您希望被警告的词语，以及遗留的占位符，如 `[NAME]` 或 `TODO`。您可以选择 *返回编辑* 或 *仍然发送*。 |
| **跟进提醒** | 如果 N 天内无人回复（可选仅计算工作日），则通知您、为邮件添加标签或标记，或起草一封提醒邮件（可选由 AI 撰写）。 |
| **快速步骤** | Outlook 风格的宏：一次点击或一个命令面板条目即可对所选邮件执行多个操作（标记已读、加星标、标签、分类、移动、复制、归档、移至回收站、推迟、静音、使用片段回复、转发、批准或屏蔽发件人）。内置四个，您也可以添加自己的。 |
| **会话静音** | Gmail 风格：已静音会话中的新回复会被标记为已读并归档（或移至回收站），永远不会进入收件箱。也可以在有邮件仅发给您时自动取消静音。 |
| **发送并归档** | 回复邮件时归档原邮件，类似 Gmail 的 *发送并归档* 或 Superhuman 的 *标记为完成*。默认关闭。 |
| **清理发件人** | 一次性归档、标记为已读或移至回收站所选发件人的所有邮件，并保留加星标的邮件。 |
| **自动清理** | 自动整理收件箱的规则，类似 Outlook 的 Sweep：例如 14 天后归档新闻简报，或 7 天后将通知标为已读。规则可按分类、发件人、主题、时间和已读状态匹配，运行前可先预览。 |
| **分栏收件箱** | 将邮件分为重要、新闻简报、通知、收据、日历以及您自己的分类。自定义分类可使用基于发件人、收件人、主题、邮件头或正则表达式的规则。 |
| **筛选器** | 首次来信的发件人需等待您的批准。您可以允许或屏蔽他们，并从“已发送”文件夹预先填充允许列表。 |
| **退订** | 一键退订（RFC 8058），支持通过 mailto 或打开网页，附带订阅仪表板和退订后的后续操作。 |
| **跟踪器检测** | 标出您打开的邮件中的跟踪像素和跟踪链接。 |
| **片段** | 带变量（`{{to.firstName}}`、`{{date+2d}}`、`{{ask:Time\|10:00}}`……）和快捷方式的模板。 |
| **数据洞察** | 本地统计：每日收发邮件数、最忙的时段和星期、按分类统计的邮件、主要发件人、收件人和域名，以及您的回复时间中位数。 |
| **智能通知** | 新邮件提醒，包含发件人照片或姓名首字母、邮件类型（🔴 需要您关注、👤 个人、📅 邀请、🛡 新发件人、🧾 收据、🔔 自动通知、📰 新闻简报、⚠️ 垃圾邮件，并给出原因：提问、有所请求、VIP……）以及节选或 AI 摘要。您可以选择哪些类型会提醒您，将集中到达的邮件合并为一条通知，并点击打开邮件。**免打扰时段**会在设定的时间段内（以及周末）暂缓提醒，允许 VIP 或紧急邮件通过，并在结束时显示一条汇总。开启期间它们会取代 Thunderbird 自带的提醒。 |
| **预设包** | 现成的配置，一键让 Thunderbird 像其他客户端一样工作：*速度和键盘*（Superhuman）、*Gmail*、*Outlook*、*Apple Mail*、*HEY*、*Spark*、*隐私优先*（Proton Mail、Tuta）和 *安静专注*。每个预设包都会更改 Thunderbird 自身和 Thunder Lightning 的设置；您可以先预览每项更改，并撤销最近一次预设包。 |
| **Thunderbird 设置** | 约 60 个 Thunderbird 自身的选项（布局、列表样式、密度、会话、标记为已读、回复位置、发送格式、新邮件提醒、远程内容、已读回执、垃圾邮件、归档……）集中在附加组件选项的一个页面中。 |
| **AI 助手** | 总结邮件和会话、建议快速回复、起草回复，以及改进、校对、缩短、更改语气或翻译您的文字，还可以提取任务。每条提示词都可以编辑。 |
| **AI 标签** | AI 会阅读每封新邮件，并为其贴上您的某个标签：内置 *待回复*、*知悉*、*会议*、*营销* 和 *陌生推销*。您可以自行编写标签，并说明每个标签的适用场景，还可以选择标签是否同时将邮件标记为已读或归档。默认关闭。除非您允许云端提供商，否则新邮件只会由设备端的 Apple Intelligence 或 Ollama 贴标签。您也可以通过上下文菜单或命令面板，为所选邮件或本周收件箱贴标签。 |

还有一个 **仪表板**，包含已推迟、已计划、跟进、订阅、筛选器、已静音、清理和数据洞察等标签页，一个 **键盘快捷键编辑器**，以及设置的 **导入/导出**。每项功能都有各自的开关，选项页面中共有约 300 项设置（包括 Thunderbird 自身的设置）。

### 性能

多项功能会在几毫秒内处理同一封新邮件。邮件头、正文和您自己的地址保存在短期的小型缓存中，因此每封新邮件只会被读取一次，而不是每项功能各读一次；并且只会加载当前所用语言的词典。

## 安装

- **从 GitHub 安装，并通过 GitHub 自动更新：** 从[最新发布版本](../../releases/latest)下载 `thunder-lightning-<version>.xpi`。在 Thunderbird 中打开 *附加组件和主题* → ⚙️ → *从文件安装附加组件…*

  > **从 GitHub 下载的版本会通过 GitHub 自行更新。** Thunderbird 大约每天检查一次最新的 GitHub 发布版本，并自动安装新版本。要立即检查，请打开 *附加组件和主题* → ⚙️ → *检查更新*。

  不会自行更新的副本：取自 1.5.0 及更早发布版本的 `-atn.xpi`（该构建仅用于 addons.thunderbird.net），以及 1.3.1 及更早的版本。如果你使用的是其中之一，请手动安装一次 GitHub 上的 `.xpi`，此后它就会自行保持更新。
- **从 addons.thunderbird.net**（上架后）：搜索“Thunder Lightning”。该副本通过 addons.thunderbird.net 获取更新。

### AI 提供商（可选；AI 默认关闭）

- **Claude（Anthropic API）：** 在选项中粘贴您的 API 密钥。默认模型为 `claude-opus-5-5`，您可以更改。
- **Ollama：** 设置服务器 URL（默认为 `http://localhost:11434`），然后在选项中授予主机权限。
- **Apple Intelligence（macOS 26+，Apple 芯片）：** 通过一个小型本机辅助程序，使用 FoundationModels 在设备端运行：

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  要移除它，请运行 `sh native/apple-intelligence/uninstall.sh`。Apple 只允许持有 Apple 授权的已签名应用使用 Private Cloud Compute，因此该辅助程序使用设备端模型。

### 预设包和 Thunderbird 设置

WebExtension 无法更改 Thunderbird 自身的首选项，因此 Thunder Lightning 包含一个小型 **experiment API**（`extension/experiments/tlPrefs/`），它只读写一份固定允许列表中的首选项，不涉及其他内容。该允许列表与 `extension/modules/tbprefs-catalog.js` 中的目录一致（有测试检查）。由于该附加组件包含 experiment，安装时 Thunderbird 会请求完全访问权限。

应用预设包时会保存它所更改的每个值的快照；*选项 › 预设包 › 撤销* 可将它们恢复。*选项 › Thunderbird 设置 › 恢复 Thunderbird 默认值* 会重置目录中的每个首选项。被管理员锁定的首选项永远不会被更改。部分更改（例如新文件夹的会话显示）仅适用于之后打开的文件夹，或在重启后生效。

## 开发

```bash
npm ci
npm test             # unit + integration tests (mocked Thunderbird APIs)
npm run lint         # web-ext lint (on a copy without experiment_apis) + experiment checks
npm run build        # rebuilds vendor/anthropic.mjs, runs the tests and creates dist/*.xpi and dist/updates.json
```

- CI：[.github/workflows/ci.yml](.github/workflows/ci.yml) 会在每个拉取请求和每次推送到 `main` 时运行 lint、测试（Node 24 和 26）、内置 SDK 的可复现性检查以及打包。
- `extension/`：附加组件（MV3）。所有设置和选项页面均由一个架构文件 `extension/modules/settings-schema.js` 生成。
- `extension/modules/packs.js`：预设包。`extension/modules/tbprefs-catalog.js`：选项中显示的 Thunderbird 首选项，必须与 `extension/experiments/tlPrefs/implementation.js` 中的 `ALLOWED` 列表一致。
- `extension/vendor/anthropic.mjs`：官方 `@anthropic-ai/sdk`，使用 esbuild 打包且未压缩（参见 [docs/ATN.md](docs/ATN.md)）。
- `tests/preview/`：在普通浏览器中预览每个界面页面，使用模拟的 Thunderbird。运行 `python3 -m http.server 8765` 并打开 `/tests/preview/`。
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`：英文源字符串，每种语言一个词典（es、fr、de、it、pt、nl、pl、ru、ja、zh），按需加载。`<lang>-defaults.js` 保存本地化的文件夹和标签名称以及示例片段。如果任何语言缺少某个字符串的翻译，或翻译丢失了 `{placeholder}`，`tests/i18n-coverage.test.js` 就会失败。
- `scripts/screenshots.mjs`：使用无头 Chrome 从预览重新生成 `docs/screenshots/`（`node scripts/screenshots.mjs`，或使用 `--lang=de` 生成 `docs/screenshots/de/`）。
- `docs/`：网站（GitHub Pages），每种语言一个页面（`docs/index.html`、`docs/<lang>/index.html`）。
- `docs/RESEARCH.md`：最初的调研以及每个模块的定义。

### 发布

1. 在 `extension/manifest.json`、`package.json` 和 `package-lock.json` 中提升版本号，并合并到 `main`。
2. 发布一个 GitHub release，其标签为该版本号（`v1.3.0` 或 `1.3.0`）。
3. [Release 工作流](.github/workflows/release.yml) 会检查标签与版本号是否一致，运行 lint 和测试，构建以下文件并附加到该 release：
   - `thunder-lightning-<version>.xpi`：GitHub 版本，也是发布版本中唯一的 `.xpi`。其清单会获得一个指向 `releases/latest/download/updates.json` 的 `update_url`，因此安装后会通过 GitHub 自行更新。
   - `updates.json`：这些安装所读取的更新清单（版本、下载链接和 `.xpi` 的 SHA-256 哈希）。由于它是从*最新* release 读取的，如果希望某个发布版本送达这些安装，请不要将其标记为预发布版本或草稿。
   - `thunder-lightning-<version>-atn-submission.zip`：要上传到 addons.thunderbird.net 的内容，即 `-atn.xpi`（不含 `update_url` 的同一附加组件）和供审核人员使用的源代码归档。它们被打包成 zip，以免有人误装 `-atn.xpi`，因为该构建永远不会自行更新。

   要重建现有 release 的文件，请在 *Actions* 标签页中使用其标签手动运行该工作流。

## 隐私

一切都在本地运行。只有当**您**启用使用云端提供商的 AI 助手时，邮件内容才会发送到外部服务。默认情况下，附加组件在这样做之前会请求确认。参见 [PRIVACY.md](PRIVACY.md)。

## 许可证

[MPL-2.0](LICENSE)
