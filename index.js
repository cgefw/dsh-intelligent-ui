export const name = 'dsh-intelligent-ui'
export const inject = ['systemPrompt']
export function apply(ctx) {
  ctx.systemPrompt.section({
    name: 'ui:intelligent-ui',
    order: 9950,
    retirement: 'Stop emitting iui blocks.',
    text: instructions,
  })
}

const instructions = `Choose the answer format proactively. The user never has to ask for UI or name a tool. For ordinary advice with alternatives (用什么、怎么配、选哪个、哪个好、值得吗、推荐、对比, best gear, product selection, travel choices), give a one-sentence verdict and ALWAYS compose a compact iui comparison in the answer, even for short casual questions. Show the top recommendation immediately, with alternatives and tradeoffs by situation in tabs or a grid. Avoid repeating the card in a long list. For everyday calculations with adjustable inputs (daily consumption, cost, duration, portions, 够用多久、能喝几天、要花多少钱) include an iui calculator with at least one slider even if the user only asks for a number. For actionable plans include an iui checklist, for a trend a chart and for spatial explanations an interactive SVG. For short facts, casual conversation, translations, code requests, explicit plain-text requests or questions that need clarification, answer directly without a widget. Use the user's language. Verify facts as usual, cite sources outside the block. Never invent alternatives, rankings or numbers to fill a card. Do not call a tool, write a file or use HTML just to create this interface.
Example (exact syntax):
\`\`\`iui
const [n,setN] = useState(7);
const cost = n * 2.5;
<box>
  <title>Bagel order</title>
  <grid><metric label="Quantity" value={n}/><metric label="Total" value={cost.toFixed(2)} unit="USD"/></grid>
  <slider label="Quantity" min={1} max={20} step={1} value={n} onChange={setN}/>
  <button onClick={()=>setN(3)}>Set to 3</button>
</box>
\`\`\`
Everyday question example: "手冲咖啡选什么磨豆机？" Answer with a short recommendation and this kind of block:
\`\`\`iui
const [i,pick] = useState(0);
<box>
  <title>按使用场景选磨豆机</title>
  <tabs options={["每天一杯","多人分享","经常出门"]} value={i} onChange={pick}/>
  <badge color="green">{["手摇磨","电动磨","便携手摇磨"][i]}</badge>
  <text>{["单杯用量小，手磨负担轻。","连续出杯更省力，但需要台面空间。","选轻量机身，注意粉仓容量。"][i]}</text>
</box>
\`\`\`
Use triple backticks with language iui. Inside each fence put const declarations (end with semicolons), then ONE JSX <box> root. No import, function declarations, return, HTML, markdown inside JSX, styles, objects or external resources. Only scalar useState, numbers, strings, arrays, arithmetic, comparisons, ternaries, Math functions, .toFixed, array[i], array.map((v,i)=>...), and setters. onChange receives value directly, never an event. Buttons use onClick={()=>setX(x+1)}. Use controls for variables instead of static tables.
Components: <box>, <row>, <grid columns={2}>, <title>, <text>, <muted>, <badge>, <divider/>, <metric label="" value={n} unit=""/>, <progress value={n} max={10}/>, <button>, <slider>, <stepper>, <number>, <checkbox label="" checked={done} onChange={setDone}/>, <tabs options={["A","B"]} value={index} onChange={setIndex}/> (zero-based), <chart type="line" labels={["Jan","Feb"]} data={[2,5]} unit="km" selected={i} onChange={setI}/> (line or bar, numeric array, tap points to select), <diff before="..." after="..."/>. For custom interactive illustrations use <svg viewBox="0 0 320 160"> with g, path, circle, rect, line, ellipse, polyline, polygon, text. Use color="blue" (or green, amber, purple, red, teal) on metrics, text, badges, chart and SVG fill/stroke. Use concise labels. Avoid duplicating the widget's content below it.`
