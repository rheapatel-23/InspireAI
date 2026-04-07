"use client";

import React from 'react';
import { useAccessibility } from '@/context/AccessibilityContext';
import { Eye, Type, Accessibility, Moon, Sun, Move } from 'lucide-react';

export const AccessibilityToolbar: React.FC = () => {
    const { settings, updateSettings } = useAccessibility();

    return (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 p-2 glass">
            {/* Contrast Toggle */}
            <button
                onClick={() => updateSettings({ contrast: settings.contrast === 'normal' ? 'high' : 'normal' })}
                className="p-3 hover:bg-black/5 rounded-full transition-all hover:scale-110 active:scale-95 cursor-pointer"
                title="Toggle Contrast"
            >
                {settings.contrast === 'normal' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {/* Font Size Toggle */}
            <button
                onClick={() => {
                    const sizes: ('medium' | 'large' | 'xlarge')[] = ['medium', 'large', 'xlarge'];
                    const currentIndex = sizes.indexOf(settings.fontSize);
                    const nextIndex = (currentIndex + 1) % sizes.length;
                    updateSettings({ fontSize: sizes[nextIndex] });
                }}
                className="p-3 hover:bg-black/5 rounded-full transition-all hover:scale-110 active:scale-95 cursor-pointer"
                title="Cycle Text Size"
            >
                <Type size={20} />
            </button>

            {/* Dyslexic Font Toggle */}
            <button
                onClick={() => updateSettings({ dyslexicFont: !settings.dyslexicFont })}
                className={`p-3 hover:bg-black/5 rounded-full transition-all hover:scale-110 active:scale-95 cursor-pointer ${settings.dyslexicFont ? 'text-primary' : ''}`}
                title="Dyslexia Friendly Font"
            >
                <Accessibility size={20} />
            </button>

            {/* Reduce Motion Toggle */}
            <button
                onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}
                className={`p-3 hover:bg-black/5 rounded-full transition-all hover:scale-110 active:scale-95 cursor-pointer ${settings.reduceMotion ? 'opacity-50' : ''}`}
                title="Reduce Motion"
            >
                <Move size={20} />
            </button>
        </div>
    );
};
