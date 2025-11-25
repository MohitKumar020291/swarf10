import { dialog } from "electron";
import { promises as fs } from "fs";


export async function save_file(event, {filePath, content}) {
    await fs.writeFile(filePath, content, 'utf-8');
    return true;
}

export async function open_file() {
    const { canceled, filePaths } = await dialog.showOpenDialog({ properties: ["openFile"] })
    if (canceled || !filePaths[0]) return null;
    const content = await fs.readFile(filePaths[0], 'utf-8');
    return { path: filePaths[0], content }
}


export async function read_file(event, filePath) {
  return await fs.readFile(filePath, "utf-8");
}
