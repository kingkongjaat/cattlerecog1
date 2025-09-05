
import React from 'react';
import { BreedInfo } from '../types';

interface ResultDisplayProps {
  imageData: string;
  breedInfo: BreedInfo | null;
  error: string | null;
  onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ imageData, breedInfo, error, onReset }) => {
  return (
    <div className="w-full h-full p-4 md:p-6 flex flex-col lg:flex-row items-center justify-center gap-6 overflow-y-auto">
      <div className="w-full lg:w-1/2 flex-shrink-0">
        <img src={imageData} alt="Analyzed animal" className="rounded-lg shadow-xl max-h-[60vh] object-contain mx-auto" />
      </div>
      <div className="w-full lg:w-1/2 bg-gray-700 bg-opacity-50 rounded-lg p-6 flex flex-col justify-between self-stretch">
        <div>
          {error && (
            <div className="text-center p-4 bg-red-900 bg-opacity-50 rounded-lg">
              <h2 className="text-xl font-bold text-red-300 mb-2">Analysis Failed</h2>
              <p className="text-red-200">{error}</p>
            </div>
          )}
          {breedInfo && (
            <div>
              <h2 className="text-3xl font-bold text-cyan-300 mb-2">{breedInfo.breed}</h2>
              <p className="text-gray-300 mb-6">{breedInfo.description}</p>
              <h3 className="text-xl font-semibold text-cyan-400 mb-3 border-b-2 border-cyan-700 pb-2">Characteristics</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-200">
                {breedInfo.characteristics.map((char, index) => (
                  <li key={index}>{char}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <button
          onClick={onReset}
          className="mt-6 w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105"
        >
          Identify Another Animal
        </button>
      </div>
    </div>
  );
};

export default ResultDisplay;
