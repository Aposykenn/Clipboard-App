const {app, BrowserWindow, clipboard, ipcMain, nativeImage} = require('electron');
const path = require('path');

let win;

const createWindow = () => {
    win = new BrowserWindow({
        width: 400,
        height: 500,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            enableRemoteModule: false,
            nodeIntegration: false
        }
    });
    win.loadFile('index.html');
    // win.webContents.openDevTools();
}

app.on('ready', () => {
    createWindow();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

ipcMain.handle('get-clipboard-text', async () => {
    // 1. Önce Resim Kontrolü
    const image = clipboard.readImage();
    if (!image.isEmpty()) {
        // console.log('Returning image data URL');
        return image.toDataURL();
    }

    // Windows'ta kopyalanan dosyanın tam yolunu 'FileNameW' tutar.
    // 'FileNameW' UTF-16 LE formatındadır, bu yüzden 'ucs2' olarak okumalıyız.
    const rawFilePathBuffer = clipboard.readBuffer('FileNameW');
    
    // Buffer boş değilse işlem yap
    if (rawFilePathBuffer.length > 0) {
        // Buffer'ı string'e çevir
        let filePath = rawFilePathBuffer.toString('ucs2');
        
        // Windows path sonundaki null karakterini (\0) temizle
        filePath = filePath.replace(new RegExp('\0', 'g'), '');

        if (filePath.length > 0) {
            // console.log('Returning file path:', filePath);
            // Renderer.js 'file://' ile başladığında linke çevirdiği için başına ekliyoruz
            return 'file://' + filePath;
        }
    }

    // 3. Text Kontrolü
    const text = clipboard.readText();
    // Eğer metin varsa ve yukarıdaki şartlara girmediyse metni döndür
    if (text) {
        // console.log('Returning text');
        return text;
    }
    
    return '';
});

ipcMain.handle('write-to-clipboard', async (event, type, content) => {
    try {
        if (type === 'image') {
            console.log('Writing image to clipboard...');
            // from base64 to nativeImage
            const image = nativeImage.createFromDataURL(content);
            clipboard.writeImage(image);
    } else {
        console.log('Writing text/file path to clipboard', content);
        const textToCopy = content.startsWith('file://') ? content.replace('file://', '') : content;
        clipboard.writeText(textToCopy);
    }
    return true;
} catch (error) {
    console.error('Error writing to clipboard:', error);
    return false;
}
});