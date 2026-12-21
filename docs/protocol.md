# iui 语法速查

每个代码块拥有独立状态。先声明常量和状态，最后写一个 JSX 根节点。标签小写，属性使用双引号或花括号。声明以分号结尾。

```iui
const [n, setN] = useState(7);
<box>
  <title>面粉用量</title>
  <metric label="高筋面粉" value={n * 75} unit="克" color="blue"/>
  <slider label="贝果数量" value={n} min={1} max={20} step={1} onChange={setN}/>
</box>
```

## 组件

| 标签 | 输入与行为 |
| --- | --- |
| box / row / grid | 纵向、横向、网格。grid 的 columns 为 1–4，窄屏自动调整。 |
| title / text / muted / badge / divider | 标题、正文、辅助说明、标记和分隔线。 |
| table / row | 表头 headers 和每行的 cells 都是一维数组，列数必须相同，最多 12 列、100 行。可选 caption。见[动态表格](../examples/plans.iui)。 |
| flow / group / stage | stage 用 label 和可选 detail 描述节点，items 数组表示同层分支。group 为步骤分组，parallel={true} 表示并排展示同级带 label 的节点。每层最多 8 个分支，分组最多嵌套 3 层。见[流程图](../examples/flow.iui)。 |
| photos | topics 为一到三个英文公开主题的字面量数组，labels 指定对应的显示名。每块最多一个，作为根节点或根 box 的直接子节点。见[图片对比](../examples/photos.iui)。 |
| checklist / group | title 为清单标题，每组使用 label 和 items。自动合计，最多 100 项。见[分组清单](../examples/packing.iui)。 |
| metric / progress | 指标使用 label、value、unit。进度使用 value 和 max。 |
| slider / stepper / number | label、min、max、step、value、onChange。回调直接接收数字。 |
| checkbox / button | checked 和 onChange，或 onClick 调用单个状态更新函数。 |
| tabs | options 字符串数组，value 推荐使用从零开始的序号，onChange 接收所选值。 |
| chart | type 为 line 或 bar。data 为 1–120 个数字，labels 与数据对齐，selected 和 onChange 绑定序号。 |
| diff | before、after 两段纯文本，支持差异、原文、修改后三种模式。 |
| svg | viewBox 配合 g、circle、ellipse、rect、line、path、polyline、polygon、text、tspan、arrow 绘制图形。arrow 使用 x1、y1、x2、y2、stroke，箭头方向自动计算。见[光路图](../examples/lens.iui)。 |

颜色可使用 blue、green、amber、purple、red、teal 或十六进制色值。SVG 不加载远程资源。

配图仅在用户选择加载后请求 Wikimedia。每次查询优先用 Commons 搜索，失败后尝试英文维基百科条目中的 JPEG 文件。在内存中合并相同请求，最多存 40 组结果，10 分钟内可复用。每个客户端页面每分钟最多发起 15 次未缓存的主题查询。禁用后不再自动查询，已发送的请求无法收回。

## 表达式

- 常量支持标量和一维数组。状态初始值可为有限数值、布尔值或字符串。支持四则运算、比较、三元表达式、逻辑短路、模板字符串、数组下标、length、filter(Boolean) 和 map。
- 可使用 Math 的常用数值函数、PI、E、toFixed、toLocaleString、padStart，以及 Number、String、Boolean 转换。事件处理器支持直接传递 setter 或用箭头函数调用单个 setter。
- 不支持导入、循环语句、任意函数调用、对象属性遍历、DOM、网络、HTML 或自定义 CSS。输入限制为 24,000 个 UTF-16 码元，最多 360 个 JSX 元素，每轮计算最多 12,000 步。超出限制时回退到源代码。
- 暂存只覆盖数值、布尔状态和清单勾选。状态按 DSH 会话、消息、块位置与内容区分，依赖宿主的消息标记。浏览器存储不可用时仍可在当前组件内操作。

[更多可运行示例](../examples) · [返回首页](../README.md)
