# DSH Intelligent UI

[中文](README.md) · [Interactive demo](https://github.com/cgefw/dsh-intelligent-ui/releases/download/v0.4.0/Intelligent-UI.html) · [Examples](examples)

Interactive answers inside DeepSeek Harness. Select a point on a running chart, scale a recipe or move a moon around its orbit. The model composes the layout and formulas. Each subsequent interaction runs locally.

![Lens diagram, grouped checklist, live comparison and charts rendered by the plugin](docs/preview.png)

### Install

Start [DeepSeek Harness](https://www.deepseek.com/en/download/) once, then quit it completely. Run the following and reopen the app. Replace `desktop` with `web` for DSH Web.

```sh
dsh plugin --profile desktop add "github:cgefw/dsh-intelligent-ui#v0.4.0"
```

Start a new conversation and try “Three bagels take 225 g flour, 135 g water and 6 g salt. Give me an interactive slider to scale the batch. Start at seven.”

### Automatic answers

Ask an ordinary question. The model can put alternatives side by side, draw a grouped process, or show how changing an input affects the result. Plain Markdown stays intact. The renderer removes redundant buttons that select the same state as tabs. Small, compatible read-only selectors become comparison tables, including in existing messages. Start a new conversation to get the latest formatting guidance.

### Optional photos

For visual identification, the renderer can display Wikimedia Commons photos with attribution and links to their source pages. Choose a one-time lookup or enable automatic photos for this client. Disable them below any gallery. A lookup sends model-selected English topics to Wikimedia over the public internet, with an English Wikipedia fallback. A topic could include a private name. Leave this off for confidential work. A search match can be wrong. Ten of the eleven examples work offline.

### How it works

A prompt section teaches the model to mix Markdown with fenced `iui` blocks. DSH passes each block to a streaming client parser. An allowlisted AST interpreter computes local state and formulas, then React renders native chat controls. The client recovers incomplete tags and keeps edits as more tokens arrive. Unsupported completed blocks fall back to source.

Your configured DSH provider receives the usual model request, including the format instructions. The plugin does not collect credentials or send events to a server. Numeric and Boolean edits may survive a refresh in the current tab through sessionStorage. The model cannot access browser globals or run arbitrary JS through this interpreter. DSH tools and other plugins have their own permissions.

Tested on DSH Desktop 0.3.0-rc.4 for Apple Silicon. Output quality varies with the model. This independent implementation draws on [OpenAI’s engineering article](https://openai.com/index/how-we-built-intelligent-ui/). It is unaffiliated with OpenAI or DeepSeek.

### Build and test

Run `npm ci`, `npm run build`, `npm test` and `npm run demo` using Node 26.13.1. Open the resulting `demo.html` locally. To uninstall, quit DSH and run `dsh plugin --profile desktop remove dsh-intelligent-ui`.

[MIT + No Claude (MITNC-1.0)](LICENSE) · [Third-party notices](NOTICE)
