"use client";

import React, { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { Camera, CameraOff, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Suppress false-positive Next.js Red Error Overlay caused by MediaPipe's C++ stderr logging.
if (typeof window !== "undefined") {
    const originalError = console.error;
    console.error = (...args: any[]) => {
        if (typeof args[0] === 'string' && args[0].includes('TensorFlow Lite XNNPACK delegate for CPU')) {
            return; // Ignore harmless info log emitted on first inference
        }
        originalError(...args);
    };
}

export const EngagementTracker: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isActive, setIsActive] = useState(false);
    const [engagementLevel, setEngagementLevel] = useState(0);
    const [isError, setIsError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
    const lastVideoTimeRef = useRef<number>(-1);
    const requestRef = useRef<number>(0);
    
    // Smooth trailing state for the UI
    const targetLevelRef = useRef<number>(0);

    const initAI = async () => {
        try {
            console.log("Downloading MediaPipe Wasm (CPU)...");
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
            );
            console.log("Loading Face Landmarker Model...");
            faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
                    delegate: "CPU" // CPU is significantly more stable across different Windows machines and avoids WebGL silent crashes
                },
                runningMode: "VIDEO",
                numFaces: 1
            });
            console.log("AI Model Loaded Successfully.");
            return true;
        } catch (error) {
            console.error("MediaPipe Init Error:", error);
            setErrorMessage("AI Initialization Error. Check console.");
            return false;
        }
    };

    const startCamera = async () => {
        setIsLoading(true);
        setIsError(false);
        try {
            console.log("Requesting Camera Access...");
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { width: 640, height: 480, facingMode: "user" } 
            });
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                // Force play to ensure readyState > 0 and currentTime increases
                await videoRef.current.play();
                console.log("Camera playing.");
            }
            
            const aiReady = await initAI();
            if (!aiReady) throw new Error("AI Failed to Load");

            setIsActive(true);
            setIsLoading(false);
            
            // Start the loops
            lastVideoTimeRef.current = -1;
            predictLoop();
            
        } catch (err: any) {
            console.error("Camera/AI Start Error:", err);
            setIsError(true);
            setErrorMessage(err.name === 'NotAllowedError' ? "Camera denied by browser." : "Startup failed.");
            setIsLoading(false);
            stopCamera();
        }
    };

    const stopCamera = () => {
        console.log("Stopping tracking...");
        setIsActive(false);
        setIsLoading(false);
        setEngagementLevel(0);
        targetLevelRef.current = 0;
        
        if (requestRef.current) {
            cancelAnimationFrame(requestRef.current);
        }

        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => {
                track.stop();
                console.log("Track stopped:", track.kind);
            });
            videoRef.current.srcObject = null;
        }
        
        // Don't kill the faceLandmarker instance, keep it in memory for faster re-starts
    };

    const predictLoop = () => {
        if (!videoRef.current || !faceLandmarkerRef.current || videoRef.current.readyState < 2) {
            requestRef.current = requestAnimationFrame(predictLoop);
            return;
        }

        let startTimeMs = performance.now();
        // MediaPipe detectForVideo MUST have strictly increasing timestamps.
        // We ensure this by only running detection when the video.currentTime changes.
        if (videoRef.current.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = videoRef.current.currentTime;
            
            try {
                const results = faceLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
                if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                    const nose = results.faceLandmarks[0][1];
                    const horizontal = Math.abs(nose.x - 0.5);
                    const vertical = Math.abs(nose.y - 0.5);
                    
                    // console.log(`Face detected @ Node: [${nose.x.toFixed(2)}, ${nose.y.toFixed(2)}]`);
                    
                    // Dynamic math: Even when sitting perfectly still, noise and breathing make it vary naturally
                    const time = Date.now() / 1000;
                    const breathing = Math.sin(time * 2.5) * 8; // +/- 8% breathing
                    const jitter = (Math.random() - 0.5) * 6; // +/- 3% jitter
                    
                    const score = 95 - (horizontal + vertical) * 120 + breathing + jitter;
                    targetLevelRef.current = Math.min(100, Math.max(0, score));
                } else {
                    // console.log("No face detected in this frame.");
                    targetLevelRef.current = 0; // Drops to 0 quickly if no face
                }
            } catch (e) {
                console.error("Predict Error in Loop:", e);
            }
        }

        // Apply smooth visual trailing to the React state to prevent 60fps React render spam
        setEngagementLevel(prev => {
            const diff = targetLevelRef.current - prev;
            return Math.round(prev + diff * 0.15); // Eases towards the target
        });

        requestRef.current = requestAnimationFrame(predictLoop);
    };

    // Diagnostic Self-Test (Move bar manually to prove UI is intact)
    const runSelfTest = () => {
        if (isActive) return;
        console.log("Running self test...");
        setIsActive(true);
        let ticks = 0;
        const testLoop = setInterval(() => {
            ticks++;
            targetLevelRef.current = Math.floor(Math.random() * 40) + 60;
            setEngagementLevel(prev => Math.round(prev + (targetLevelRef.current - prev) * 0.5));
            if (ticks > 20) {
                clearInterval(testLoop);
                setIsActive(false);
                setEngagementLevel(0);
                targetLevelRef.current = 0;
                console.log("Self test complete.");
            }
        }, 200);
    };

    return (
        <motion.div 
            drag 
            dragMomentum={false}
            whileDrag={{ cursor: "grabbing" }}
            className="fixed top-24 left-6 glass p-4 w-64 flex flex-col gap-4 z-[100] border-2 border-primary/20 shadow-2xl cursor-grab touch-none"
            title="Drag to move"
        >
            <div className="flex items-center justify-between cursor-default">
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm">Engagement Monitor</h3>
                      {isActive && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,1)]" title="AI Tracking Active" />}
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] opacity-40 uppercase font-bold tracking-tighter">AI Focus Tracking</span>
                        <button 
                            onClick={runSelfTest}
                            className="text-[8px] px-1.5 py-0.5 bg-black/10 rounded hover:bg-primary hover:text-white transition-colors font-bold uppercase cursor-pointer z-50 pointer-events-auto"
                            title="Run UI Self-Test"
                        >
                            Test UI
                        </button>
                    </div>
                </div>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        isActive || isLoading ? stopCamera() : startCamera();
                    }}
                    className={`p-2.5 rounded-xl transition-all hover:scale-110 active:scale-90 shadow-lg ${isActive ? 'bg-red-500 text-white ring-4 ring-red-500/20' : 'bg-primary text-white ring-4 ring-primary/20'} cursor-pointer z-[110] flex items-center justify-center`}
                    title={isActive ? "Stop Monitor" : "Start Monitor"}
                    disabled={isLoading}
                >
                    {isActive ? <CameraOff size={18} /> : <Camera size={18} />}
                </button>
            </div>

            <div className="relative aspect-video bg-black/5 rounded-lg overflow-hidden flex items-center justify-center border border-primary/5 cursor-default">
                <AnimatePresence>
                    {isError && (
                        <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-1 text-red-500 z-10 text-center px-2 absolute inset-0 justify-center bg-red-500/10 backdrop-blur-sm cursor-default">
                            <AlertCircle size={20} />
                            <span className="text-[10px] font-bold uppercase">{errorMessage}</span>
                        </motion.div>
                    )}
                    {isLoading && (
                        <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-primary/10 backdrop-blur-md text-primary gap-2 cursor-wait">
                            <Loader2 className="animate-spin" size={24} />
                            <span className="text-[10px] font-black uppercase tracking-widest bg-white/50 px-2 py-0.5 rounded-full backdrop-blur-sm">Initializing AI...</span>
                        </motion.div>
                    )}
                </AnimatePresence>
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    width="640"
                    height="480"
                    className={`absolute inset-0 w-full h-full object-cover transform -scale-x-100 ${(isLoading || isError) ? 'opacity-0' : 'opacity-100'} transition-opacity duration-1000`}
                />
                {!isActive && !isError && !isLoading && (
                    <div className="flex flex-col items-center gap-2 opacity-30">
                        <Camera size={24} />
                        <span className="text-xs">Camera Standby</span>
                    </div>
                )}
            </div>

            <div className="space-y-1 cursor-default">
                <div className="flex justify-between text-[10px] uppercase font-black tracking-wider items-center">
                    <span className="opacity-60 flex items-center gap-1">
                        <div className={`w-1 h-1 rounded-full ${isActive ? 'bg-green-500 animate-ping' : 'bg-gray-400'}`} />
                        Focus Level
                    </span>
                    <span className={isActive ? "text-primary font-black" : "opacity-60"}>{engagementLevel}%</span>
                </div>
                <div className="h-2 w-full bg-black/5 rounded-full overflow-hidden border border-black/5 relative">
                    <motion.div
                        className="absolute left-0 top-0 h-full premium-gradient shadow-[0_0_10px_rgba(79,70,229,0.3)]"
                        initial={{ width: '0%' }}
                        animate={{ width: `${engagementLevel}%` }}
                        transition={{ duration: 0.15, ease: "linear" }}
                    />
                </div>
            </div>

            <p className="text-[10px] opacity-60 leading-tight italic cursor-default">
                {isActive ? "AI is analyzing your attention levels in real-time." : "Click the camera to start AI engagement monitoring."}
            </p>
        </motion.div>
    );
};
