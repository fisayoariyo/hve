const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const referencePath = path.resolve(root, '../../Communitiesi Prototype (1).html');
const html = fs.readFileSync(referencePath, 'utf8');
const scriptStart = html.indexOf('<script>') + 8;
const js = html.slice(scriptStart, html.indexOf('</script>', scriptStart));
const source = ts.createSourceFile('reference.js', js, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const line = node => html.slice(0, scriptStart + node.getStart(source)).split('\n').length;
const objects = new Map(), handlers = [], listeners = [], functions = [];
const statePaths = new Set();
function register(name, object) {
  if (!objects.has(name)) objects.set(name, new Map());
  for (const property of object.properties) {
    if (!property.name) continue;
    const key = property.name.getText(source).replace(/^['"]|['"]$/g, '');
    objects.get(name).set(key, { key, line: line(property), code: property.getText(source) });
  }
}
function visit(node) {
  if (ts.isVariableDeclaration(node) && node.initializer && ts.isObjectLiteralExpression(node.initializer)) register(node.name.getText(source), node.initializer);
  if (ts.isCallExpression(node) && node.expression.getText(source) === 'Object.assign' && node.arguments[1] && ts.isObjectLiteralExpression(node.arguments[1])) register(node.arguments[0].getText(source), node.arguments[1]);
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(node.left)) {
    const group = node.left.expression.getText(source);
    if (['SCREENS', 'SHEETS', 'XA', 'JA', 'CPA', 'FSA', 'NETA', 'TKA'].includes(group)) {
      if (!objects.has(group)) objects.set(group, new Map());
      const key = node.left.name.text;
      objects.get(group).set(key, { key, line: line(node), code: node.right.getText(source) });
    }
  }
  if (ts.isCaseClause(node) && ts.isStringLiteral(node.expression)) {
    let code = node.statements.map(s => s.getText(source)).join('\n');
    if (!code) {
      const clauses = node.parent.clauses, index = clauses.indexOf(node);
      for (let i = index + 1; i < clauses.length && !code; i++) code = clauses[i].statements.map(s => s.getText(source)).join('\n');
    }
    handlers.push({ key: node.expression.text, line: line(node), code, group: 'delegated switch' });
  }
  if (ts.isCallExpression(node) && /\.addEventListener$/.test(node.expression.getText(source))) listeners.push({ key: node.arguments[0]?.getText(source), line: line(node), code: node.getText(source) });
  if (ts.isFunctionDeclaration(node)) functions.push({ key: node.name?.text, line: line(node), code: node.getText(source) });
  if (ts.isPropertyAccessExpression(node) && /^S\./.test(node.getText(source))) statePaths.add(node.getText(source));
  ts.forEachChild(node, visit);
}
visit(source);
for (const group of ['XA', 'JA', 'CPA', 'FSA', 'NETA', 'TKA']) for (const item of objects.get(group)?.values() || []) handlers.push({ ...item, group });
const screens = [...objects.get('SCREENS').values()];
const sheets = [...objects.get('SHEETS').values()];
const nativeControls = [], nativeStates = [];
function readReact(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { readReact(file); continue; }
    if (!/\.(tsx?|jsx?)$/.test(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const relative = path.relative(root, file).replaceAll('\\', '/');
    function scan(n) {
      if (ts.isJsxAttribute(n) && /^(onClick|onChange|onSubmit|onKeyDown|href)$/.test(n.name.getText(tree))) {
        const opening = n.parent.parent;
        const element = opening.parent;
        nativeControls.push({ file: relative, line: tree.getLineAndCharacterOfPosition(n.getStart(tree)).line + 1, event: n.name.getText(tree), code: n.initializer?.getText(tree) || '', element: element.getText(tree).slice(0, 1800) });
      }
      if (ts.isCallExpression(n) && /^(useState|useReducer)$/.test(n.expression.getText(tree))) nativeStates.push({ file: relative, line: tree.getLineAndCharacterOfPosition(n.getStart(tree)).line + 1, code: n.parent.getText(tree) });
      ts.forEachChild(n, scan);
    }
    scan(tree);
  }
}
for (const dir of ['app', 'components', 'lib']) readReact(path.join(root, dir));
function controls(code) {
  return [...code.matchAll(/data-(act|go|sheet|toast|menu|xt|tht|thc|thr|thx|xsel|xx|xn)="([^"]*)"/g)].map(m => ({ type: m[1], value: m[2] }));
}
function effects(code) {
  const routes = [...code.matchAll(/\b(?:go|back|xTop)\(([^\n;]{1,130}?)\)/g)].map(m => m[0]);
  const states = [...new Set([...code.matchAll(/\b(?:S|X|T|J)\.[\w.]+/g)].map(m => m[0]))];
  const feedback = [...code.matchAll(/\btoast\(([^\n;]+?)\)/g)].map(m => m[0]);
  return { routes: [...new Set(routes)], states, feedback };
}
const routeMap = {
  home:'/home',store:'/store',live:'/live',library:'/library',me:'/profile',fwallet:'/wallet',cal:'/events',mytix:'/tickets',
  dash:'/dashboard',create:'/dashboard/create',products:'/dashboard/store',newprod:'/dashboard/store',builder:'/dashboard/store?new=masterclass',
  members:'/dashboard/memberships',cmembers:'/dashboard/members',cinbox:'/dashboard/inbox',studio:'/dashboard/live',wallet:'/dashboard/wallet',
  email:'/dashboard/marketing',theme:'/dashboard/branding',csettings:'/dashboard/settings',cscouts:'/dashboard/scouts',canalytics:'/dashboard/analytics',cevents:'/dashboard/events',
  jenny:'/dashboard/jenny',jchat:'/dashboard/jenny',admin:'/admin',kyc:'/admin/verification',payouts:'/admin/payouts',disputes:'/admin/disputes',reports:'/admin/reports',
  vhome:'/welcome',vdisc:'/discover',discover:'/discover',vlogin:'/login',auth:'/register',onboard:'/onboarding/artiste'
};
const gaps = [
 ['Role switch','Fan, Creator, Admin and Scout select distinct navigation and home screens.','Top role selector and prototype switch are wired; browser parity check remains.'],
 ['Phone / Desktop','Narrow width fills the frame; desktop framing applies to creator and admin.','Prototype frame and routed layouts are responsive; exact visual breakpoints need browser review.'],
 ['Dark mode','Dark toggle recolours the prototype and preserves its setting.','next-themes drives routed pages and prototype palette; check every surface visually.'],
 ['Guest','Guest ownership and tier are stashed; gated actions ask for an account.','Shared provider gates major actions; real login and demo code login remain separate.'],
 ['Offline','Offline banner and action fallback appear across views.','Shared flag and banners exist; local creator actions display an offline message.'],
 ['Empty','Empty preview hides example data without deleting saved data.','Shared flag covers prototype and routed screens; some builder pages keep a creation form.'],
 ['Reset','Reset removes demo keys and reloads the initial mock state.','Prototype, creator, admin and ticket storage keys are cleared.'],
 ['Screen navigation','HTML screen go() sets the hash and has contextual Back controls.','React routes and hash selection work; browser history now retains prototype screen changes.'],
 ['Checkout Back','Checkout Back steps through its form stages without leaving checkout.','React checkout has matching stages and local validation.'],
 ['Player / class Back','Detail views use contextual return destinations.','Some React detail links still return to a fixed parent; verify each origin.'],
 ['State across screens','The HTML stores one state tree and lazy screen state.','Shared prototype state plus creator-specific local stores persist many flows; remaining cross-view data alignment requires review.'],
 ['Reference limitations','Some HTML controls only show a toast and the search handler is empty.','The audit lists their handlers; React no-op controls should provide visible feedback.']
];const esc = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const detail = (title, code) => `<details><summary>${esc(title)}</summary><pre>${esc(code)}</pre></details>`;
const table = (heads, rows) => `<table><thead><tr>${heads.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const list = values => values.length ? values.map(v=>`<code>${esc(v)}</code>`).join('<br>') : '—';
const backFunctions = functions.filter(f=>['go','fromHash','xSave','xLoad','vBefore','vStash','vRestore','xAfter','tkKeep','coKeep'].includes(f.key));
const report = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hive — HTML to React interaction map</title><style>
body{font:15px/1.5 system-ui;margin:0;color:#172033;background:#f6f8fc}header,main{max-width:1400px;margin:auto;padding:24px}header{background:#10223c;color:white;max-width:none}h1{margin:0}h2{margin-top:36px}input{padding:12px;width:min(620px,90%);font:inherit;border:1px solid #ccd4e0;border-radius:8px}table{border-collapse:collapse;width:100%;background:white}td,th{text-align:left;padding:12px;border:1px solid #dde2ea;vertical-align:top}th{background:#e9eff8}code{overflow-wrap:anywhere;font-size:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;max-height:440px;overflow:auto}summary{cursor:pointer;color:#1759a0}nav{display:flex;flex-wrap:wrap;gap:15px;margin:20px 0}a{color:#1759a0}.note{padding:16px;background:#fff4d9;border-radius:8px}.scroll{overflow:auto}tr[hidden]{display:none}@media(max-width:760px){header,main{padding:16px}td,th{padding:8px}h1{font-size:24px}}
</style><header><h1>HTML → React interaction map</h1><p>Reference: Communitiesi Prototype (1).html · 30 November 2026 · pre-change audit</p></header><main>
<p><b>${screens.length} screen keys · ${sheets.length} sheet keys · ${handlers.length} handler definitions · ${nativeControls.length} React event/link bindings.</b></p>
<p class="note">Source-based audit, not a claim that every flow has passed browser testing. Screen overrides use the last definition found. Dynamic template expressions are preserved rather than guessed. The handler and listener code below is the exact reference behavior. “Candidate route” indicates conceptual correspondence, not verified parity. The newly supplied HTML was read and matched the existing local reference after newline normalization.</p>
<input id="q" type="search" aria-label="Filter the interaction map" placeholder="Search a screen, button, handler, state key or React file…"><nav>${['gaps','screens','handlers','sheets','state','back','listeners','react','tests'].map(id=>`<a href="#${id}">${id}</a>`).join('')}</nav>
<h2 id="gaps">Expected behavior versus current React</h2>${table(['Flow','HTML specification','React before changes'],gaps.map(r=>r.map(esc)))}
<h2 id="screens">Every screen and its buttons</h2><div class="scroll">${table(['Screen / reference line','Candidate React route','Controls and expected destinations','Return navigation / state'],screens.map(s=>{const e=effects(s.code);return [`<b>${esc(s.key)}</b><br>line ${s.line}`,esc(routeMap[s.key]||'No direct route mapping established'),list(controls(s.code).map(c=>`${c.type}: ${c.value}`))+detail('Full screen specification',s.code),list(e.routes)+detail('State read or written',e.states.join('\n'))]}))}</div>
<h2 id="handlers">Every action handler</h2>${table(['Button action','State and navigation','Exact effect, validation and feedback'],handlers.map(h=>{const e=effects(h.code);return [`<b>${esc(h.key)}</b><br>${esc(h.group)} · line ${h.line}`,list(e.routes)+detail('State paths',e.states.join('\n')),list(e.feedback)+detail('Read handler',h.code)]}))}
<h2 id="sheets">Sheets, drawers and dialogs</h2>${table(['Sheet / line','Buttons','Specification'],sheets.map(s=>[esc(s.key)+' · '+s.line,list(controls(s.code).map(c=>`${c.type}: ${c.value}`)),detail('Read sheet',s.code)]))}
<h2 id="state">Existing state inventory</h2><p>Initial S keys: ${list([...objects.get('S').keys()])}</p>${detail('All S paths referenced in source', [...statePaths].sort().join('\n'))}${detail('Current React component-local states',nativeStates.map(s=>`${s.file}:${s.line}\n${s.code}`).join('\n\n'))}
<h2 id="back">Back, hashes and persistence</h2><p>The HTML uses replaceState, not pushState. Its &lt; buttons have explicit destinations or step transitions. Browser Back is therefore not equivalent to clicking &lt;.</p>${backFunctions.map(f=>detail(f.key+' · line '+f.line,f.code)).join('')}
<h2 id="listeners">Generic buttons and form-control dispatch</h2><p>Includes data-go (screen), data-sheet (modal), data-toast (feedback), data-menu (drawer), input/change handlers and keyboard behavior.</p>${listeners.map(l=>detail(l.key+' listener · line '+l.line,l.code)).join('')}
<h2 id="react">Every current React binding</h2>${table(['File / line','Event','Current behavior'],nativeControls.map(c=>[esc(c.file)+':'+c.line,esc(c.event),detail(c.code,c.element)]))}
<h2 id="tests">Required parity test matrix</h2><p>For every changed flow: test a narrow phone viewport (390×844), phone preview on a wide viewport, creator/admin desktop above 900px, and a 760px breakpoint. Repeat in light/dark, guest/signed-in demo, populated/empty, and online/offline. Change data → navigate away/back → refresh → Reset → confirm baseline data and cleared unsaved edits. Verify Escape, backdrop close, validation errors and browser hash separately from in-app Back.</p>
${table(['Flow','Test'],[['Navigation','Switch Fan/Creator/Admin/Scout; verify distinct nav and home screen. Open detail from two origins and check Back.'],['Fan','Vote once; confirm XP once. Gift with sufficient/insufficient coins. Buy → library. Complete lesson → progress. RSVP → ticket → transfer/refund.'],['Creator','Create post/product/course; revisit lists. Start/end studio. Save/send broadcast. Change merch price. Exercise all six Jenny prompts.'],['Theme','Change colours/font/layout/CSS; preview home/live/email/certificate. Undo/redo, publish, navigate, reset.'],['Admin','Approve/reject KYC; release/hold payout; resolve dispute/report; revisit and reset.'],['Global previews','Enable Empty and Offline without deleting data. Guest gates account actions. Reset restores all stores and local component edits.']].map(r=>r.map(esc)))}
<p>Generated by scripts/prototype-audit.cjs. No original HTML controls or demo keys were changed by this audit.</p></main><script>document.getElementById('q').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('tbody tr').forEach(r=>r.hidden=q&&!r.textContent.toLowerCase().includes(q))})</script></html>`;
const out = path.resolve(root, '../../Hive_Interaction_Map.html');
fs.writeFileSync(out, report);
console.log(JSON.stringify({ report: out, screens: screens.length, sheets: sheets.length, handlers: handlers.length, reactBindings: nativeControls.length, stateKeys: objects.get('S').size }));
