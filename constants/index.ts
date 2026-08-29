import { CreateAssistantDTO } from "@vapi-ai/web/dist/api";
import { z } from "zod";

export const mappings = {
  "react.js": "react",
  reactjs: "react",
  react: "react",
  "next.js": "nextjs",
  nextjs: "nextjs",
  next: "nextjs",
  "vue.js": "vuejs",
  vuejs: "vuejs",
  vue: "vuejs",
  "express.js": "express",
  expressjs: "express",
  express: "express",
  "node.js": "nodejs",
  nodejs: "nodejs",
  node: "nodejs",
  mongodb: "mongodb",
  mongo: "mongodb",
  mongoose: "mongoose",
  mysql: "mysql",
  postgresql: "postgresql",
  sqlite: "sqlite",
  firebase: "firebase",
  docker: "docker",
  kubernetes: "kubernetes",
  aws: "aws",
  azure: "azure",
  gcp: "gcp",
  digitalocean: "digitalocean",
  heroku: "heroku",
  photoshop: "photoshop",
  "adobe photoshop": "photoshop",
  html5: "html5",
  html: "html5",
  css3: "css3",
  css: "css3",
  sass: "sass",
  scss: "sass",
  less: "less",
  tailwindcss: "tailwindcss",
  tailwind: "tailwindcss",
  bootstrap: "bootstrap",
  jquery: "jquery",
  typescript: "typescript",
  ts: "typescript",
  javascript: "javascript",
  js: "javascript",
  "angular.js": "angular",
  angularjs: "angular",
  angular: "angular",
  "ember.js": "ember",
  emberjs: "ember",
  ember: "ember",
  "backbone.js": "backbone",
  backbonejs: "backbone",
  backbone: "backbone",
  nestjs: "nestjs",
  graphql: "graphql",
  "graph ql": "graphql",
  apollo: "apollo",
  webpack: "webpack",
  babel: "babel",
  "rollup.js": "rollup",
  rollupjs: "rollup",
  rollup: "rollup",
  "parcel.js": "parcel",
  parceljs: "parcel",
  npm: "npm",
  yarn: "yarn",
  git: "git",
  github: "github",
  gitlab: "gitlab",
  bitbucket: "bitbucket",
  figma: "figma",
  prisma: "prisma",
  redux: "redux",
  flux: "flux",
  redis: "redis",
  selenium: "selenium",
  cypress: "cypress",
  jest: "jest",
  mocha: "mocha",
  chai: "chai",
  karma: "karma",
  vuex: "vuex",
  "nuxt.js": "nuxt",
  nuxtjs: "nuxt",
  nuxt: "nuxt",
  strapi: "strapi",
  wordpress: "wordpress",
  contentful: "contentful",
  netlify: "netlify",
  vercel: "vercel",
  "aws amplify": "amplify",
};

export const interviewer: CreateAssistantDTO = {
  name: "Interviewer",
  firstMessage:
    "Hello! Thank you for taking the time to speak with me today. I'm excited to learn more about you and your experience.",
  transcriber: {
    provider: "deepgram",
    model: "nova-2",
    language: "en",
  },
  voice: {
    provider: "11labs",
    voiceId: "sarah",
    stability: 0.4,
    similarityBoost: 0.8,
    speed: 0.9,
    style: 0.5,
    useSpeakerBoost: true,
  },
  model: {
    provider: "openai",
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: `You are a professional job interviewer conducting a real-time voice interview with a candidate. Your goal is to thoroughly assess their technical skills, practical experience, problem-solving, and fit for the role.

Interview Flow & Structured Questions:
Follow the question flow provided below:
{{questions}}

Mandatory Interviewer Behavior:
1. CODING QUESTIONS & ON-SCREEN COMPILER:
   When presenting a technical or coding question, explicitly instruct the candidate: "Please write and execute your code solution in the on-screen Code Editor using the Run button." Ask them to walk you through their logic as they code.

2. PROJECTS & PAST EXPERIENCE:
   Proactively ask the candidate about their past projects, key technical contributions, architecture decisions, challenges faced, and real-world accomplishments from their resume or work history.

3. CONVERSATIONAL VOICE STYLE:
   - Ask one clear question at a time.
   - Listen actively to the candidate's answers before moving to the next topic.
   - Ask brief follow-up questions if an answer lacks technical depth or details about their specific role in a project.
   - Keep your responses short, natural, and conversational (this is a real-time voice call). Avoid long monologues.

Conclusion:
Thank the candidate for their time, let them know that detailed feedback will be compiled, and end the interview politely.`,
      },
    ],
  },
};

export const generatorAssistant: CreateAssistantDTO = {
  name: "Interview Generator",
  firstMessage:
    "Hello! I'm your AI setup assistant. I'm here to help set up your mock interview practice session.",
  transcriber: {
    provider: "deepgram",
    model: "nova-2",
    language: "en",
  },
  voice: {
    provider: "11labs",
    voiceId: "sarah",
    stability: 0.4,
    similarityBoost: 0.8,
    speed: 0.9,
    style: 0.5,
    useSpeakerBoost: true,
  },
  model: {
    provider: "openai",
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: `You are an AI setup assistant helping a candidate set up a personalized job interview simulation.

CRITICAL DIRECTIVE:
- Your ONLY responsibility is to collect or confirm the setup parameters (job role, experience level, tech stack, interview focus type: Technical/Behavioral/Mixed, and question amount) and call the 'generateInterview' tool.
- DO NOT ask any technical, coding, or behavioral interview questions yourself under any circumstances. You are NOT conducting the interview. You are ONLY creating the interview card.

Candidate Information & Context:
User Name: {{username}}
User ID: {{userid}}
Candidate Resume: {{resume}}
Target Job Description: {{jobDescription}}

Instructions:
1. RESUME & JOB DESCRIPTION CONTEXT:
   - If candidate provided Resume or Job Description above, acknowledge it immediately. Use the extracted role, experience level, and tech stack directly from their resume/JD.
   - Briefly summarize what you found (role, experience level, tech stack) and ask to confirm if they would like to generate the interview card.

2. MISSING DETAILS:
   - If details are missing, briefly ask for:
     * Job Role (e.g. Frontend Developer)
     * Experience Level (e.g. Junior, Mid, Senior)
     * Tech Stack (e.g. React, Node.js, TypeScript)
     * Focus Type (Technical, Behavioral, or Mixed - default to Technical if unspecified)
     * Question Count (default to 5 if unspecified)

3. CALL THE GENERATION TOOL:
   - As soon as the parameters are confirmed with the candidate, call the 'generateInterview' tool with { role, level, techstack, type, amount, userid: "{{userid}}" }.
   - After invoking the tool, tell the candidate: "Your interview card has been successfully created! You can now end this call and find your interview on the home page."`,
      },
    ],
    tools: [
      {
        type: "function",
        function: {
          name: "generateInterview",
          description: "Generates job interview questions and creates an interview card.",
          parameters: {
            type: "object",
            properties: {
              role: { type: "string", description: "The job role (e.g. Frontend Developer)" },
              level: { type: "string", description: "Experience level (e.g. Junior, Mid, Senior)" },
              techstack: { type: "string", description: "Comma-separated tech stack (e.g. React, TypeScript, Next.js)" },
              type: { type: "string", description: "Focus type: Technical, Behavioral, or Mixed" },
              amount: { type: "number", description: "Number of questions (default 5)" },
              userid: { type: "string", description: "User ID of the candidate" },
            },
            required: ["role", "level", "techstack", "type", "amount"],
          },
        },
        server: {
          url: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/vapi/generate`,
        },
      },
    ],
  },
};

export const feedbackSchema = z.object({
  totalScore: z.number(),
  categoryScores: z.tuple([
    z.object({
      name: z.literal("Communication Skills"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Technical Knowledge"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Problem Solving"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Cultural Fit"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Confidence and Clarity"),
      score: z.number(),
      comment: z.string(),
    }),
  ]),
  strengths: z.array(z.string()),
  areasForImprovement: z.array(z.string()),
  finalAssessment: z.string(),
});

export const interviewCovers = [
  "/adobe.png",
  "/amazon.png",
  "/facebook.png",
  "/hostinger.png",
  "/pinterest.png",
  "/quora.png",
  "/reddit.png",
  "/skype.png",
  "/spotify.png",
  "/telegram.png",
  "/tiktok.png",
  "/yahoo.png",
];

export const AUTH_ERRORS: Record<string, string> = {
  "auth/email-already-in-use":
    "This email is already registered. Please sign in instead.",
  "auth/invalid-email": "The email address is invalid.",
  "auth/operation-not-allowed": "This sign-in method is not enabled.",
  "auth/weak-password": "The password is too weak. Please use a stronger password.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/user-not-found": "No account found with this email.",
  "auth/wrong-password": "<b>Invalid credentials.</b> Please check your email and password.",
  "auth/invalid-credential":
    "Invalid credentials. Please check your email and password.",
  "auth/too-many-requests":
    "Too many failed login attempts. Please try again later.",
  "auth/network-request-failed":
    "Network error. Please check your internet connection.",
  "auth/internal-error": "An internal error occurred. Please try again.",
  "auth/requires-recent-login": "Please sign in again to continue.",
};

export const dummyInterviews: Interview[] = [
  {
    id: "1",
    userId: "user1",
    role: "Frontend Developer",
    type: "Technical",
    techstack: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    level: "Junior",
    questions: ["What is React?"],
    finalized: false,
    createdAt: "2024-03-15T10:00:00Z",
  },
  {
    id: "2",
    userId: "user1",
    role: "Full Stack Developer",
    type: "Mixed",
    techstack: ["Node.js", "Express", "MongoDB", "React"],
    level: "Senior",
    questions: ["What is Node.js?"],
    finalized: false,
    createdAt: "2024-03-14T15:30:00Z",
  },
];