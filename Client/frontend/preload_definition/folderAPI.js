import { dialog } from "electron";
import fs from "fs";
import { promises as fsp } from "fs";
import { count } from "node:console";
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

export async function readDirRecursive(dirPath, counter) {
  const entries = await fsp.readdir(dirPath, { withFileTypes: true });
  let children = [];

  for (const entry of entries) {
    if (IGNORE_FOLDERS.has(entry.name) || IGNORE_FILES.has(entry.name)) continue;

    const path_name = path.join(dirPath, entry.name)

    const thisId = String(counter++);
    if (entry.isDirectory()) {
      const result = await readDirRecursive(path_name, counter);
      children.push({
        id: thisId,
        isSelectable: true,
        name: path.basename(path_name),
        children: result.children,
        path: path_name
      });
      counter = result.counter;
    } else {
      children.push({
        id: thisId,
        isSelectable: true,
        name: path.basename(path_name),
        children: [],
        path: path_name
      });
    }
  }

  return { children, counter };
}

export async function buildTree(dirPath) {
  let counter = 1;
  const result = await readDirRecursive(dirPath, counter + 1);

  return {
    id: String(counter),
    isSelectable: true,
    name: path.basename(dirPath),
    children: result.children,
    path: dirPath
  };
}

export async function open_folder() {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ["openDirectory"],
  });
  if (canceled || !filePaths[0]) return null;

  const dirPath = filePaths[0];
  const tree = await buildTree(dirPath);

  return { content: tree, file_location: dirPath };
}


export async function read_dir_content(event, folder_path) {
  const file_paths = [];

  const file_contents = {};

  async function in_read_dir(current_path) {
    const items = fs.readdirSync(current_path);

    for (const item of items) {
      if (IGNORE_FOLDERS.has(item) || IGNORE_FILES.has(item)) {
        continue;
      }

      const item_path = path.join(current_path, item);
      const stat = fs.statSync(item_path);

      if (stat.isFile()) {
        file_paths.push(item_path);
        var file_content = await fsp.readFile(item_path, "utf-8");
        const extension = path.extname(item_path);
        file_contents[item_path] = [file_content, extension];
      } else if (stat.isDirectory()) {
        await in_read_dir(item_path);
      }
    }
  }

  await in_read_dir(folder_path);
  return file_contents;
}

