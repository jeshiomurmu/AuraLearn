// public/pdf-worker.js
self.onmessage = async (event) => {
    const { fileArrayBuffer } = event.data;
    try {
        // Load PDF.js from CDN inside the worker
        const pdfjs = await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.mjs');

        // Set the worker source to the same version
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs';

        const loadingTask = pdfjs.getDocument({
            data: fileArrayBuffer,
            useSystemFonts: true,
            disableFontFace: true
        });

        const pdf = await loadingTask.promise;
        let fullText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            const strings = content.items.map(item => item.str || "");
            fullText += strings.join(" ") + "\n";
        }

        self.postMessage({ type: 'success', text: fullText, pageCount: pdf.numPages });
    } catch (error) {
        self.postMessage({ type: 'error', error: error.message });
    }
};