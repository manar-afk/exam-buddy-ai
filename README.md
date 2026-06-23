# Exam Buddy AI 🎓

Exam Buddy AI is a web-based educational platform designed to help students learn school topics, practice with interactive quizzes, and track their progress over time. 

Built with **Vite, React, and Vanilla CSS**, the platform features a simple, modern, mobile-friendly interface designed specifically for students with limited technical background (such as rural students in India). It requires **no registration or login**, allowing students to start learning instantly.

The platform supports explanations and interactive quizzes in **English, Hindi (हिन्दी), and Hinglish** (a colloquial mix of Hindi words and English terms written in Latin script).

---

## 🤖 Agentic Architecture

The platform operates on an agentic flow divided into four specialized client-side agents:

1. **Search Agent (`src/agents/searchAgent.js`)**
   - **Role**: Gathers information from trusted educational sources.
   - **Behavior**: In *API Mode*, it queries Gemini with educational instructions to fetch reliable web search grounding data. In *Demo Mode*, it acts as a router, fetching pre-loaded curated resources instantly.

2. **Tutor Agent (`src/agents/tutorAgent.js`)**
   - **Role**: Simplifies concepts, drafts analogies, and structures explanations.
   - **Behavior**: Adapts its language dynamically to the student's selected **Class Level** (Class 1-12) and **Language** (English, Hindi, or Hinglish). In Hinglish mode, it creates natural conversational explanations using popular Indian slang and phonetic structures (e.g. *"Photosynthesis leaves ke andar hota hai..."*).

3. **Quiz Agent (`src/agents/quizAgent.js`)**
   - **Role**: Generates interactive evaluation quizzes and grades responses.
   - **Behavior**: Generates two customized Multiple Choice Questions (MCQs) and one open-ended Short Answer question. It handles immediate visual grading for MCQs, and triggers *AI Grading feedback* or *keyword checking* for short answers to offer constructive guidance.

4. **Progress Agent (`src/agents/progressAgent.js`)**
   - **Role**: Tracks student learning history, active stats, and session logs.
   - **Behavior**: Persists data in `localStorage`. It dynamically evaluates the student's learning **Strengths** and **Weaknesses** by analyzing quiz scores. It also awards gamified **Learning Badges** (like *"Science Star"*, *"Perfect Score"*, or *"Eager Reader"*) to motivate students.

---

## 🌟 Key Features

- **No Login / No Sign Up**: Completely frictionless experience.
- **Offline-First Demo Mode**: Includes preloaded lessons for popular school subjects (Science, Mathematics, English) to test the app out-of-the-box without needing any API keys.
- **Optional Gemini API Mode**: Input a Gemini API Key in the Settings page (saved only in your local browser) to query the AI about *any* school topic.
- **Multilingual Support**: Supports English, Hindi (Devanagari), and Hinglish explanations and quizzes.
- **Progress Dashboard**: Interactive dashboard showcasing total lessons read, quizzes completed, average accuracy, strengths/weaknesses tags, and unlocked achievements.

---

## 🚀 How to Run Locally

To run the application on your computer:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v16.0 or higher recommended).

### 2. Install Dependencies
Open your terminal in the project folder and run:
```bash
npm install
```

### 3. Start Development Server
Run the local dev server:
```bash
npm run dev
```
This will start a local server, usually at `http://localhost:5173`. Open this link in your browser to view the application.

### 4. Build for Production
To compile the project into optimized static files for deployment, run:
```bash
npm run build
```
This creates a `dist/` directory containing the HTML, JS, and CSS files.

---

## 🌐 How to Deploy (For Judges to View)

Since Exam Buddy AI is a client-side static web application, it can be hosted for **free** on multiple cloud platforms without requiring any server backend. Here are the easiest ways to publish it online:

### Option A: Vercel (Recommended - Easiest & Fastest)
1. Install Vercel CLI globally: `npm install -g vercel`
2. Run `vercel` in the project root directory.
3. Log in (or create a free account), link the project, and accept defaults.
4. Vercel will instantly build and host your project, giving you a public URL (e.g. `https://exam-buddy-ai.vercel.app`).

### Option B: Netlify
1. Create a free account on [Netlify](https://www.netlify.com/).
2. Run `npm run build` to generate the `dist` folder.
3. Drag and drop the `dist/` folder directly into Netlify's web dashboard upload panel.
4. You will get a live URL immediately.

### Option C: GitHub Pages
1. Push your code to a public GitHub repository.
2. In the repository settings, navigate to **Pages**.
3. Under *Build and deployment*, set the source to **GitHub Actions** or choose the `main` branch with the `/docs` folder (or use the `gh-pages` npm package to deploy with one command: `npm run deploy`).
