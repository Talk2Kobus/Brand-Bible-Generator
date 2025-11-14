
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
        concepts.logoPrompt,
        ...concepts.marksPrompts,
        concepts.businessCardPrompt,
        concepts.letterheadPrompt,
      ];
      
      const imageResults = await Promise.all(
        imagePrompts.map(prompt => generateImage(prompt))
      );

      const [primaryLogo, mark1, mark2, businessCardMockup, letterheadMockup] = imageResults;
      const secondaryMarks = [mark1, mark2];
      
      setLoadingMessage('Step 3/3: Assembling your Brand Bible...');
      const finalBrandBible: BrandBible = {
        primaryLogo,
        secondaryMarks,
        colorPalette: concepts.colorPalette,
        typography: concepts.typography,
        businessCardMockup,
        letterheadMockup,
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
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setBrandBible(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          throw new Error('Failed to read file.');
        }
        const data = JSON.parse(text);
        
        // Basic validation to ensure it's a valid BrandBible file
        if (data.primaryLogo && data.colorPalette && data.typography && data.secondaryMarks) {
          setBrandBible(data as BrandBible);
        } else {
          throw new Error('Invalid Brand Bible file format.');
        }
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'Failed to parse the uploaded file.');
      }
    };
    reader.onerror = () => {
      setError('Error reading the file.');
    };
    reader.readAsText(file);

    // Reset file input value to allow re-uploading the same file if needed
    event.target.value = '';
  };


  return (
    <div className="min-h-screen bg-gray-900 font-sans text-gray-200 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <header className="w-full max-w-5xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">
          Brand Bible Generator
        </h1>
        <p className="mt-2 text-lg text-gray-400">
          Instantly craft a complete brand identity with the power of AI.
        </p>
      </header>

      <main className="w-full max-w-5xl flex-grow">
        <BrandInputForm onGenerate={handleGenerate} isLoading={isLoading} />
        
        {!brandBible && !isLoading && (
            <div>
                <div className="mt-6 flex items-center justify-center">
                  <div className="flex-grow border-t border-gray-700/50"></div>
                  <span className="flex-shrink mx-4 text-gray-500 text-sm">OR</span>
                  <div className="flex-grow border-t border-gray-700/50"></div>
                </div>
                <div className="mt-6 text-center">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".json"
                    className="hidden"
                  />
                  <button
                    onClick={handleUploadClick}
                    className="w-full sm:w-auto sm:max-w-xs mx-auto flex items-center justify-center bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-md transition-colors duration-300"
                  >
                    <UploadIcon className="w-5 h-5 mr-2" />
                    Load Brand Bible from File
                  </button>
                </div>
            </div>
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
