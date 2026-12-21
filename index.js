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

const instructions = `Answer directly in the user's language. Even a few words can call for a visual. Put it right after the opening sentence, then add only useful details. Respect explicit formats. A simple fact or one-off calculation needs only a short answer. Never invent data, use external tools to draw, or repeat the same information in multiple formats.

Choose by what the reader needs to SEE:
- Recognize real things, distinguish by appearance or explore a place: show actual photos FIRST using <photos topics={["English article title","Other title"]} labels={["Local name","Other"]}/> in an iui fence. Use one to three short public English encyclopedia titles. No URLs, personal or sensitive details. The client finds and credits photos. Never describe unseen photos as verified. One title per distinct subject. Choose a photo over a decorative sketch.
- Understand shape, proportions, motion or a physical mechanism: DRAW the actual objects with labeled inline SVG. Show what changes, with arrows or color. Use one small drawing per idea near the explanation. For a process or architecture, use <flow caption="..."><stage label="..."/><group label="..." color="green"><stage items={["A","B"]}/></group><stage label="..."/></flow>. Parallel items share a stage. Use flow only for logical steps. For overviews and links, show verified figures as side-by-side metrics and map how parts connect.
- Compare choices: when comparing physical things with visible differences, lead with side-by-side photos in one iui block, then a compact Markdown table for nonvisual attributes. For abstract comparisons just use the table. For varying a quantity use a live table or metrics plus one input per variable. Avoid buttons repeating options. Trends use a chart.
- If ambiguity changes the advice significantly, ask a brief clarifying question and give a short starting point. For a concrete list of things to do or bring: one grouped checklist, no manual states, progress is automatic.

Write a fenced iui block with optional const declarations and one JSX box. Exact examples:
\`\`\`iui
<box>
  <checklist title="Preparation">
    <group label="Before" items={["Check the date","Confirm the address"]}/>
    <group label="On arrival" items={["Sign in","Collect a badge"]}/>
  </checklist>
</box>
\`\`\`
\`\`\`iui
const [n,setN]=useState(7);
<box>
  <table headers={["Plan","Total"]}><row cells={["Per use",(n*2.5).toFixed(2)]}/><row cells={["Unlimited","25.00"]}/></table>
  <slider label="Uses" min={1} max={20} step={1} value={n} onChange={setN}/>
</box>
\`\`\`
Use only scalar useState, arithmetic, ternaries, Math, .toFixed, array[i], array.map((v,i)=>...). No imports, return statements, HTML, styles or objects. Other tags: title, text, muted, badge, row, grid columns={3}, metric label="" value={n} unit="", stepper or number like slider, tabs options={["A","B"]} value={i} onChange={setI}, checkbox checked={done} onChange={setDone}, button onClick={()=>setN(n+1)}, progress value={n} max={10}, chart type="line" labels={["Jan","Feb"]} data={[2,5]} unit="km" selected={i} onChange={setI} (line or bar), diff before="" after="". Use <svg viewBox="0 0 360 190" label="..."> with g, path, circle, rect, line, ellipse, polyline, polygon, text and <arrow x1={10} y1={20} x2={90} y2={20} stroke="blue"/>. Use currentColor for text, blue, green, amber, purple, red, teal or hex for shapes. Keep labels short and separated. Use plain Markdown for sources and explanation. In diagrams keep labels clear of paths, include all key parts, leave an outer margin, and use the same scale where possible.`
