import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

export async function GET() {
    return Response.json({ success:true, data: 'Thank You!' },{ status: 200});
}

export async function POST(request: Request) {
    try {
        let body: any = {};
        try {
            body = await request.json();
        } catch {
            return Response.json({ success: false, error: "Invalid JSON" }, { status: 400 });
        }

        let type = body.type;
        let role = body.role;
        let level = body.level;
        let techstack = body.techstack;
        let amount = body.amount;
        let userid = body.userid || body.userId;

        let resumeText = body.resumeText || body.resume;
        let jobDescription = body.jobDescription;

        // Support Vapi tool-calls payload structure
        const toolCall = body.message?.toolCalls?.[0] || body.toolCall;
        const toolCallId = toolCall?.id;

        if (toolCall) {
            const args = typeof toolCall.function?.arguments === "string"
                ? JSON.parse(toolCall.function.arguments)
                : (toolCall.function?.arguments || toolCall.function?.parameters || {});

            type = type || args.type;
            role = role || args.role;
            level = level || args.level;
            techstack = techstack || args.techstack;
            amount = amount || args.amount;
            userid = userid || args.userid || args.userId;
            resumeText = resumeText || args.resumeText || args.resume;
            jobDescription = jobDescription || args.jobDescription;
        }

        // Apply sensible defaults if missing
        type = type || "Technical";
        role = role || "Software Engineer";
        level = level || "entry level";
        techstack = typeof techstack === "string" ? techstack : Array.isArray(techstack) ? techstack.join(",") : "General Tech";
        amount = amount ? Number(amount) : 5;
        userid = userid || "anonymous";

        const { text: rawQuestions } = await generateText({
            model: google("gemini-2.5-flash-lite"),
            prompt: `Prepare structured questions for a job interview.
              The job role is ${role}.
              The job experience level is ${level}.
              The tech stack used in the job is: ${techstack}.
              The focus between behavioural and technical questions should lean towards: ${type}.
              The amount of questions required is: ${amount}.
              ${resumeText ? `Candidate Resume Context: ${resumeText}` : ""}
              ${jobDescription ? `Target Job Description Context: ${jobDescription}` : ""}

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

        const cleanedText = rawQuestions.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsedQuestions = JSON.parse(cleanedText);

        const interview = {
            role: role,
            type: type,
            level: level,
            techstack: techstack.split(",").map((s: string) => s.trim()),
            questions: parsedQuestions,
            userId: userid,
            finalized: true,
            coverImage: getRandomInterviewCover(),
            createdAt: new Date().toISOString(),
          };
      
          await db.collection("interviews").add(interview);
      
          return Response.json({ 
              success: true,
              results: toolCallId ? [
                  {
                      toolCallId: toolCallId,
                      result: "Interview card created successfully!"
                  }
              ] : undefined
          }, { status: 200 });

    } catch (error) {
        console.error("Error generating interview:", error);
        return Response.json({ success: false, error: String(error) }, { status: 500 });
    } 
}