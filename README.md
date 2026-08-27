# PrepWise

PrepWise is a modern, AI-powered interview preparation platform designed to help candidates practice, analyze, and excel in technical and behavioral interviews. Featuring real-time voice AI interviewers, on-screen live code execution, presence monitoring, and instant automated feedback, PrepWise provides an immersive end-to-end mock interview experience.

---

## 🌟 Key Features

- 🎙️ **Real-Time Voice AI Mock Interviews**: Conduct natural, real-time voice interviews using Vapi AI Assistants.
- 📝 **AI Interview Generation**: Dynamically generate role-specific coding, technical, and behavioral interview questions customized with optional Resume & Job Description input.
- 💻 **Interactive Live Code Editor**: Integrated Monaco Code Editor for candidates to write, test, and execute solutions directly on screen during coding questions.
- 👁️ **Presence & Compliance Monitor**: Real-time camera presence detection powered by MediaPipe to encourage focused interview behavior.
- 📄 **Resume & Job Description Parsing**: Upload your resume PDF/text and job descriptions to tailor the voice assistant and generated question flow.
- 📊 **Detailed Feedback & Analytics**: Instant scoring breakdown across Communication, Technical Knowledge, Problem Solving, Cultural Fit, and Confidence, alongside detailed strengths and improvement areas.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router with Turbopack), [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/), Lucide Icons
- **Voice AI**: [@vapi-ai/web SDK](https://vapi.ai/) (Vapi Assistants)
- **Generative AI**: [Google Gemini AI SDK](https://ai.google.dev/) (`gemini-2.5-flash-lite`) via `@ai-sdk/google`
- **Database & Auth**: [Firebase Admin SDK](https://firebase.google.com/) & Firebase Client SDK
- **Code Editor**: [@monaco-editor/react](https://github.com/suren-atoyan/monaco-react)
- **Camera / Computer Vision**: [@mediapipe/face_detection](https://google.github.io/mediapipe/) & `@mediapipe/camera_utils`

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/suhasarali/prepwise.git
cd prepwise
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_PRIVATE_KEY="your-firebase-private-key"
FIREBASE_CLIENT_EMAIL="your-firebase-client-email"

# Google Gemini AI Key
GOOGLE_GENERATIVE_AI_API_KEY="your-google-gemini-api-key"

# Vapi Voice AI Tokens (Assistants)
NEXT_PUBLIC_VAPI_WEB_TOKEN="your-vapi-web-token"
NEXT_PUBLIC_VAPI_ASSISTANT_ID="your-vapi-assistant-id" # (Optional: falls back to NEXT_PUBLIC_VAPI_WORKFLOW_ID or built-in generatorAssistant)
NEXT_PUBLIC_VAPI_WORKFLOW_ID="your-vapi-workflow-id"  # Legacy fallback

# Application Base URL
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

> **Note on Vapi Migration**: Vapi Workflows were retired on August 18, 2026. PrepWise uses Vapi Assistants (`vapi.start(assistant, ...)`). If `NEXT_PUBLIC_VAPI_ASSISTANT_ID` is omitted, the app automatically falls back to the built-in `generatorAssistant` definition.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
prepwise/
├── app/                      # Next.js App Router (Pages, Layouts & API Routes)
│   ├── (auth)/               # Authentication routes (sign-in, sign-up)
│   ├── (root)/               # Main application pages (dashboard, interviews, feedback)
│   └── api/                  # API endpoints (Vapi generate webhook)
├── components/               # Core React UI & Client Components
│   ├── Agent.tsx             # Vapi voice AI agent orchestrator
│   ├── CodeEditor.tsx        # Live Monaco Code Editor
│   ├── PresenceMonitor.tsx   # Camera presence monitoring
│   └── ResumeUpload.tsx      # Resume & Job Description uploader
├── constants/                # Assistant definitions (Interviewer, Generator) & schemas
├── firebase/                 # Firebase Admin initialization & config
├── lib/                      # Helper utilities & Server Actions
└── types/                    # TypeScript interfaces & type definitions
```

---

