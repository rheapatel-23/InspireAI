"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Zap, ChevronRight, CheckCircle2, XCircle, Focus, RotateCcw, BookOpen, ArrowLeft, PlayCircle, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const LESSON_LIBRARY = [
  {
    id: "astro",
    status: "ongoing",
    title: "Astrophysics Core",
    description: "The Solar System and celestial mechanics.",
    questions: [
      { question: "Which planet is known as the 'Red Planet'?", options: ["Venus", "Mars", "Jupiter", "Saturn"], correctIdx: 1 },
      { question: "What is the largest planet in our solar system?", options: ["Earth", "Neptune", "Jupiter", "Uranus"], correctIdx: 2 },
      { question: "Which celestial body is at the center of our solar system?", options: ["The Moon", "The Sun", "Earth", "Black Hole"], correctIdx: 1 }
    ]
  },
  {
    id: "math",
    status: "completed",
    title: "Mental Math",
    description: "Lightning reflexes and foundational calculations.",
    questions: [
      { question: "What is 15 + 27?", options: ["42", "32", "52", "45"], correctIdx: 0 },
      { question: "What is 8 multiplied by 7?", options: ["54", "56", "64", "48"], correctIdx: 1 },
      { question: "What is the square root of 81?", options: ["7", "8", "9", "10"], correctIdx: 2 }
    ]
  }
];

export const GamifiedTutor: React.FC = () => {
  const [view, setView] = useState<"selection" | "quiz">("selection");
  const [activeLessonId, setActiveLessonId] = useState(LESSON_LIBRARY[0].id);
  const activeLesson = LESSON_LIBRARY.find(l => l.id === activeLessonId)!;

  const [currentQ, setCurrentQ] = useState(0);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [badges, setBadges] = useState<string[]>([]);

  const handleAnswer = (idx: number) => {
    if (selectedAns !== null) return;
    
    setSelectedAns(idx);
    const correct = idx === activeLesson.questions[currentQ].correctIdx;
    setIsCorrect(correct);

    if (correct) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setScore(prev => prev + 100 * (1 + newStreak * 0.1));
      
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 }, colors: ['#4f46e5', '#10b981', '#fbbf24'] });

      if (newStreak === 3 && !badges.includes('Hyper-Focus')) {
        setBadges(prev => [...prev, 'Hyper-Focus']);
        setTimeout(() => triggerGrandConfetti(), 500);
      }
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      setSelectedAns(null);
      setIsCorrect(null);
      if (currentQ < activeLesson.questions.length - 1) {
        setCurrentQ(prev => prev + 1);
      } else {
        setIsFinished(true);
        triggerGrandConfetti();
      }
    }, 1500);
  };

  const triggerGrandConfetti = () => {
    const duration = 2000;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#4f46e5', '#fbbf24'] });
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#10b981', '#ec4899'] });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  const startLesson = (id: string) => {
    setActiveLessonId(id);
    setCurrentQ(0);
    setScore(0);
    setStreak(0);
    setBadges([]);
    setIsFinished(false);
    setView("quiz");
  };

  const backToMenu = () => {
    setView("selection");
  };

  if (view === "selection") {
    const ongoing = LESSON_LIBRARY.filter(l => l.status === "ongoing");
    const completed = LESSON_LIBRARY.filter(l => l.status === "completed");

    return (
      <div className="w-full max-w-4xl mx-auto glass p-6 md:p-10 rounded-3xl border-2 border-primary/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
        
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold mb-2">Select a Course</h2>
          <p className="opacity-60">Choose an ongoing path or review a completed course.</p>
        </div>

        <div className="flex flex-col gap-10">
          {/* Ongoing section */}
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
              <PlayCircle size={20} /> Ongoing Courses
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ongoing.map(lesson => (
                <button 
                  key={lesson.id} 
                  onClick={() => startLesson(lesson.id)}
                  className="p-6 rounded-2xl border-2 border-primary/20 hover:border-primary/50 premium-gradient group text-left transition-all hover:scale-[1.02] shadow-lg"
                >
                  <h4 className="text-lg font-bold text-white mb-2">{lesson.title}</h4>
                  <p className="text-white/70 text-sm mb-4">{lesson.description}</p>
                  <span className="text-white font-bold text-sm bg-black/20 px-3 py-1 rounded-full inline-flex items-center gap-2 w-max">
                    Resume Course <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Completed section */}
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-green-500">
              <CheckCircle size={20} /> Completed Courses
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completed.map(lesson => (
                <button 
                  key={lesson.id} 
                  onClick={() => startLesson(lesson.id)}
                  className="p-6 rounded-2xl glass border-2 border-transparent hover:border-green-500/30 group text-left transition-all hover:scale-[1.02]"
                >
                  <h4 className="text-lg font-bold mb-2">{lesson.title}</h4>
                  <p className="opacity-60 text-sm mb-4">{lesson.description}</p>
                  <span className="text-green-500 font-bold text-sm bg-green-500/10 px-3 py-1 rounded-full inline-flex items-center gap-2 w-max">
                    Review Again <RotateCcw size={14} className="group-hover:-rotate-90 transition-transform" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Quiz View
  return (
    <div className="w-full max-w-4xl mx-auto glass p-6 md:p-10 rounded-3xl border-2 border-primary/10 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -z-10" />

      {/* Header / HUD */}
      <div className="flex flex-col gap-4 mb-8 pb-6 border-b border-white/5">
        <button onClick={backToMenu} className="w-max text-[10px] uppercase font-black tracking-widest opacity-50 hover:opacity-100 flex items-center gap-2 transition-opacity">
           <ArrowLeft size={12} /> Back to Courses
        </button>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">{activeLesson.title}</h2>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl border border-primary/10">
              <Zap className={streak > 0 ? "text-yellow-400 fill-yellow-400 animate-pulse" : "opacity-30"} size={18} />
              <span className="font-bold">Streak: {streak}</span>
            </div>
            <div className="flex items-center gap-2 premium-gradient text-white px-4 py-2 rounded-xl shadow-lg">
              <Star className="fill-white" size={18} />
              <span className="font-bold">{Math.round(score)} XP</span>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col gap-8">
            <div className="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
              <motion.div className="h-full premium-gradient" initial={{ width: `${(currentQ / activeLesson.questions.length) * 100}%` }} animate={{ width: `${((currentQ + 1) / activeLesson.questions.length) * 100}%` }} />
            </div>

            <div className="text-center py-6">
              <h3 className="text-3xl md:text-4xl font-bold leading-tight">{activeLesson.questions[currentQ].question}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeLesson.questions[currentQ].options.map((opt, idx) => {
                const isSelected = selectedAns === idx;
                const isCorrectAns = idx === activeLesson.questions[currentQ].correctIdx;
                let btnStyle = "glass hover:bg-white/40 border-2 border-transparent hover:border-primary/20 hover:scale-[1.02]";
                
                if (selectedAns !== null) {
                  if (isSelected && isCorrect) btnStyle = "bg-green-500/10 border-2 border-green-500 text-green-700 shadow-[0_0_20px_rgba(34,197,94,0.2)]";
                  else if (isSelected && !isCorrect) btnStyle = "bg-red-500/10 border-2 border-red-500 text-red-700";
                  else if (isCorrectAns) btnStyle = "bg-green-500/10 border-2 border-green-500 text-green-700 opacity-50"; 
                  else btnStyle = "glass opacity-30 grayscale";
                }

                return (
                  <button key={idx} onClick={() => handleAnswer(idx)} disabled={selectedAns !== null} className={`p-6 rounded-2xl text-lg font-semibold transition-all duration-300 flex items-center justify-between group ${btnStyle}`}>
                    <span>{opt}</span>
                    {isSelected && isCorrect && <CheckCircle2 className="text-green-500 animate-bounce" />}
                    {isSelected && !isCorrect && <XCircle className="text-red-500" />}
                    {selectedAns === null && <ChevronRight className="opacity-0 group-hover:opacity-50 transition-opacity" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div key="results" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-12 text-center gap-6">
            <div className="w-24 h-24 rounded-full premium-gradient flex items-center justify-center text-white shadow-[0_0_40px_rgba(79,70,229,0.4)] mb-4">
              <Trophy size={48} />
            </div>
            <h2 className="text-4xl font-bold">Lesson Complete!</h2>
            <p className="text-xl opacity-60">You earned <span className="text-primary font-bold">{Math.round(score)} XP</span></p>

            {badges.length > 0 && (
              <div className="flex flex-col items-center gap-3 mt-4">
                <span className="text-sm font-bold uppercase tracking-widest opacity-50">Badges Earned</span>
                <div className="flex gap-4">
                  {badges.map(badge => (
                    <motion.div key={badge} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="px-6 py-3 glass rounded-full border-2 border-yellow-400/30 flex items-center gap-2 shadow-[0_0_15px_rgba(250,204,21,0.2)]">
                      <Zap className="fill-yellow-400 text-yellow-400" size={16} />
                      <span className="font-bold text-yellow-600">{badge}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <button onClick={() => startLesson(activeLesson.id)} className="px-8 py-4 rounded-xl glass font-bold hover:bg-black/5 transition-colors flex items-center gap-2">
                <RotateCcw size={18} /> Play Again
              </button>
              <button onClick={backToMenu} className="px-8 py-4 rounded-xl premium-gradient text-white font-bold hover:scale-105 transition-transform flex items-center gap-2">
                <ArrowLeft size={18} /> Return to Courses
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
