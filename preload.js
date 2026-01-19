const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getClipboardText: (callback) => ipcRenderer.invoke('get-clipboard-text').then(callback),
    
    writeToClipboard: (type, content) => ipcRenderer.invoke('write-to-clipboard', type, content)
});