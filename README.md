<div align="center">

# DSH Intelligent UI

**让 DeepSeek Harness 的回答可以直接操作。**

[![Release](https://img.shields.io/github/v/release/cgefw/dsh-intelligent-ui?color=387fee&label=release)](https://github.com/cgefw/dsh-intelligent-ui/releases/latest)
![DeepSeek Harness](https://img.shields.io/badge/DSH-0.3.0--rc.4-161b22)
![Desktop and Web](https://img.shields.io/badge/Desktop_%C2%B7_Web-React-148376)
[![MIT](https://img.shields.io/badge/license-MIT-65748b)](LICENSE)

[下载离线互动示例](https://github.com/cgefw/dsh-intelligent-ui/releases/download/v0.2.0/Intelligent-UI.html)　·　[快速安装](#安装)　·　[组件与语法](docs/protocol.md)　·　[English](README.en.md)

</div>

> 把 3 个贝果的配方换算成 7 个。如果临时想做 8 个呢？

拖一下滑块，面粉、水和盐的克数一起更新。点一下跑步曲线上的第 8 次，就能看到比第一次快了 150 秒。调整数值无需再等模型回复。

![六个由插件渲染的示例，包括跑步图、配方、手冲、文本对比、清单与轨道图](docs/preview.png)

*示例页使用插件的实际渲染器。下载上方 HTML 后用浏览器打开，可离线操作，无需密钥。*

## 安装

已在 macOS Apple Silicon 的 DeepSeek Harness Desktop 0.3.0-rc.4 上实测。安装前请先启动一次[官方客户端](https://www.deepseek.com/download/)，然后完全退出。

在 **Plugins → Add plugin** 粘贴下方地址，安装后重启。也可以直接使用下一段命令。

```text
github:cgefw/dsh-intelligent-ui#v0.2.0
```

```sh
dsh plugin --profile desktop add "github:cgefw/dsh-intelligent-ui#v0.2.0"
```

使用 DSH Web 时，把命令中的 `desktop` 换成 `web`。插件自带编译好的客户端。沿用 DSH 已配置的模型和凭据，插件本身无需 API Key。

## 日常问答会主动显示卡片

直接问「旅行拍风景，手机、微单和运动相机选哪个？」就可以。插件引导模型先给一句结论，再按拍摄场景组织选项。简单事实题仍可直接用一句话回答。

如果模型只给出带标签的推荐列表、比较表或 Markdown 任务清单，插件也会在回答下方尝试补上可切换的对照卡或可勾选的清单。它只读取这条回答的可见文字，保留原文，不再调用模型。旧会话也能使用。未命中结构、已有代码块或已生成 iui 时不会再添加。

## 试着问

新建会话，把下列任意一句发给模型。想更明确地指定渲染方式，可以补一句「请用 iui 交互卡片回答」。

| 想试什么 | 可以直接发送的问题 |
| --- | --- |
| 动态换算 | 3 个贝果需要 225 克面粉、135 克水和 6 克盐。用滑块调整数量，默认 7 个，并排列出三项用量。 |
| 选点联动 | 最近八次跑 5 公里用了 28.2、27.5、27.9、27.2、26.5、26.9、26.2、25.7 分钟。画个可点击的折线图，看每次比首次快了多少秒。 |
| 交互图解 | 用一个深色 SVG 画地月圆轨道，用 0 到 360 度的滑块控制月球位置，按 27.3 天一圈显示天数。 |
| 清单 | 做一个出发前清单，含备份照片、检查护照、下载地图。勾选时更新进度条。 |
| 文本差异 | 把「周二发布，邀请 30 人」和「周四发布，邀请 50 人」做成可切换原文、修订和对比的视图。 |

## 工作方式

1. **模型选择表达方式。** Host 插件注册一段格式说明。模型可以继续用 Markdown，也可以在回答中写一个或多个 `iui` 代码块。
2. **边生成边展示。** DSH 把代码块交给插件。解析器补全尚未闭合的布局标签，在完整控件到达后尝试渲染，保留已经操作过的值。
3. **本地交互。** 受限解释器计算数值和状态，React 绘制界面。用户点选图表、拖动滑块、切换条件时，插件不会发起模型请求。

灵感来自 OpenAI 的[工程文章](https://openai.com/index/how-we-built-intelligent-ui/)和[使用说明](https://help.openai.com/en/articles/20001598-intelligent-ui-in-chatgpt)。这是社区独立实现，使用 DSH 的 Markdown 插槽和客户端解释器，与 OpenAI、DeepSeek 无官方关联。

## 隐私与边界

- 模型请求仍经 DSH 发给你选择的提供商。插件不读取密钥、不添加遥测。数值和勾选状态按会话与回答暂存在当前窗口的 sessionStorage，关闭窗口后可能丢失，不会自动发回模型。
- 仅支持[列出的标签和表达式](docs/protocol.md)。不执行任意 JavaScript、HTML、网络请求或系统命令。该限制仅作用于交互代码块，DSH 自身的工具权限仍需单独管理。
- 生成质量取决于模型，较复杂的问题可能需要缩小范围。若看到源码，先确认插件已启用并开启新会话，再要求模型使用文档中的语法。无法解析的最终回答保留原代码块。图表和计算依赖输入，使用前请核实数据和公式。

## 开发与卸载

使用 Node.js 24.22.3+ 或 26.13.1+。构建时打包 Acorn 与 JSX 解析器，运行时复用 DSH 提供的 React。

```sh
npm ci
npm run build
npm test
npm run demo
```

打开生成的 `demo.html` 查看[六个示例](examples)。卸载前完全退出客户端，执行下方命令后重新打开。

```sh
dsh plugin --profile desktop remove dsh-intelligent-ui
```

[MIT](LICENSE) · [第三方许可](NOTICE) · [DeepSeek Harness 插件接口](https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/client/ui-chat)
