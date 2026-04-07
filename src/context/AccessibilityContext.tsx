"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';

type AccessibilitySettings = {
    contrast: 'normal' | 'high';
    fontSize: 'medium' | 'large' | 'xlarge';
    dyslexicFont: boolean;
    reduceMotion: boolean;
};

type AccessibilityContextType = {
    settings: AccessibilitySettings;
    updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [settings, setSettings] = useState<AccessibilitySettings>({
        contrast: 'normal',
        fontSize: 'medium',
        dyslexicFont: false,
        reduceMotion: false,
    });

    const updateSettings = (newSettings: Partial<AccessibilitySettings>) => {
        setSettings((prev) => ({ ...prev, ...newSettings }));
    };

    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute('data-contrast', settings.contrast);
        root.setAttribute('data-size', settings.fontSize);
        root.setAttribute('data-font', settings.dyslexicFont ? 'dyslexic' : 'normal');

        if (settings.reduceMotion) {
            root.style.setProperty('--glass-blur', '0px');
        } else {
            root.style.setProperty('--glass-blur', '12px');
        }
    }, [settings]);

    return (
        <AccessibilityContext.Provider value={{ settings, updateSettings }}>
            {children}
        </AccessibilityContext.Provider>
    );
};

export const useAccessibility = () => {
    const context = useContext(AccessibilityContext);
    if (!context) {
        throw new Error('useAccessibility must be used within an AccessibilityProvider');
    }
    return context;
};
