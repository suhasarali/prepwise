"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";

interface ResumeUploadProps {
  onResumeTextChange: (text: string) => void;
  onJobDescriptionChange: (text: string) => void;
}

const ResumeUpload = ({
  onResumeTextChange,
  onJobDescriptionChange,
}: ResumeUploadProps) => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showResumePreview, setShowResumePreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parsePDF = useCallback(
    async (file: File) => {
      setIsParsing(true);
      setParseError(null);

      try {
        const pdfjsLib = await import("pdfjs-dist");

        // Set the worker source
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        let fullText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(" ");
          fullText += pageText + "\n\n";
        }

        const cleanedText = fullText.trim();
        setResumeText(cleanedText);
        onResumeTextChange(cleanedText);
      } catch (err) {
        console.error("PDF parsing error:", err);
        setParseError("Failed to parse PDF. Please try a different file.");
      } finally {
        setIsParsing(false);
      }
    },
    [onResumeTextChange]
  );

  const handleFileSelect = useCallback(
    (file: File) => {
      // Validate file type
      if (file.type !== "application/pdf") {
        setParseError("Please upload a PDF file only.");
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setParseError("File size must be under 5MB.");
        return;
      }

      setResumeFile(file);
      setParseError(null);
      parsePDF(file);
    },
    [parsePDF]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleRemoveFile = useCallback(() => {
    setResumeFile(null);
    setResumeText("");
    setParseError(null);
    setShowResumePreview(false);
    onResumeTextChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [onResumeTextChange]);

  const handleJDChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const text = e.target.value;
      setJobDescription(text);
      onJobDescriptionChange(text);
    },
    [onJobDescriptionChange]
  );

  return (
    <div className="resume-upload-wrapper">
      <div className="resume-upload-grid">
        {/* Resume Upload Section */}
        <div className="resume-upload-section">
          <div className="resume-upload-label">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-primary-200)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span>Upload Resume</span>
          </div>

          {!resumeFile ? (
            <div
              className={`resume-dropzone ${isDragging ? "dragging" : ""}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleInputChange}
                className="hidden"
              />

              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke={isDragging ? "var(--color-primary-200)" : "#6870a6"}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>

              <p className="resume-dropzone-text">
                {isDragging
                  ? "Drop your resume here"
                  : "Drag & drop your resume PDF"}
              </p>
              <p className="resume-dropzone-hint">or click to browse • PDF only • Max 5MB</p>
            </div>
          ) : (
            <div className="resume-file-info">
              <div className="resume-file-card">
                <div className="resume-file-icon">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-primary-200)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <div className="resume-file-details">
                  <p className="resume-file-name">{resumeFile.name}</p>
                  <p className="resume-file-size">
                    {(resumeFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={handleRemoveFile}
                  className="resume-file-remove"
                  title="Remove file"
                >
                  ✕
                </button>
              </div>

              {isParsing && (
                <div className="resume-parsing">
                  <span className="resume-parsing-spinner" />
                  <span>Parsing resume...</span>
                </div>
              )}

              {resumeText && !isParsing && (
                <div className="resume-parsed-success">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#49de50"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Resume parsed successfully</span>
                  <button
                    onClick={() => setShowResumePreview(!showResumePreview)}
                    className="resume-preview-toggle"
                  >
                    {showResumePreview ? "Hide" : "Preview"}
                  </button>
                </div>
              )}

              {showResumePreview && resumeText && (
                <div className="resume-preview">
                  <p>{resumeText.substring(0, 500)}...</p>
                </div>
              )}
            </div>
          )}

          {parseError && (
            <p className="resume-error">{parseError}</p>
          )}
        </div>

        {/* Job Description Section */}
        <div className="resume-upload-section">
          <div className="resume-upload-label">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-primary-200)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <span>Target Job Description</span>
          </div>

          <textarea
            value={jobDescription}
            onChange={handleJDChange}
            placeholder="Paste the job description here to get tailored interview questions..."
            className="resume-jd-textarea"
            rows={6}
          />

          {jobDescription && (
            <div className="resume-jd-counter">
              <span>{jobDescription.length} characters</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeUpload;
