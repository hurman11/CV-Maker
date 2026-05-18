CraftCV - Professional ATS CV Builder

CraftCV is a professional, high-performance web app designed for building gorgeous, ATS-friendly resumes in real-time. It features a complete modular layout editor, instant quality scoring, and deep AI-powered editing integration.


How It Works

The project is divided into several smart, decoupled parts that work together to create the experience:

1. Central State Store (src/store/cvStore.js)
The app uses a custom state manager that tracks all sections, contents, and layout properties. It provides a robust history buffer to support flawless undo and redo states, and automatically saves all edits to local storage so you never lose progress.

2. A4 Canvas Editor (src/components/CVCanvas.jsx)
A visual editor shell representing a standardized physical A4 document. The layout is built using dnd-kit, enabling you to drag and drop sections like Experience, Skills, or Education to reorder them instantly.

3. Right Styling Panel (src/components/RightSidebar.jsx)
Allows granular customization of the global document typography (Inter, Georgia, Arial, etc.), sizes, spacing, margin, and color presets. If you select specific structural elements like spacers or lines, it reveals custom height, thickness, and line style controls so you can resize them.

4. Quality Checklist Engine (src/utils/scoring.js)
A live scoring algorithm evaluates the resume text on every keypress against industry ATS requirements, updating a global score (0-100) and showing color-coded checklist alerts. Weak sections receive inline tooltip helper badges on the canvas.

5. AI Copilot (src/utils/ai.js)
Connected directly to the Groq API (using llama-3.3-70b-versatile and llama-3.1-8b-instant).
- Chat Mode: Interactive conversation for career tips, bullet polishing, and advice.
- Agent Mode: Scans the CV text, highlights improvement areas, and offers interactive "Before vs After" diff cards that you can accept or reject.


Getting Started

Follow these steps to run the application locally:

1. Clone the repository and navigate to the project directory:
   cd "CV Maker"

2. Install the necessary dependencies:
   npm install

3. Start the local development server:
   npm run dev

Open your browser and navigate to http://localhost:5173 to begin. You can manage your Groq API key directly inside the Settings modal on the top toolbar.


Tech Stack and Utilities

- Core: React + Vite + Tailwind CSS v4
- Drag-and-Drop: dnd-kit
- Icon Pack: Lucide React
- PDF Generation: html2pdf.js
- Local Storage: Auto-recovers work and supports JSON backup save/load


Made by Art

