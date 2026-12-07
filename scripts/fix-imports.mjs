// Fix .ts imports to .js for Node.js ES modules compatibility
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function* walk(dir) {
  const files = await readdir(dir, { withFileTypes: true });
  for (const file of files) {
    const path = join(dir, file.name);
    if (file.isDirectory()) {
      if (file.name !== 'node_modules' && file.name !== 'dist' && file.name !== '.git') {
        yield* walk(path);
      }
    } else if (file.name.endsWith('.ts') || file.name.endsWith('.tsx')) {
      yield path;
    }
  }
}

let count = 0;
for await (const filePath of walk('.')) {
  let content = await readFile(filePath, 'utf8');
  const original = content;
  
  // Replace .ts imports with .js
  content = content.replace(/from\s+(['"])(\..+?)\.ts\1/g, 'from $1$2.js$1');
  content = content.replace(/import\s+(['"])(\..+?)\.ts\1/g, 'import $1$2.js$1');
  
  if (content !== original) {
    await writeFile(filePath, content, 'utf8');
    count++;
    console.log(`Fixed: ${filePath}`);
  }
}

console.log(`\n✓ Fixed ${count} files`);
