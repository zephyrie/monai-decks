// Report where each top-level binding in a TSX file is declared and referenced.
//
//   node tools/refs.mjs FILE              {"name": [line, ...], ...}           reference lines
//   node tools/refs.mjs FILE --positions  {"name": {"decl": [[s, e]], "refs": [[s, e, shorthand]]}}
//
// Used by tools/deckparts.py to find which helpers a page really uses, and by tools/import_course.py to rename
// bindings safely (character offsets; `shorthand` marks `{ name }` object properties, which must become
// `{ name: newName }`). It relies on Babel's scope analysis, so words in slide text or strings never count as
// references. TypeScript type names aren't bindings in Babel's scope and don't appear here.
// @babel/parser and @babel/traverse come with the Vite/React toolchain open-slide installs.
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';
import traverseModule from '@babel/traverse';

const traverse = traverseModule.default ?? traverseModule;
const code = readFileSync(process.argv[2], 'utf8');
const positions = process.argv.includes('--positions');
const ast = parse(code, { sourceType: 'module', plugins: ['typescript', 'jsx'] });
const out = {};
if (!positions) {
  // Names used but not declared in this file (a module using a support module's helpers, or kit components) count
  // too: tools/assemble.py resolves them across files.
  traverse(ast, {
    ReferencedIdentifier(p) {
      const name = p.node.name;
      if (p.isJSXIdentifier() && /^[a-z]/.test(name)) return; // intrinsic elements: <div>, <span>
      if (!p.scope.hasBinding(name)) (out[name] ??= []).push(p.node.loc.start.line);
    },
  });
}
traverse(ast, {
  Program(path) {
    for (const [name, binding] of Object.entries(path.scope.bindings)) {
      if (!positions) {
        out[name] = binding.referencePaths.map((p) => p.node.loc.start.line);
        continue;
      }
      const id = binding.identifier;
      out[name] = {
        decl: [[id.start, id.start + name.length]],
        refs: binding.referencePaths.map((p) => {
          const parent = p.parentPath;
          const shorthand = Boolean(parent && parent.isObjectProperty() && parent.node.shorthand && parent.node.value === p.node);
          return [p.node.start, p.node.end, shorthand];
        }),
      };
    }
    path.stop();
  },
});
process.stdout.write(JSON.stringify(out));
