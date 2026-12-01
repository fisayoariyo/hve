const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const root = path.resolve(__dirname, '..')
const findings = []
function visit(file) {
  for (const entry of fs.readdirSync(file, { withFileTypes: true })) {
    const full = path.join(file, entry.name)
    if (entry.isDirectory()) { visit(full); continue }
    if (!entry.name.endsWith('.tsx')) continue
    const source = ts.createSourceFile(full, fs.readFileSync(full, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    function walk(node) {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source)
        if (tag === 'button' || tag === 'HiveButton' || tag === 'Button') {
          const attrs = node.attributes.properties.map(p => p.name?.getText(source))
          if (!attrs.includes('onClick') && !attrs.includes('asChild') && !attrs.includes('disabled') && !node.getText(source).match(/type=["']submit["']/)) {
            findings.push(`${path.relative(root, full)}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1} ${node.getText(source).slice(0, 150).replace(/\s+/g, ' ')}`)
          }
        }
      }
      ts.forEachChild(node, walk)
    }
    walk(source)
  }
}
for (const folder of ['app', 'components']) visit(path.join(root, folder))
console.log(findings.join('\n'))
console.log(`\nPotential unbound buttons: ${findings.length}`)
