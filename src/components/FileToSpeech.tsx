"use client";

import React, { useState, useRef } from 'react';
import { FileText, Play, Pause, RotateCcw, Volume2, Upload, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const FileToSpeech: React.FC = () => {
  const [fileContent, setFileContent] = useState<string>("");
  const [isReading, setIsReading] = useState(false);
  const [fileName, setFileName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsLoading(true);
    setError("");

    try {
      if (file.type === "text/plain") {
        const text = await file.text();
        setFileContent(text);
      } else if (file.type === "application/pdf") {
        try {
          // Dynamically import PDF.js only on the client side to avoid Next.js SSR crashes (DOMMatrix Error)
          const pdfjsLib = await import('pdfjs-dist');
          pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
          
          const arrayBuffer = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          let fullText = "";
          
          for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const textContent = await page.getTextContent();
              const pageText = textContent.items.map((item: any) => item.str).join(" ");
              fullText += pageText + "\n";
          }
          
          if (!fullText.trim()) throw new Error("No readable text found.");
          setFileContent(fullText);
        } catch (pdfErr: any) {
          console.error("PDF Parsing Error:", pdfErr);
          setError(`PDF Error: ${pdfErr.message || "Failed to extract text. Ensure it is a text-based PDF."}`);
        }
      } else {
        setError("Unsupported file format. Please use .txt");
      }
    } catch (err) {
      setError("Failed to read file.");
    } finally {
      setIsLoading(false);
    }
  };

  const startReading = () => {
    if (!fileContent) return;

    if (window.speechSynthesis.paused && utteranceRef.current) {
      window.speechSynthesis.resume();
      setIsReading(true);
      return;
    }

    // Stop any current reading
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(fileContent);
    utterance.onend = () => setIsReading(false);
    utterance.onerror = () => setIsReading(false);
    
    // Customize for accessibility
    utterance.rate = 0.9; // Slightly slower for better clarity
    utterance.pitch = 1;

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsReading(true);
  };

  const pauseReading = () => {
    window.speechSynthesis.pause();
    setIsReading(false);
  };

  const resetReading = () => {
    window.speechSynthesis.cancel();
    setIsReading(false);
  };

  return (
    <div className="w-full max-w-3xl mx-auto glass p-8 md:p-12 flex flex-col gap-6 border-2 border-primary/10 shadow-2xl rounded-3xl relative overflow-hidden transition-all hover:border-primary/20">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 bg-primary/10 rounded-lg text-primary">
          <Volume2 size={20} />
        </div>
        <div>
          <h3 className="font-bold text-sm">File-to-Speech</h3>
          <p className="text-[10px] opacity-50 uppercase font-black tracking-tighter">Visually Impaired Assistant</p>
        </div>
      </div>

      {!fileContent ? (
        <label className="relative border-2 border-dashed border-primary/20 rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-primary/5 transition-colors group">
          <input 
            type="file" 
            className="hidden" 
            accept=".txt,.pdf"
            onChange={handleFileUpload}
          />
          {isLoading ? (
            <Loader2 className="animate-spin text-primary" size={32} />
          ) : (
            <>
              <Upload className="text-primary group-hover:scale-110 transition-transform" size={32} />
              <div className="text-center">
                <p className="text-xs font-bold">Upload Document</p>
                <p className="text-[10px] opacity-50">TXT or PDF files</p>
              </div>
            </>
          )}
        </label>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col gap-4"
        >
          <div className="bg-black/5 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
                <FileText className="text-primary shrink-0" size={18} />
                <span className="text-xs font-medium truncate">{fileName}</span>
            </div>
            <button 
                onClick={() => setFileContent("")}
                className="text-[10px] font-bold uppercase hover:text-red-500 transition-colors"
            >
                Change
            </button>
          </div>

          <div className="flex gap-2">
            {!isReading ? (
              <button
                onClick={startReading}
                className="flex-[2] py-3 premium-gradient text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:scale-105 transition-transform shadow-lg"
              >
                <Play size={18} fill="currentColor" /> Listen
              </button>
            ) : (
              <button
                onClick={pauseReading}
                className="flex-[2] py-3 bg-accent text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:scale-105 transition-transform shadow-lg"
              >
                <Pause size={18} fill="currentColor" /> Pause
              </button>
            )}
            <button
              onClick={resetReading}
              className="flex-1 py-3 glass rounded-xl flex items-center justify-center hover:bg-black/5 transition-colors"
              title="Reset"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </motion.div>
      )}

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-500">
          <AlertCircle size={14} />
          <span className="text-[10px] font-bold leading-none">{error}</span>
        </div>
      )}

      <p className="text-[10px] opacity-40 leading-tight italic">
        Converts text files to spoken audio for students with visual impairments or reading difficulties.
      </p>
    </div>
  );
};
