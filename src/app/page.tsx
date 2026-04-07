"use client";

import { motion } from "framer-motion";
import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { EngagementTracker } from "@/components/EngagementTracker";
import { FileToSpeech } from "@/components/FileToSpeech";
import { AIPersonalizer } from "@/components/AIPersonalizer";
import { GamifiedTutor } from "@/components/GamifiedTutor";
import { Brain, Sparkles, Hand, Users, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen selection:bg-primary/30">
      <AccessibilityToolbar />
      <EngagementTracker />

      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        {/* Background Decorative Elements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.1 }}
          transition={{ duration: 2 }}
          className="absolute inset-0 z-0"
        >
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent rounded-full blur-[120px]" />
        </motion.div>

        <div className="relative z-10 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-primary mb-6">
              <Sparkles size={14} />
              Redefining Inclusive Education
            </span>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8">
              InspireAI: <span className="text-transparent bg-clip-text premium-gradient">Empowering Every Learner</span>
            </h1>
            <p className="text-xl md:text-2xl opacity-80 mb-10 leading-relaxed max-w-2xl mx-auto">
              An AI-powered hub designed for neurodiverse and specially-abled students. Personalized, engaging, and accessible for everyone.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => document.getElementById('gamified-tutor')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 rounded-xl premium-gradient text-white font-semibold flex items-center justify-center gap-2 hover:scale-105 transition-transform"
              >
                Get Started Properly <ArrowRight size={20} />
              </button>
              <button
                onClick={() => document.getElementById('personalizer')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 rounded-xl glass font-semibold hover:bg-black/5 transition-colors"
              >
                Explore Personalization
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Demo Section */}
      <section id="personalizer" className="py-24 px-6 bg-secondary/30 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Experience the AI Tutor</h2>
            <p className="opacity-60">See how InspireAI adapts to individual learning needs in real-time.</p>
          </div>
          <AIPersonalizer />
        </div>
      </section>

      {/* Accessibility Tools Section */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute -left-1/4 top-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -z-10" />
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-primary/20 text-sm font-medium text-primary mb-4 shadow-[0_0_15px_rgba(79,70,229,0.15)]">
               Vision Assisted Learning
            </span>
            <h2 className="text-4xl font-bold mb-4">Text-to-Speech Assistant</h2>
            <p className="opacity-60 max-w-xl mx-auto">
              Easily convert any document or text file into a clear, high-quality audio experience, designed specifically for users with visual impairments.
            </p>
          </div>
          <FileToSpeech />
        </div>
      </section>

      {/* Gamified ADHD Section */}
      <section id="gamified-tutor" className="py-24 px-6 relative overflow-hidden bg-secondary/30 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-accent text-sm font-medium text-accent mb-4 shadow-[0_0_15px_rgba(236,72,153,0.15)]">
               ADHD-Friendly Learning
            </span>
            <h2 className="text-4xl font-bold mb-4">Gamified Focus Modules</h2>
            <p className="opacity-60 max-w-xl mx-auto">
              Bite-sized micro-learning with instant dopamine feedback. Maintain your streak to earn clear, visual rewards and badges.
            </p>
          </div>
          <GamifiedTutor />
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: <Brain className="text-primary" />,
              title: "AI Personalization",
              desc: "Dynamic paths that adapt to focus levels and emotional states."
            },
            {
              icon: <Hand className="text-accent" />,
              title: "Inclusive Design",
              desc: "Built-in sign language recognition and dyslexic-friendly features."
            },
            {
              icon: <Users className="text-primary" />,
              title: "Community First",
              desc: "Tools designed with educators and neurodiverse cohorts."
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -5 }}
              className="p-8 glass flex flex-col gap-4"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold">{feature.title}</h3>
              <p className="opacity-70 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  );
}
