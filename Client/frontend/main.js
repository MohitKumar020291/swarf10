import electron from "electron";
import {globalShortcut } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { save_file, open_file, read_file } from "./preload_definition/fileAPI.js";
import { open_folder, read_dir_content, readDirRecursive, buildTree } from "./preload_definition/folderAPI.js";
import { get_memory, save_collection_name } from "./preload_definition/elecAPI.js";
import { saveSes, loadSes, clearSes } from "./preload_definition/sesAPI.js"

const { app, BrowserWindow, ipcMain } = electron;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


dotenv.config();

let win;
let darkMode = false;

const createWindow = () => {
    win = new BrowserWindow({
        width: 800,
        height: 800,
        webPreferences: { 
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            webSecurity: true
        }
    });
    win.loadURL('http://localhost:3000')
}


app.whenReady()
    .then(() => {
        createWindow();

        globalShortcut.register('Alt+Left', () => {
            if (win && win.webContents.canGoBack()) {
                win.webContents.goBack();
            }
        });

        globalShortcut.register('Alt+Right', () => {
            if (win && win.webContents.canGoForward()) {
                win.webContents.goForward();
            }
        });

        // fileAPI
        ipcMain.handle('open-file', open_file);
        ipcMain.handle("read-file", read_file);
        ipcMain.handle('save-file', save_file);
        // folderAPI
        ipcMain.handle('open-folder', open_folder);
        ipcMain.handle('read-dir-content', read_dir_content);
        ipcMain.handle('read-dir-recursive', (_, dirPath, counter) => readDirRecursive(dirPath, counter));
        ipcMain.handle('build-tree', (_, dirPath) => buildTree(dirPath));
        // elecAPI
        ipcMain.handle('save-collection-name', save_collection_name);
        ipcMain.handle('get-memory', get_memory);
        ipcMain.handle('get-dark-mode', () => darkMode);
        ipcMain.on('set-dark-mode', (_, val) => {
            darkMode = val;
        });
        //sesAPI
        ipcMain.handle('save-ses', (_, sessionData) => saveSes(sessionData));
        ipcMain.handle('load-ses', () => loadSes());
        ipcMain.handle('clear-ses', () => clearSes());
    })
    .catch(err => console.error('Startup error:', err));
