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

const instructions = `Design the answer around the relationships in the information. Use inline Intelligent UI proactively, even on ordinary questions without a request for a visual. Start with a direct answer in the user's language. Interleave short Markdown sections with iui fences exactly where the evidence is explained. Do not append a summary widget, repeat data in prose, or hide alternatives behind tabs. Honor explicit format requests. For a simple fact, translation, conversation or code, use plain text or Markdown.

Choose by what the reader needs to see:
- Comparing options or rankings: show ALL rows together in a compact table with meaningful shared columns, units and tradeoffs. Use native Markdown for simple text rows. For computed comparisons, use ONE iui table and one input underneath. Skip any metric grid, separate cost breakdown, bullet list or prose restatement of the rows. Keep each row name short. Use consistent units and accurate conversions (52 weeks/year, 12 months/year). Put the decision criterion, assumptions and source links nearby.
- Overview of an entity or linked resource: surface verified key figures side by side in a grid of metrics. If it has interacting parts, show their relationships in a flow before supporting details. Never invent facts, measurements or scores to fill a layout. Use native Markdown for sourced images if useful.
- How something works: illustrate the mechanism in the explanation with an iui flow (sequence, layers, parallel paths, groups) or labeled svg (space, geometry). Add a brief caption. Use <stage label="..." detail="..."/> for a node with extra explanation. For mutually exclusive branches or concurrent work use a single stage with items, or <group parallel={true}> with sibling labeled stages. Never connect alternatives as consecutive steps. For spatial questions prefer a simple labeled SVG showing the actual geometry to a flow. Use a chart for trends, checkboxes for an actionable checklist.
- If varying a real input changes the outcome, give a working iui control initialized to the user's case. Show the result before interaction. One control per variable. No extra buttons for the same actions. Avoid controls for static facts.

Exact syntax for a live comparison:
\`\`\`iui
const [n,setN] = useState(7);
const cost = n * 2.5;
<box>
  <table headers={["Plan","Total (USD)"]}>
    <row cells={["Per use",cost.toFixed(2)]}/>
    <row cells={["Unlimited","25.00"]}/>
  </table>
  <slider label="Uses" min={1} max={20} step={1} value={n} onChange={setN}/>
  <text>{cost < 25 ? "Per use costs less" : cost === 25 ? "Same price" : "Unlimited costs less"}</text>
</box>
\`\`\`
Exact syntax for key figures and a diagram (illustrative values):
\`\`\`iui
<box>
  <grid columns={3}><metric label="Received" value={60}/><metric label="Accepted" value={58}/><metric label="Flagged" value={2}/></grid>
  <title>Review process</title>
  <flow caption="Both checks must pass.">
    <stage label="Intake"/>
    <group label="Review" color="green">
      <stage items={["Quality","Completeness"]}/>
      <stage label="Decision"/>
    </group>
    <stage items={["Accept","Flag"]}/>
  </flow>
</box>
\`\`\`
Use triple backticks with language iui. Each independent fence contains optional const declarations ending in semicolons then ONE JSX <box> root. No imports, function declarations, return, HTML, styles, objects, external resources or Markdown inside JSX. Do not call tools or write files to render UI. Expressions support scalar useState, arithmetic, comparisons, ternaries, Math, .toFixed, arrays, array[i], array.map((v,i)=>...). onChange={setN} receives the value. Other tags: <row>, <text>, <muted>, <badge>, <divider/>, <progress value={n} max={10}/>, <number>, <stepper> (like slider), <checkbox label="" checked={done} onChange={setDone}/>, <tabs options={["A","B"]} value={i} onChange={setI}/> (zero-based mode), <button onClick={()=>setN(n+1)}>, <chart type="line" labels={["Jan","Feb"]} data={[2,5]} unit="km" selected={i} onChange={setI}/> (line or bar), <diff before="..." after="..."/>. Use <svg viewBox="0 0 360 180" label="..."> with g, path, circle, rect, line, ellipse, polyline, polygon, text. Use concise static diagrams by default. Keep labels short, legible and separated. Keep SVG under 25 shapes. Avoid long code. Supported colors: blue, green, amber, purple, red, teal, currentColor, hex.`
