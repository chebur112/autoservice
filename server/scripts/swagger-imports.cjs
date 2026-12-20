const path = require('node:path');
const ts = require('typescript');

exports.before = (_options, program) => (context) => (sourceFile) => {
  const rootDir = path.resolve(program.getCompilerOptions().rootDir);
  const sourceDir = path.dirname(sourceFile.fileName);

  function visit(node) {
    // Swagger can emit an absolute src path inside a generated identifier on Windows.
    if (ts.isIdentifier(node) && node.pos === -1 && node.text.includes('require(')) {
      const text = node.text.replace(/require\(("(?:[^"\\]|\\.)*")\)/g, (original, quoted) => {
        const target = JSON.parse(quoted);
        if (!path.isAbsolute(target)) {
          return original;
        }

        const fromRoot = path.relative(rootDir, target);
        if (fromRoot === '..' || fromRoot.startsWith('..' + path.sep) || path.isAbsolute(fromRoot)) {
          return original;
        }

        const relative = path.relative(sourceDir, target).split(path.sep).join('/');
        const specifier = relative.startsWith('.') ? relative : './' + relative;
        return 'require(' + JSON.stringify(specifier) + ')';
      });
      return context.factory.createIdentifier(text);
    }

    return ts.visitEachChild(node, visit, context);
  }

  return ts.visitNode(sourceFile, visit);
};
