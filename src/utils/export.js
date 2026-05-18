// PDF Export utility using html2pdf.js
import html2pdf from 'html2pdf.js';

export async function exportToPDF(elementId = 'cv-canvas-export') {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('CV canvas element not found');
  }

  // Clone the element for export (to avoid modifying the original)
  const clone = element.cloneNode(true);
  
  // Remove any editing UI from the clone
  clone.querySelectorAll('.drag-handle, .section-controls, .edit-overlay, .inline-tip').forEach(el => el.remove());
  
  // Remove contenteditable attributes
  clone.querySelectorAll('[contenteditable]').forEach(el => {
    el.removeAttribute('contenteditable');
    el.removeAttribute('data-placeholder');
  });

  const opt = {
    margin: 0,
    filename: 'resume.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      letterRendering: true,
      logging: false,
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
    },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  };

  // Temporarily append clone for rendering
  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.top = '0';
  document.body.appendChild(clone);

  try {
    await html2pdf().set(opt).from(clone).save();
  } finally {
    document.body.removeChild(clone);
  }
}

// Save CV state as JSON file
export function downloadJSON(data, filename = 'cv-backup.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Load CV state from JSON file
export function loadJSONFile() {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return reject(new Error('No file selected'));
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          resolve(data);
        } catch (err) {
          reject(new Error('Invalid JSON file'));
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}
