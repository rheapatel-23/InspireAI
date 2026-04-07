"use client";

import React, { useState } from 'react';
import { generateLearningPath, StudentProfile } from '@/lib/ai';
import { Sparkles, Loader2, BookOpen, Gamepad2, Rocket, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AIPersonalizer: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [path, setPath] = useState<any>(null);
    const [goal, setGoal] = useState("");
    const [requirement, setRequirement] = useState<StudentProfile["requirement"]>("GENERAL");

    const handleGenerate = async () => {
        if (!goal) return;
        setLoading(true);
        const result = await generateLearningPath({
            requirement,
            interests: ["AI", "Gaming"],
            currentGoal: goal
        });
        setPath(result);
        setLoading(false);
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-8 glass space-y-8">
            <div className="space-y-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Sparkles className="text-primary" />
                    AI Learning Tutor
                </h2>
                <p className="opacity-70">Tell me what you want to learn, and I&apos;ll create a path tailored just for you.</p>
            </div>

            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold opacity-60">I am a student with...</label>
                    <select
                        value={requirement}
                        onChange={(e) => setRequirement(e.target.value as any)}
                        className="w-full p-3 rounded-xl glass border-none focus:ring-2 ring-primary transition-all outline-none"
                    >
                        <option value="GENERAL">General Learning Style</option>
                        <option value="NEURODIVERSE_ADHD">ADHD (Prefers interactive/short bursts)</option>
                        <option value="NEURODIVERSE_AUTISM">Autism (Prefers structure/repetition)</option>
                        <option value="VISUALLY_IMPAIRED">Visual Impairment (Prefers audio/description)</option>
                    </select>
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold opacity-60">I want to learn about...</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="e.g. How black holes work, or basic Algebra"
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            className="flex-1 p-3 rounded-xl glass border-none focus:ring-2 ring-primary transition-all outline-none"
                        />
                        <button
                            onClick={handleGenerate}
                            disabled={loading || !goal}
                            className="px-6 py-3 premium-gradient text-white rounded-xl font-bold disabled:opacity-50 flex items-center gap-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={18} /> : <Rocket size={18} />}
                            Generate
                        </button>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {path && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6 pt-6 border-t border-black/5"
                    >
                        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex gap-3">
                            <Info className="text-primary shrink-0" size={20} />
                            <p className="text-sm italic opacity-80">{path.recommendation}</p>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-bold text-lg">{path.title}</h3>
                            <div className="space-y-3">
                                {path.modules.map((m: any, i: number) => (
                                    <motion.div
                                        key={m.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="p-4 glass flex items-center gap-4 hover:border-primary/30 transition-colors cursor-pointer"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
                                            {m.type === 'video' ? <BookOpen size={18} /> : <Gamepad2 size={18} />}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-bold text-sm">{m.title}</div>
                                            <div className="text-xs opacity-50 uppercase tracking-widest font-bold">
                                                {m.type} • {m.duration || m.level}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
