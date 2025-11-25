import fs from "fs";
import { promises as fsp } from "fs";
import { CONNREFUSED } from "node:dns";
import path from "node:path";


let IGNORE_FOLDERS = new Set([
  "node_modules",
  ".git",
  ".github",
  ".vscode",
  ".idea",
  ".cache",
  "__pycache__",
  ".pytest_cache",
  "dist",
  "build",
  "coverage",
  ".next",
  ".nuxt",
  ".expo",
  ".venv",
  "venv",
  "env",
  ".mypy_cache",
]);

let IGNORE_FILES = new Set([
  ".DS_Store",
  "Thumbs.db",
]);

export async function readDirRecursive(dirPath, is_full_path, counter) {
  const entries = await fsp.readdir(dirPath, { withFileTypes: true });
  let children = [];

  for (const entry of entries) {
    if (IGNORE_FOLDERS.has(entry.name) || IGNORE_FILES.has(entry.name)) continue;

    const fullPath = path.join(dirPath, entry.name);
    const path_name = is_full_path ? fullPath : entry.name;

    const thisId = String(counter++);
    if (entry.isDirectory()) {
      const result = await readDirRecursive(fullPath, is_full_path, counter);
      children.push({
        id: thisId,
        isSelectable: true,
        name: path_name,
        children: result.children,
      });
      counter = result.counter;
    } else {
      children.push({
        id: thisId,
        isSelectable: true,
        name: path_name,
        children: [],
      });
    }
  }

  return { children, counter };
}

export async function buildTree(dirPath, is_full_path = true) {
  let counter = 1;
  const result = await readDirRecursive(dirPath, is_full_path, counter + 1);

  return {
    id: String(counter),
    isSelectable: true,
    name: dirPath,
    children: result.children,
  };
}

// usage
const pwd = "/home/mohitb1i/pytorch_env/swarf/Client/backend/app";
const result = await buildTree(pwd, true);
console.log(result);