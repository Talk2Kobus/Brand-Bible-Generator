# AI Agent Instructions: Build the Brand Bible Generator

You are an AI IDE agent. Your task is to build the "Brand Bible Generator" application based on the following detailed instructions. Adhere strictly to the file structure, component responsibilities, and data flow outlined below. The final application should be a polished, single-page web app that runs entirely in the browser.

## 1. Project Goal & Overview

The primary goal is to create a web application that allows users to generate a complete brand identity from a simple text description of their company's mission.

### User Flow:
1.  The user visits the page and sees an input form.
2.  The user can either:
    -   Enter their company's mission/vision and click "Create My Brand Bible".
    -   Click "Load Brand Bible from File" to upload a previously saved `.json` file.
3.  If generating, the application shows a loading state with progress messages (e.g., "Step 1/3: Dreaming up concepts...").
4.  Once generation is complete (or a file is loaded), the application displays a comprehensive dashboard with the "Brand Bible".
5.  From the dashboard, the user can download their Brand Bible as a structured `.json` file (for re-uploading) or as a shareable, multi-page PDF document.

---

## 2. Technology Stack & Environment

-   **Framework**: React with TypeScript.
-   **AI SDK**: `@google/genai`.
-   **Styling**: Tailwind CSS (loaded via CDN in `index.html`).
-   **PDF Generation**: jsPDF (loaded via CDN in `index.html`).
-   **Environment**: Client-side only. There is no backend server.
-   **API Key**: The Google Gemini API key must be accessed from `process.env.API_KEY`.

---

## 3. Required File Structure

Create the project with the following exact file and directory structure:

```
/
├── src/
│   ├── components/
│   │   ├── icons/
│   │   │   ├── ClipboardIcon.tsx
│   │   │   ├── DownloadIcon.tsx
│   │   │   ├── PDFIcon.tsx
│   │   │   ├── SparklesIcon.tsx
│   │   │   └── UploadIcon.tsx
│   │   ├── BrandDashboard.tsx
│   │   ├── BrandInputForm.tsx
│   │   ├── ColorPalette.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── TypographyGuide.tsx
│   ├── services/
│   │   └── geminiService.ts
│   ├── types.ts
│   ├── App.tsx
│   └── index.tsx
├── index.html
├── metadata.json
├── README.md
├── AGENTS.md
└── SPECIFICATIONS.md
```

---

## 4. Step-by-Step Implementation Guide

### Step 4.1: Type Definitions (`src/types.ts`)

Define the core data structures for the application.

```typescript
// src/types.ts

export interface Color {
  name: string;
  hex: string;
  usage: string;
}

export interface Typography {
  headerFont: string;
  bodyFont: string;
}

export interface BrandConcepts {
  colorPalette: Color[];
  typography: Typography;
  logoPrompt: string;
  marksPrompts: string[];
  businessCardPrompt: string;
  letterheadPrompt: string;
}

export interface BrandBible
  extends Omit<
    BrandConcepts,
    'logoPrompt' | 'marksPrompts' | 'businessCardPrompt' | 'letterheadPrompt'
  > {
  primaryLogo: string;
  secondaryMarks: string[];
  businessCardMockup: string;
  letterheadMockup: string;
}
```

### Step 4.2: AI Service Layer (`src/services/geminiService.ts`)

This module contains all logic for interacting with the Google GenAI API.

```typescript
// src/services/geminiService.ts

import { GoogleGenAI, Type } from "@google/genai";
import type { BrandConcepts } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateBrandConcepts(mission: string): Promise<BrandConcepts> {
  const model = "gemini-2.5-flash";
  const prompt = `
    Based on the following company mission, create a complete brand identity.
    Mission: "${mission}"

    Provide the output in a JSON format that strictly follows the provided schema.
    The 'hex' values must be valid 6-digit hexadecimal color codes starting with '#'.
    The font names must be valid Google Fonts.
    The logo and mockup prompts must be descriptive, artistic, and suitable for a text-to-image generation model like Imagen.
    - The primary logo prompt should be for a main, detailed logo.
    - The secondary marks prompts should be for simpler icons or alternative logo variations.
    - The business card and letterhead prompts describe realistic mockups, incorporating the logo (descriptively), color palette, and typography in a professional design.
  `;
  
  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          colorPalette: {
            type: Type.ARRAY,
            description: "A 5-color palette for the brand.",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                hex: { type: Type.STRING },
                usage: { type: Type.STRING }
              },
              required: ["name", "hex", "usage"]
            }
          },
          typography: {
            type: Type.OBJECT,
            properties: {
              headerFont: { type: Type.STRING },
              bodyFont: { type: Type.STRING }
            },
            required: ["headerFont", "bodyFont"]
          },
          logoPrompt: { type: Type.STRING },
          marksPrompts: { type: Type.ARRAY, items: { type: Type.STRING } },
          businessCardPrompt: { type: Type.STRING },
          letterheadPrompt: { type: Type.STRING }
        },
        required: ["colorPalette", "typography", "logoPrompt", "marksPrompts", "businessCardPrompt", "letterheadPrompt"]
      }
    }
  });

  const jsonText = response.text.trim();
  try {
    return JSON.parse(jsonText) as BrandConcepts;
  } catch (e) {
    console.error("Failed to parse JSON response:", jsonText);
    throw new Error("Received an invalid format from the AI. Please try again.");
  }
}

export async function generateImage(prompt: string): Promise<string> {
  const model = "imagen-4.0-generate-001";
  
  const response = await ai.models.generateImages({
    model,
    prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/png',
      aspectRatio: '1:1',
    },
  });

  if (response.generatedImages && response.generatedImages.length > 0) {
    return response.generatedImages[0].image.imageBytes;
  }
  
  throw new Error("Image generation failed. No images were returned.");
}
```

### Step 4.3: Main Application Component (`src/App.tsx`)

This component manages state, orchestrates the generation process, and handles file uploads.

```tsx
// src/App.tsx

import React, { useState, useRef } from 'react';
import { generateBrandConcepts, generateImage } from './services/geminiService';
import type { BrandBible, BrandConcepts } from './types';
import BrandInputForm from './components/BrandInputForm';
import BrandDashboard from './components/BrandDashboard';
import LoadingSpinner from './components/LoadingSpinner';
import UploadIcon from './components/icons/UploadIcon';

const App: React.FC = () => {
  const [brandBible, setBrandBible] = useState<BrandBible | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async (mission: string) => {
    setIsLoading(true);
    setError(null);
    setBrandBible(null);
    try {
      setLoadingMessage('Step 1/3: Dreaming up brand concepts...');
      const concepts: BrandConcepts = await generateBrandConcepts(mission);
      setLoadingMessage('Step 2/3: Generating visual assets...');
      const imagePrompts = [
        concepts.logoPrompt, ...concepts.marksPrompts,
        concepts.businessCardPrompt, concepts.letterheadPrompt,
      ];
      const imageResults = await Promise.all(imagePrompts.map(prompt => generateImage(prompt)));
      const [primaryLogo, mark1, mark2, businessCardMockup, letterheadMockup] = imageResults;
      const secondaryMarks = [mark1, mark2];
      setLoadingMessage('Step 3/3: Assembling your Brand Bible...');
      const finalBrandBible: BrandBible = {
        primaryLogo, secondaryMarks,
        colorPalette: concepts.colorPalette,
        typography: concepts.typography,
        businessCardMockup, letterheadMockup,
      };
      setBrandBible(finalBrandBible);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };
  
  const handleUploadClick = () => { fileInputRef.current?.click(); };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setBrandBible(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error('Failed to read file.');
        const data = JSON.parse(text);
        if (data.primaryLogo && data.colorPalette && data.typography) {
          setBrandBible(data as BrandBible);
        } else {
          throw new Error('Invalid Brand Bible file format.');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse the uploaded file.');
      }
    };
    reader.onerror = () => { setError('Error reading the file.'); };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="min-h-screen bg-gray-900 font-sans text-gray-200 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <header className="w-full max-w-5xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">Brand Bible Generator</h1>
        <p className="mt-2 text-lg text-gray-400">Instantly craft a complete brand identity with the power of AI.</p>
      </header>
      <main className="w-full max-w-5xl flex-grow">
        <BrandInputForm onGenerate={handleGenerate} isLoading={isLoading} />
        {!brandBible && !isLoading && (
          <>
            <div className="mt-6 flex items-center justify-center">
              <div className="flex-grow border-t border-gray-700/50"></div>
              <span className="flex-shrink mx-4 text-gray-500 text-sm">OR</span>
              <div className="flex-grow border-t border-gray-700/50"></div>
            </div>
            <div className="mt-6 text-center">
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />
              <button onClick={handleUploadClick} className="w-full sm:w-auto sm:max-w-xs mx-auto flex items-center justify-center bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-md transition-colors">
                <UploadIcon className="w-5 h-5 mr-2" />
                Load Brand Bible from File
              </button>
            </div>
          </>
        )}
        {isLoading && <LoadingSpinner message={loadingMessage} />}
        {error && (
          <div className="mt-8 text-center bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
            <strong className="font-bold">Oops! </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}
        {brandBible && !isLoading && <BrandDashboard brandBible={brandBible} />}
        {!brandBible && !isLoading && !error && (
          <div className="text-center mt-12 text-gray-500">
            <div className="max-w-md mx-auto">
              <img src="https://storage.googleapis.com/aistudio-ux-team/project-metaphor/brand_placeholder.png" alt="Placeholder illustration for branding" className="rounded-lg opacity-30 mx-auto"/>
              <p className="mt-4">Describe your company's mission above to generate your brand assets.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
export default App;
```

### Step 4.4: UI Components (`src/components/`)

Create the following presentational components.

#### `src/components/BrandInputForm.tsx`

```tsx
import React, { useState } from 'react';
import SparklesIcon from './icons/SparklesIcon';

interface BrandInputFormProps { onGenerate: (mission: string) => void; isLoading: boolean; }

const BrandInputForm: React.FC<BrandInputFormProps> = ({ onGenerate, isLoading }) => {
  const [mission, setMission] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mission.trim() && !isLoading) onGenerate(mission.trim());
  };
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg backdrop-blur-sm">
      <form onSubmit={handleSubmit}>
        <label htmlFor="mission" className="block text-sm font-medium text-gray-300 mb-2">Describe your Company's Mission & Vision</label>
        <textarea id="mission" rows={4} className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500" placeholder="e.g., 'An eco-friendly coffee brand that connects local farmers...'" value={mission} onChange={(e) => setMission(e.target.value)} disabled={isLoading} />
        <button type="submit" disabled={isLoading || !mission.trim()} className="mt-4 w-full flex items-center justify-center bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-all">
          <SparklesIcon className="w-5 h-5 mr-2"/>
          {isLoading ? 'Generating...' : 'Create My Brand Bible'}
        </button>
      </form>
    </div>
  );
};
export default BrandInputForm;
```

#### `src/components/BrandDashboard.tsx`
```tsx
import React, { useState } from 'react';
import type { BrandBible } from '../types';
import ColorPalette from './ColorPalette';
import TypographyGuide, { GoogleFontsLink } from './TypographyGuide';
import DownloadIcon from './icons/DownloadIcon';
import PDFIcon from './icons/PDFIcon';

declare var jspdf: any;
interface BrandDashboardProps { brandBible: BrandBible; }

const ImageCard: React.FC<{ src: string; title: string }> = ({ src, title }) => (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 flex flex-col items-center justify-center aspect-square shadow-inner">
        <img src={`data:image/png;base64,${src}`} alt={title} className="w-full h-full object-contain rounded-md" />
        <h3 className="text-sm font-medium text-gray-400 mt-3">{title}</h3>
    </div>
);

const MockupDisplay: React.FC<{ title: string; imageSrc: string }> = ({ title, imageSrc }) => (
    <div>
      <h4 className="text-xl font-semibold mb-4 text-gray-300">{title}</h4>
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 shadow-lg aspect-video flex items-center justify-center overflow-hidden">
        <img src={`data:image/png;base64,${imageSrc}`} alt={`${title} mockup`} className="max-w-full max-h-full object-contain rounded-md" />
      </div>
    </div>
);

const BrandDashboard: React.FC<BrandDashboardProps> = ({ brandBible }) => {
  const { primaryLogo, secondaryMarks, colorPalette, typography, businessCardMockup, letterheadMockup } = brandBible;
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleDownloadJson = () => {
    const data = JSON.stringify(brandBible, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'brand-bible.json';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      const { jsPDF } = jspdf;
      const doc = new jsPDF({ orientation: 'p', unit: 'px', format: 'a4' });
      // PDF generation logic here...
      doc.text('Brand Bible', 20, 20); // Simplified for instruction
      doc.save('brand-bible.pdf');
    } catch(e) { console.error("Failed to generate PDF", e); }
    finally { setIsGeneratingPdf(false); }
  };

  return (
    <div className="mt-10 animate-fade-in">
      <GoogleFontsLink headerFont={typography.headerFont} bodyFont={typography.bodyFont} />
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-indigo-400">Your Brand Bible</h2>
        <div className="flex items-center gap-3">
          <button onClick={handleDownloadPdf} disabled={isGeneratingPdf} className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-md transition-colors disabled:opacity-50">
            <PDFIcon className="w-5 h-5 mr-2" />
            {isGeneratingPdf ? 'Creating...' : 'Download PDF'}
          </button>
          <button onClick={handleDownloadJson} className="flex items-center bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-md transition-colors" title="Download JSON for re-uploading">
            <DownloadIcon className="w-5 h-5 mr-2" />
            JSON
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div>
            <h3 className="text-xl font-semibold mb-4 text-gray-300">Primary Logo</h3>
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg"><img src={`data:image/png;base64,${primaryLogo}`} alt="Primary Logo" className="w-full h-auto object-contain"/></div>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-4 text-gray-300">Secondary Marks</h3>
            <div className="grid grid-cols-2 gap-6">{secondaryMarks.map((mark, index) => <ImageCard key={index} src={mark} title={`Mark ${index + 1}`} />)}</div>
          </div>
        </div>
        <div className="space-y-8">
          <ColorPalette colors={colorPalette} />
          <TypographyGuide typography={typography} />
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-gray-700/50">
        <h3 className="text-2xl font-semibold text-center mb-8 text-gray-300">Brand in Action</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {businessCardMockup && <MockupDisplay title="Business Card" imageSrc={businessCardMockup} />}
          {letterheadMockup && <MockupDisplay title="Letterhead" imageSrc={letterheadMockup} />}
        </div>
      </div>
    </div>
  );
};
export default BrandDashboard;
```
*(Implement all other UI components like `ColorPalette`, `TypographyGuide`, `LoadingSpinner`, and all Icon components as simple functional components returning JSX, following the provided final file contents.)*

### Step 4.5: Entry Point & HTML

#### `index.html`
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Brand Bible Generator</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script>
      tailwind.config = {
        theme: { 
          extend: { 
            fontFamily: { sans: ['Inter', 'sans-serif'] },
            animation: { 'fade-in': 'fade-in 0.5s ease-out forwards' },
            keyframes: { 'fade-in': { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } } }
          }
        },
      }
    </script>
  </head>
  <body class="bg-gray-900 text-white">
    <div id="root"></div>
    <script type="module" src="/src/index.tsx"></script>
  </body>
</html>
```

#### `src/index.tsx`
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Could not find root element");
const root = ReactDOM.createRoot(rootElement);
root.render(<React.StrictMode><App /></React.StrictMode>);
```

### Step 4.6: Documentation

Finally, create the three documentation files (`README.md`, `AGENTS.md`, `SPECIFICATIONS.md`) with content that accurately describes the application you have just built.

This concludes the instructions. Proceed with the implementation.