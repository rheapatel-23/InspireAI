import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export type StudentProfile = {
    requirement: "NEURODIVERSE_ADHD" | "NEURODIVERSE_AUTISM" | "VISUALLY_IMPAIRED" | "HEARING_IMPAIRED" | "GENERAL";
    interests: string[];
    currentGoal: string;
};

export async function generateLearningPath(profile: StudentProfile) {
    if (!genAI) {
        // High-quality mockup fallback for demo purposes
        return {
            title: `Path for ${profile.currentGoal}`,
            modules: [
                { id: '1', title: 'Introduction to Concepts', type: 'video', duration: '5m' },
                { id: '2', title: 'Interactive Challenge', type: 'game', level: 'easy' },
                { id: '3', title: 'Creative Application', type: 'project', duration: '15m' }
            ],
            recommendation: "Focus on short sessions with frequent breaks to maintain high engagement."
        };
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
    Generate a personalized learning path for a student with the following profile:
    - Requirement: ${profile.requirement}
    - Interests: ${profile.interests.join(", ")}
    - Learning Goal: ${profile.currentGoal}

    Return a JSON structure with "title", "modules" (list of objects with id, title, type, duration), and "recommendation".
    Adapt the teaching style:
    - For ADHD: Visual, gamified, short bursts (5-10 min).
    - For Autism: Structured, predictable, step-by-step.
    - For Visually Impaired: Audio-focused, descriptive.
  `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    try {
        return JSON.parse(response.text());
    } catch (e) {
        return { error: "Failed to parse AI response", raw: response.text() };
    }
}

export async function generateQuizFromText(text: string) {
    if (!genAI) {
        return {
            title: "Demo AI Quiz (No API Key)",
            questions: [
                { question: "What is 2 + 2?", options: ["3", "4", "5", "6"], correctIdx: 1 },
                { question: "Is the AI API Key missing?", options: ["Yes", "No"], correctIdx: 0 }
            ]
        };
    }

    // Use gemini-pro for guaranteed compatibility with the installed SDK version
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Truncate text to avoid enormous token usage if it's a massive book
    const safeText = text.substring(0, 15000);

    const prompt = `
    You are an expert tutor creating study material for an ADHD student. 
    Read the following text extract from their study material and generate a short 3-5 question multiple-choice quiz.
    The questions should be clear, concise, and highly relevant to the core concepts.

    TEXT EXTRACT:
    """${safeText}"""

    Respond EXACTLY with a raw JSON object (no markdown formatting, no backticks).
    Format must match this TypeScript interface:
    {
      "title": "A short, engaging title based on the text",
      "questions": [
        {
          "question": "The question text",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctIdx": 0
        }
      ]
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        let responseText = result.response.text().trim();
        // Remove markdown formatting robustly
        responseText = responseText.replace(/^\s*```json\s*/i, '').replace(/^\s*```\s*/, '').replace(/\s*```\s*$/, '').trim();
        
        return JSON.parse(responseText);
    } catch (e: any) {
        console.error("AI Quiz Gen Error full details:", e);
        throw new Error(`AI Error: ${e.message || "Unknown error occurred during generation."}`);
    }
}
