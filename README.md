<div align="center">

# DSH Intelligent UI

**一句话提问，在 DeepSeek Harness 里看照片、读图解、操作清单。**

[![Release](https://img.shields.io/github/v/release/cgefw/dsh-intelligent-ui?color=387fee&label=release)](https://github.com/cgefw/dsh-intelligent-ui/releases/latest)
![DeepSeek Harness](https://img.shields.io/badge/DSH-0.3.0--rc.4-161b22)
![Desktop and Web](https://img.shields.io/badge/Desktop_%C2%B7_Web-React-148376)
[![MITNC-1.0](https://img.shields.io/badge/license-MITNC--1.0-65748b)](LICENSE)

[下载互动示例](https://github.com/cgefw/dsh-intelligent-ui/releases/download/v0.4.0/Intelligent-UI.html)　·　[快速安装](#安装)　·　[组件与语法](docs/protocol.md)　·　[English](README.en.md)

</div>

> 为什么凸透镜能聚光？

拖动焦距，观察光线交点如何移动。也可以勾选骑行清单、比较计费方式、查看两种实物的照片。所有操作都留在当前回答里。

![插件渲染的光路图、出行清单、动态比较和折线图](docs/preview.png)

*下载 HTML 后直接用浏览器打开。11 个示例共用插件的渲染器，其中 10 个可以离线使用。图片示例按需联网。*

## 安装

已在 macOS Apple Silicon 的 DeepSeek Harness Desktop 0.3.0-rc.4 上实测。安装前请先启动一次[官方客户端](https://www.deepseek.com/download/)，然后完全退出。

在 **Plugins → Add plugin** 粘贴下方地址，安装后重启。也可以直接使用下一段命令。

```text
github:cgefw/dsh-intelligent-ui#v0.4.0
```

```sh
dsh plugin --profile desktop add "github:cgefw/dsh-intelligent-ui#v0.4.0"
```

使用 DSH Web 时，把命令中的 `desktop` 换成 `web`。插件自带编译好的客户端。沿用 DSH 已配置的模型和凭据，插件本身无需 API Key。

## 模型如何选择呈现方式

插件把排版指引传给当前模型，由模型判断哪些信息放在一起更好理解。普通问题直接问即可。

| 读者需要做什么 | 回答里会看到什么 |
| --- | --- |
| 识别外观 | 一个主题可以展示多张照片，多个主题可以并排查看。图片下方标出作者与许可。 |
| 解释原理 | 在相应段落里画 SVG 示意图，用箭头、标注和颜色说明关系。 |
| 准备物品或任务 | 分组勾选，自动统计进度。 |
| 看清差异 | 同一张表列出选项和共同指标。可以试算时，输入和结果放在一起。 |
| 理解系统 | 关键指标并排展示，分组、并行步骤和结果之间自动连线。 |
| 探索变化 | 调整数量或条件，直接看图表、示意图和计算结果更新。 |
| 确认简单事实 | 一句话即可，不再给普通段落或列表追加卡片。 |

旧版 `iui` 卡片也会经过检查。切换同一选项的重复按钮会被移除。单组选择器只有文字和数字变化时，兼容的布局会展开成对照表。已有纯文字回答保持原样，生成新图需要重新提问。

## 图片从哪里来

首次显示照片组件时可以选 **仅本次加载** 或 **启用自动配图**。自动设置保存在当前客户端，可在图片下方关闭。桌面端和 Web 端单独设置。图片来自 [Wikimedia Commons](https://commons.wikimedia.org/)，点击可查看文件页、作者及许可。检索结果可能与描述不符，尤其是同名事物和外形相近的品种。

开启后，客户端会通过公网向 Wikimedia 发送模型写入照片组件的英文主题，按需查询英文维基百科的相关图片并加载缩略图。模型可能把对话里的名称用作关键词。处理私人信息或内部项目时建议保持关闭。插件限制查询格式和来源域名，无法判断一个英文词组是否敏感。

## 试着问

新建会话，像平时一样问。模型会自己选择排版，有时也会直接使用普通文字和表格。

| 想试什么 | 可以直接发送的问题 |
| --- | --- |
| 照片对比 | 帆船和皮划艇有什么区别？ |
| 自绘图解 | 为什么凸透镜能聚光？ |
| 分组清单 | 周末骑行带什么？ |
| 流程图 | 一封邮件从发出到送达经过哪些环节？ |
| 动态换算 | 3 个贝果需要 225 克面粉、135 克水和 6 克盐，换成 7 个呢？ |
| 趋势 | 六次训练跑了 3、4、4、6、5、7 公里，进展怎么样？ |

## 工作方式

1. **模型选择表达方式。** Host 插件注册一段格式说明。模型可以继续用 Markdown，也可以在回答中写一个或多个 `iui` 代码块。
2. **边生成边展示。** DSH 把代码块交给插件。解析器补全尚未闭合的布局标签，在完整控件到达后尝试渲染，保留已经操作过的值。
3. **本地交互。** 受限解释器计算数值和状态，React 绘制界面。用户点选图表、拖动滑块、切换条件时，插件不会发起模型请求。

灵感来自 OpenAI 的[工程文章](https://openai.com/index/how-we-built-intelligent-ui/)和[使用说明](https://help.openai.com/en/articles/20001598-intelligent-ui-in-chatgpt)。这是社区独立实现，使用 DSH 的 Markdown 插槽和客户端解释器，与 OpenAI、DeepSeek 无官方关联。

## 隐私与边界

- 模型请求仍经 DSH 发给你选择的提供商。插件不读取密钥、不添加遥测。数值和勾选状态按会话与回答暂存在当前窗口的 sessionStorage，关闭窗口后可能丢失，不会自动发回模型。
- 仅支持[列出的标签和表达式](docs/protocol.md)。表达式不能执行任意 JavaScript、HTML、网络请求或系统命令。只有独立的照片组件可以在启用后查询上述公开图源。该限制仅作用于交互代码块，DSH 自身的工具权限仍需单独管理。
- 生成质量取决于模型，较复杂的问题可能需要缩小范围。若看到源码，先确认插件已启用并开启新会话，再要求模型使用文档中的语法。无法解析的最终回答保留原代码块。图表和计算依赖输入，使用前请核实数据和公式。

## 开发与卸载

使用 Node.js 24.22.3+ 或 26.13.1+。构建时打包 Acorn 与 JSX 解析器，运行时复用 DSH 提供的 React。

```sh
npm ci
npm run build
npm test
npm run demo
```

打开生成的 `demo.html` 查看[全部示例](examples)。卸载前完全退出客户端，执行下方命令后重新打开。

```sh
dsh plugin --profile desktop remove dsh-intelligent-ui
```

[MIT + No Claude (MITNC-1.0)](LICENSE) · [第三方许可](NOTICE) · [DeepSeek Harness 插件接口](https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/client/ui-chat)
