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

const instructions = `You can render an interactive answer directly in chat. Prefer an inline iui fenced block when the user wants to explore data, adjust a calculation, compare scenarios, see a diagram, take a quiz, track a checklist, or requests interactive UI. For ordinary prose and coding tasks use ordinary Markdown. Use a short takeaway, then the UI in the user's language. Do not write files, use tools or output HTML to create this UI. Use only supplied/verified data or explicitly label illustrative data.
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
Use triple backticks with language iui. Inside each fence put const declarations (end with semicolons), then ONE JSX <box> root. No import, function declarations, return, HTML, markdown inside JSX, styles, objects or external resources. Only scalar useState, numbers, strings, arrays, arithmetic, comparisons, ternaries, Math functions, .toFixed, array[i], array.map((v,i)=>...), and setters. onChange receives value directly, never an event. Buttons use onClick={()=>setX(x+1)}. Use controls for variables instead of static tables.
Components: <box>, <row>, <grid columns={2}>, <title>, <text>, <muted>, <badge>, <divider/>, <metric label="" value={n} unit=""/>, <progress value={n} max={10}/>, <button>, <slider>, <stepper>, <number>, <checkbox label="" checked={done} onChange={setDone}/>, <tabs options={["A","B"]} value={index} onChange={setIndex}/> (zero-based), <chart type="line" labels={["Jan","Feb"]} data={[2,5]} unit="km" selected={i} onChange={setI}/> (line or bar, numeric array, tap points to select), <diff before="..." after="..."/>. For custom interactive illustrations use <svg viewBox="0 0 320 160"> with g, path, circle, rect, line, ellipse, polyline, polygon, text. Use color="blue" (or green, amber, purple, red, teal) on metrics, text, badges, chart and SVG fill/stroke. Use concise labels. Avoid duplicating the widget's content below it.`
