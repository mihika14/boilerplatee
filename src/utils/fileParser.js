import * as pdfjsLib from 'pdfjs-dist';

// 1. Configure the PDF Worker (Required for PDF.js to work in React)
// We use a CDN link to avoid complex Webpack configurations
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export const extractTextFromFile = async (file) => {
  const fileType = file.type;

  // --- CASE A: Plain Text / Code / CSV / JSON ---
  if (fileType === 'text/plain' || fileType === 'application/json' || fileType === 'text/csv' || file.name.endsWith('.md')) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result);
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  }

  // --- CASE B: PDF Files ---
  if (fileType === 'application/pdf') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        try {
          const typedarray = new Uint8Array(event.target.result);
          
          // Load the PDF document
          const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
          let fullText = '';

          // Loop through every page to extract text
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item) => item.str).join(' ');
            fullText += `[Page ${i}]\n${pageText}\n\n`;
          }
          
          resolve(fullText);
        } catch (error) {
          reject('Failed to parse PDF: ' + error.message);
        }
      };
      
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(file); // PDFs must be read as ArrayBuffer
    });
  }

  // --- CASE C: Unsupported ---
  return Promise.reject("Unsupported file type. Please upload .txt, .json, .csv, or .pdf");
};