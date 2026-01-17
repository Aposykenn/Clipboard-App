const container = document.getElementById('container');

let lastText = ''; // To store the last clipboard text

setInterval(async () => { // Periodically check
    try {
        const currentText = await window.electronAPI.getClipboardText(); // Get clipboard text from main process

        if (currentText && currentText !== lastText) { // If new text is found
            lastText = currentText; // Update lastText

            const p = document.createElement('p');
            p.textContent = currentText;
            p.classList.add('p');
            
            p.addEventListener('click', () => {
                navigator.clipboard.writeText(currentText).then(() => {
                    console.log('Copied to clipboard:', currentText);
                }).catch(err => {
                    console.error('Failed to copy:', err);
                });
            });

            container.appendChild(p);
            container.scrollTop = container.scrollHeight; // Auto-scroll to the bottom
        }
    } catch (error) {
        console.error('Error fetching clipboard text:', error);
    }
}, 1000); // Check clipboard every second