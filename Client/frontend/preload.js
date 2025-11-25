// preload is a file which executes before main process
// it is part of renderer process
const { contextBridge, ipcRenderer } = require('electron');


contextBridge.exposeInMainWorld('env', {
    API_EP: process.env.API_EP
})

// We are exposing this api named - fileAPI to the main process's window
contextBridge.exposeInMainWorld('fileAPI', {
    // Save is a function it is not something predefined
    // look we are also doing argument filtering here
    save_file: (filePath, content) => ipcRenderer.invoke('save-file', {filePath, content}),
    open_file: () => ipcRenderer.invoke('open-file'),
    read_file: (path) => ipcRenderer.invoke("read-file", path),
})

contextBridge.exposeInMainWorld('folderAPI', {
    open_folder: () => ipcRenderer.invoke('open-folder'),
    readDirRecursive: (dirPath, counter) => ipcRenderer.invoke('read-dir-recursive', dirPath, counter),
    read_dir_content: (folder_path) => ipcRenderer.invoke('read-dir-content', folder_path),
    buildTree: (dirPath) => ipcRenderer.invoke('build-tree', dirPath)
})

contextBridge.exposeInMainWorld('elecAPI', {
    save_collection_name: (collection_name) => ipcRenderer.invoke("save-collection-name", collection_name),
    get_memory: (name) => ipcRenderer.invoke("get-memory", name),
    getDarkMode: () => ipcRenderer.invoke('get-dark-mode'),
    setDarkMode: (val) => ipcRenderer.send('set-dark-mode', val),
})

contextBridge.exposeInMainWorld('sesAPI', {
    saveSes: (sessionData) => ipcRenderer.invoke('save-ses', sessionData),
    loadSes: () => ipcRenderer.invoke('load-ses'),
    clearSes: () => ipcRenderer.invoke('clear-ses'),
})