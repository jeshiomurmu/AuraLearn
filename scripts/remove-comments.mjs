import fs from 'fs';
import path from 'path';

const srcDir = path.join(process.cwd(), 'src');

function removeComments(content) {
  // Remove single-line comments (// ...) but preserve URLs
  // Only match // at start of line or after whitespace (not inside strings)
  let result = content.replace(/(^|\s)\/\/.*$/gm, (match, prefix) => {
    // Keep URLs (http://, https://, wss://, ws://)
    if (match.includes('://')) return match;
    // If it's just whitespace + comment, remove the comment but keep whitespace
    return prefix;
  });

  // Remove block comments (/* ... */) including JSDoc
  result = result.replace(/\/\*[\s\S]*?\*\//g, '');

  // Clean up extra blank lines left by comment removal
  result = result.replace(/\n{3,}/g, '\n\n');

  return result;
}

function removeCssComments(content) {
  // Remove CSS comments (/* ... */)
  let result = content.replace(/\/\*[\s\S]*?\*\//g, '');
  // Clean up extra blank lines
  result = result.replace(/\n{3,}/g, '\n\n');
  return result;
}

function processFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  let newContent = content;

  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.css' || ext === '.scss' || ext === '.sass') {
    newContent = removeCssComments(content);
  } else {
    newContent = removeComments(content);
  }

  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent, 'utf-8');
    console.log(`Processed: ${filePath}`);
    return true;
  }
  return false;
}

function walkDir(dir) {
  let count = 0;
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      count += walkDir(filePath);
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.css') || file.endsWith('.scss') || file.endsWith('.sass')) {
      if (processFile(filePath)) count++;
    }
  }

  return count;
}

const count = walkDir(srcDir);
console.log(`\nProcessed ${count} files.`);