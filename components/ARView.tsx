// FIX: The original file content was invalid. This new content provides a
// functional camera view component for the AR feature, resolving the module errors.
import React, { useRef, useEffect, useCallback, useState } from 'react';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { identifyBreed } from '../services/geminiService';
import { BreedInfo } from '../types';

interface ARViewProps {
  onCapture: (dataUrl: string) => void;
  onBack: () => void;
}

const ARView: React.FC<ARViewProps> = ({ onCapture, onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analysisIntervalRef = useRef<number | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [detectedBreedInfo, setDetectedBreedInfo] = useState<BreedInfo | null>(null);
  const [isCameraReady, setIsCameraReady] = useState<boolean>(false);

  const runAnalysis = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !isCameraReady) return;
    
    setIsAnalyzing(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');

    if (context) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      const base64Data = dataUrl.split(',')[1];
      
      try {
        const result = await identifyBreed(base64Data, 'image/jpeg');
        if (result?.isAnimal && result.boundingBox) {
          setDetectedBreedInfo(result);
        } else {
          setDetectedBreedInfo(null);
        }
      } catch (error) {
        console.error("Analysis failed:", error);
        setDetectedBreedInfo(null);
      } finally {
        setIsAnalyzing(false);
      }
    } else {
        setIsAnalyzing(false);
    }
  }, [isCameraReady]);


  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please ensure permissions are granted.");
      onBack();
    }
  }, [onBack]);

  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup: stop camera streams when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
       if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
    // Set up the analysis loop
  useEffect(() => {
    if (isCameraReady) {
      // Start the loop
      analysisIntervalRef.current = window.setInterval(() => {
        if (!isAnalyzing) {
          runAnalysis();
        }
      }, 3000); // Analyze roughly every 3 seconds
    }
    return () => {
      // Cleanup the interval on unmount
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
    };
  }, [isCameraReady, isAnalyzing, runAnalysis]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
    }
  };
  
  const renderBoundingBox = () => {
    if (!detectedBreedInfo || !detectedBreedInfo.boundingBox) return null;

    const { x_min, y_min, x_max, y_max } = detectedBreedInfo.boundingBox;
    
    const style = {
      left: `${x_min * 100}%`,
      top: `${y_min * 100}%`,
      width: `${(x_max - x_min) * 100}%`,
      height: `${(y_max - y_min) * 100}%`,
    };

    return (
      <div
        className="absolute border-4 border-cyan-400 rounded-lg transition-all duration-300 ease-in-out pointer-events-none"
        style={style}
      >
        <span className="absolute -top-8 left-0 bg-cyan-500 text-white text-sm font-bold px-2 py-1 rounded">
          {detectedBreedInfo.breed}
        </span>
      </div>
    );
  };

  return (
    <div className="w-full h-full relative flex items-center justify-center bg-black">
      <video ref={videoRef} onPlaying={() => setIsCameraReady(true)} autoPlay playsInline className="w-full h-full object-cover" />
      
      {/* Bounding Box Overlay */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        {renderBoundingBox()}
      </div>

      {/* Analysis Indicator */}
      {isAnalyzing && (
        <div className="absolute top-4 flex items-center gap-2 bg-black bg-opacity-60 text-white px-3 py-1 rounded-full text-sm z-20">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
          </span>
          Analyzing...
        </div>
      )}

      {/* Back Button */}
      <button onClick={onBack} className="absolute top-4 left-4 bg-black bg-opacity-50 p-2 rounded-full text-white hover:bg-opacity-75 z-20">
        <ChevronLeftIcon />
      </button>

      {/* Capture Button */}
      <div className="absolute bottom-4 flex justify-center w-full">
        <button
          onClick={handleCapture}
          className="w-20 h-20 rounded-full bg-white bg-opacity-90 border-4 border-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition transform hover:scale-110 z-20"
          aria-label="Capture photo"
        ></button>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ARView;