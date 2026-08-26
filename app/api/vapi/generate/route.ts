import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

export async function GET() {
    return Response.json({ success:true, data: 'Thank You!' },{ status: 200});
}

export async function POST(request: Request) {
    const {type,role,level,techstack,amount,userid} = await request.json();
    try {
        const { text: questions } = await generateText({
            model: google("gemini-2.5-flash-lite"),
            prompt: `Prepare structured questions for a job interview.
              The job role is ${role}.
              The job experience level is ${level}.
              The tech stack used in the job is: ${techstack}.
              The focus between behavioural and technical questions should lean towards: ${type}.
              The amount of questions required is: ${amount}.

              Mandatory Guidelines for Question Generation:
              1. Include at least 1 practical coding / algorithmic problem that requires the candidate to write and test code in a code compiler.
              2. Include at least 1-2 questions asking the candidate about their past projects, practical work experience, technical architecture decisions, or key accomplishments.
              3. The remaining questions should cover role-specific technical core concepts and behavioral scenarios.
              4. Please return ONLY a JSON array of clean text questions.
              5. The questions will be spoken by a voice AI assistant, so DO NOT use special characters like "/", "*", or markdown syntax that could distort voice synthesis.
              
              Return format example:
              ["Can you describe a key project you worked on and your specific technical role?", "Write a function to solve [Problem Statement]. Please write and run your solution in the code editor on screen.", "Question 3"]
          `,
        });

        const interview = {
            role: role,
            type: type,
            level: level,
            techstack: techstack.split(","),
            questions: JSON.parse(questions),
            userId: userid,
            finalized: true,
            coverImage: getRandomInterviewCover(),
            createdAt: new Date().toISOString(),
          };
      
          await db.collection("interviews").add(interview);
      
          return Response.json({ success: true }, { status: 200 });

    } catch (error) {
        console.error(error);
        return Response.json({ success:false, error },{ status: 500});
    } 
}