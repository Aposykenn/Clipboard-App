const container = document.getElementById('container');

let lastText = ''; // To store the last clipboard text

setInterval(async () => { // Periodically check
    try {
        const currentText = await window.electronAPI.getClipboardText(); // Get clipboard text from main process

        if (currentText && currentText !== lastText) { // If new text is found

            lastText = currentText; // Update lastText
            let p;
            let type = 'text';

            if (currentText.startsWith('data:image/')) {
                type = 'image';
                p = document.createElement('img');
                p.src = currentText;
                p.classList.add('p');
            }
            else if (currentText.startsWith('file://')) {
                p = document.createElement('div');
                p.textContent = decodeURIComponent(currentText.replace('file://', ''));
                p.classList.add('p');
                p.style.color = '#979797';
                p.style.textDecoration = 'underline';
                p.addEventListener('mouseover', () => {
                    p.style.color = 'white';
                    p.addEventListener('mouseout', () => {
                        p.style.color = '#979797';
                    });
                });
            } else {
                p = document.createElement('p');
                p.textContent = currentText;
                p.classList.add('p');
            }
            
            p.addEventListener('click', async (e) => {

                e.preventDefault();

                await window.electronAPI.writeToClipboard(type, currentText);
                console.log('Copied to clipboard via Main Process:');

            });

            container.appendChild(p);
            container.scrollTop = container.scrollHeight; // Auto-scroll to the bottom
        }
    } catch (error) {
        console.error('Error fetching clipboard text:', error);
    }
}, 1000); // Check clipboard every second