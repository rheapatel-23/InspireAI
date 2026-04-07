# InspireAI: Inclusive Learning for Neurodiverse Students

**InspireAI** is a next-generation educational platform designed to bridge the gap for neurodiverse and specially-abled learners. By combining **Generative AI** with **Real-time Computer Vision**, InspireAI creates a personalized, adaptive learning environment that adjusts to a student's focus levels and specific learning requirements.

## Key Features

*   **Designed and built InspireAI**, an AI-driven accessibility platform for neurodiverse and specially-abled students, securing **3rd place** in a 4-member team hackathon.
*   **Architected a "Personalizer" engine** using **Next.js and Google Gemini API** to generate real-time, adaptive learning paths tailored to specific needs like ADHD, Autism, and Visual Impairment.
*   **Developed a real-time engagement monitor** using **MediaPipe (Computer Vision)** to track student focus via head-tracking, providing immediate visual feedback to assist ADHD learners in maintaining concentration.
*   **Engineered an inclusive accessibility suite** featuring a custom **File-to-Speech** (PDF/TXT) converter and highly interactive, gamified micro-learning modules built with **Framer Motion** to maximize student retention and engagement.

## Technical Stack

*   **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Framer Motion
*   **AI/ML:** Google Gemini API (LLM), MediaPipe Face Landmarker
*   **Tools:** Lucide React, PDF.js, canvas-confetti, Prisma

## Getting Started

First, install dependencies:

```bash
npm install
```

Next, set up your environment variables by creating a `.env` file:

```env
NEXT_PUBLIC_GEMINI_API_KEY="your-gemini-api-key-here"
```

Finally, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Learn More

To learn more about the technologies used in this project:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Google AI Studio (Gemini)](https://aistudio.google.com/) - explore Generative AI models.
- [MediaPipe Solutions](https://developers.google.com/mediapipe/solutions/guide) - real-time device intelligence.

## Deployment

This project is optimized for deployment on the [Vercel Platform](https://vercel.com/new). Make sure to add your `NEXT_PUBLIC_GEMINI_API_KEY` to the Vercel environment variables during setup.
