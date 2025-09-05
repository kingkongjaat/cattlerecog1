
import React, { useState, useCallback, useRef } from 'react';
import { AppState, BreedInfo } from './types';
import { identifyBreed } from './services/geminiService';
import Header from './components/Header';
import ARView from './components/ARView';
import ResultDisplay from './components/ResultDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import { CameraIcon } from './components/icons/CameraIcon';
import { UploadIcon } from './components/icons/UploadIcon';
import { ChevronLeftIcon } from './components/icons/ChevronLeftIcon';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [imageData, setImageData] = useState<string | null>(null);
  const [breedInfo, setBreedInfo] = useState<BreedInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = useCallback(() => {
    setAppState(AppState.HOME);
    setImageData(null);
    setBreedInfo(null);
    setIsLoading(false);
    setError(null);
  }, []);

  const handleImageCapture = (dataUrl: string) => {
    setImageData(dataUrl);
    setAppState(AppState.PREVIEW);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleImageCapture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleIdentify = async () => {
    if (!imageData) return;

    setIsLoading(true);
    setAppState(AppState.RESULT);
    setError(null);
    setBreedInfo(null);

    try {
      const base64Data = imageData.split(',')[1];
      const mimeType = imageData.match(/:(.*?);/)?.[1] ?? 'image/jpeg';
      
      const result = await identifyBreed(base64Data, mimeType);
      if (result && result.isAnimal) {
        setBreedInfo(result);
      } else {
        setError(result?.description || "Could not identify an animal in the image.");
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while identifying the breed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderHome = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <div className="max-w-lg">
        <h2 className="text-3xl font-bold text-cyan-300 mb-2">Animal Breed Identifier</h2>
        <p className="text-gray-300 mb-8">Launch the live AR view to identify animal breeds in real-time, or upload an image for a detailed analysis.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => setAppState(AppState.AR_VIEW)}
            className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105"
          >
            <CameraIcon />
            Launch Live AR
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105"
          >
            <UploadIcon />
            Upload Image
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept="image/*"
          />
        </div>
      </div>
    </div>
  );

  const renderPreview = () => (
    <div className="flex flex-col items-center justify-center h-full p-4">
      <div className="w-full max-w-lg relative">
        <button onClick={() => setAppState(AppState.HOME)} className="absolute top-2 left-2 z-10 bg-black bg-opacity-50 p-2 rounded-full text-white hover:bg-opacity-75">
          <ChevronLeftIcon />
        </button>
        <img src={imageData!} alt="Preview" className="rounded-lg shadow-2xl w-full" />
      </div>
      <button
        onClick={handleIdentify}
        className="mt-8 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform transform hover:scale-105"
      >
        Identify Breed
      </button>
    </div>
  );

  const renderContent = () => {
    switch (appState) {
      case AppState.HOME:
        return renderHome();
      case AppState.AR_VIEW:
        // FIX: Pass the onCapture prop to ARView to enable image capture.
        return <ARView onBack={() => setAppState(AppState.HOME)} onCapture={handleImageCapture} />;
      case AppState.PREVIEW:
        return renderPreview();
      case AppState.RESULT:
        return (
          <div className="w-full h-full flex items-center justify-center">
            {isLoading && <LoadingSpinner />}
            {!isLoading && (breedInfo || error) && (
              <ResultDisplay
                imageData={imageData!}
                breedInfo={breedInfo}
                error={error}
                onReset={resetState}
              />
            )}
          </div>
        );
      default:
        return renderHome();
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col">
      <Header />
      <main className="flex-grow flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-4xl h-[70vh] bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
