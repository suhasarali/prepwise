"use client";

import { useState } from "react";
import Agent from "@/components/Agent";
import ResumeUpload from "@/components/ResumeUpload";

interface InterviewPageClientProps {
  userName: string;
  userId?: string;
}

const InterviewPageClient = ({ userName, userId }: InterviewPageClientProps) => {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  return (
    <>
      <ResumeUpload
        onResumeTextChange={setResumeText}
        onJobDescriptionChange={setJobDescription}
      />
      <Agent
        userName={userName}
        userId={userId}
        type="generate"
        resumeText={resumeText}
        jobDescription={jobDescription}
      />
    </>
  );
};

export default InterviewPageClient;
