#!/usr/bin/env node
/**
 * Build check: verify all ES module imports in public/ can be resolved.
 * Fails if a page imports a module that doesn't exist in its folder or shared/.
 */

import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '..', 'public');

// Folders to check (the final serve locations, not the TypeScript output)
const CHECK_FOLDERS = ['readings', 'songs', 'rosary', 'shared'];

// Find all .js files in specific public/ subfolders
function findJsFiles(baseDir, folders, files = []) {
  for (const folder of folders) {
    const dir = join(baseDir, folder);
    if (!existsSync(dir)) continue;
    
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      const stat = statSync(path);
      if (stat.isDirectory()) {
        // Skip node_modules and hidden dirs
        if (!entry.startsWith('.') && entry !== 'node_modules') {
          findJsFilesRecursive(path, files);
        }
      } else if (entry.endsWith('.js')) {
        files.push(path);
      }
    }
  }
  return files;
}

function findJsFilesRecursive(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      if (!entry.startsWith('.') && entry !== 'node_modules') {
        findJsFilesRecursive(path, files);
      }
    } else if (entry.endsWith('.js')) {
      files.push(path);
    }
  }
  return files;
}

// Extract imports from a JS file
function extractImports(filePath) {
  const content = readFileSync(filePath, 'utf8');
  const imports = [];
  
  // Match: import ... from "..." or import ... from '...'
  const importRegex = /import\s+(?:[^'"]+\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    imports.push(match[1]);
  }
  
  return imports;
}

// Resolve an import path relative to the importing file
function resolveImport(importPath, importingFile) {
  const importingDir = dirname(importingFile);
  
  if (importPath.startsWith('/')) {
    // Absolute path from public root
    return join(publicDir, importPath);
  } else if (importPath.startsWith('./') || importPath.startsWith('../')) {
    // Relative path
    return resolve(importingDir, importPath);
  } else {
    // Bare specifier (node_modules or builtin) - skip
    return null;
  }
}

// Main check
let errors = 0;
const jsFiles = findJsFiles(publicDir, CHECK_FOLDERS);

for (const jsFile of jsFiles) {
  const imports = extractImports(jsFile);
  const relPath = jsFile.replace(publicDir, 'public');
  
  for (const importPath of imports) {
    const resolved = resolveImport(importPath, jsFile);
    
    if (resolved === null) {
      // Bare specifier, skip
      continue;
    }
    
    if (!existsSync(resolved)) {
      console.error(`ERROR: ${relPath}`);
      console.error(`  imports "${importPath}"`);
      console.error(`  but file not found: ${resolved.replace(publicDir, 'public')}`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`\n${errors} import error(s) found.`);
  process.exit(1);
} else {
  console.log(`✓ All imports in ${jsFiles.length} JS files are resolvable.`);
  process.exit(0);
}
