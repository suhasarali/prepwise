"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { toast } from "sonner";

type PresenceStatus = "detecting" | "present" | "absent" | "initializing" | "terminated";

interface PresenceMonitorProps {
  onTerminate?: (reason: string) => void;
}

const PresenceMonitor = ({ onTerminate }: PresenceMonitorProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number>(0);
  const faceDetectorRef = useRef<any>(null);

  const warn1TimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warn2TimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const terminateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTerminatedRef = useRef(false);

  const [status, setStatus] = useState<PresenceStatus>("initializing");
  const [error, setError] = useState<string | null>(null);

  const statusRef = useRef<PresenceStatus>("initializing");
  const consecutivePresentRef = useRef<number>(0);
  const consecutiveAbsentRef = useRef<number>(0);
  const isProcessingRef = useRef<boolean>(false);

  const updatePresenceStatus = useCallback(
    (newStatus: PresenceStatus) => {
      if (statusRef.current !== newStatus) {
        statusRef.current = newStatus;
        setStatus(newStatus);
      }
    },
    []
  );

  const clearAllTimers = useCallback(() => {
    if (warn1TimerRef.current) {
      clearTimeout(warn1TimerRef.current);
      warn1TimerRef.current = null;
    }
    if (warn2TimerRef.current) {
      clearTimeout(warn2TimerRef.current);
      warn2TimerRef.current = null;
    }
    if (terminateTimerRef.current) {
      clearTimeout(terminateTimerRef.current);
      terminateTimerRef.current = null;
    }
  }, []);

  const handleAbsentSequence = useCallback(() => {
    if (isTerminatedRef.current || warn1TimerRef.current) return;

    // Warning 1 after 3 seconds
    warn1TimerRef.current = setTimeout(() => {
      toast.warning("⚠️ Compliance Warning 1/2: Face not detected. Please remain visible in your camera feed.", {
        duration: 4000,
      });
    }, 3000);

    // Warning 2 after 7 seconds
    warn2TimerRef.current = setTimeout(() => {
      toast.warning("⚠️ Final Compliance Warning: Please face the camera. Interview will be terminated in 5 seconds due to non-compliance.", {
        duration: 5000,
      });
    }, 7000);

    // Termination after 12 seconds
    terminateTimerRef.current = setTimeout(() => {
      isTerminatedRef.current = true;
      statusRef.current = "terminated";
      setStatus("terminated");
      const reason = "Interview terminated due to non-compliance: Face absent from camera stream for extended duration.";
      toast.error(`🚨 ${reason}`, { duration: 10000 });
      if (onTerminate) {
        onTerminate(reason);
      }
    }, 12000);
  }, [onTerminate]);

  const handleDetectionResult = useCallback(
    (hasFace: boolean) => {
      if (isTerminatedRef.current) return;

      if (hasFace) {
        consecutivePresentRef.current += 1;
        consecutiveAbsentRef.current = 0;

        // Confirm present after 2 consecutive face hits
        if (consecutivePresentRef.current >= 2) {
          if (statusRef.current !== "present") {
            updatePresenceStatus("present");
            clearAllTimers();
          }
        }
      } else {
        consecutiveAbsentRef.current += 1;
        consecutivePresentRef.current = 0;

        // Require 15 consecutive missing frames (~0.5s grace period) before switching to absent
        if (consecutiveAbsentRef.current >= 15) {
          if (statusRef.current !== "absent") {
            updatePresenceStatus("absent");
            handleAbsentSequence();
          }
        }
      }
    },
    [clearAllTimers, handleAbsentSequence, updatePresenceStatus]
  );

  useEffect(() => {
    let isMounted = true;

    const initFaceDetection = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: "user" },
        });

        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        if ("FaceDetector" in window) {
          faceDetectorRef.current = new (window as any).FaceDetector({
            fastMode: true,
            maxDetectedFaces: 1,
          });
          updatePresenceStatus("detecting");
          detectWithNativeAPI();
        } else {
          await loadMediaPipeFaceDetection();
        }
      } catch (err: unknown) {
        if (!isMounted) return;
        const error = err as Error;
        console.error("Webcam error:", error);
        if (error.name === "NotAllowedError") {
          setError("Camera access denied. Please allow camera access.");
        } else if (error.name === "NotFoundError") {
          setError("No camera found. Please connect a camera.");
        } else {
          setError("Could not start camera.");
        }
        updatePresenceStatus("absent");
      }
    };

    const loadMediaPipeFaceDetection = async () => {
      try {
        const { FaceDetection } = await import("@mediapipe/face_detection");

        const faceDetection = new FaceDetection({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
        });

        faceDetection.setOptions({
          model: "short",
          minDetectionConfidence: 0.5,
        });

        faceDetection.onResults((results: any) => {
          isProcessingRef.current = false;
          if (!isMounted || isTerminatedRef.current) return;
          const hasFace = Boolean(results.detections && results.detections.length > 0);
          handleDetectionResult(hasFace);
        });

        const detect = async () => {
          if (!isMounted || !videoRef.current || isTerminatedRef.current) return;
          if (videoRef.current.readyState >= 2 && !isProcessingRef.current) {
            isProcessingRef.current = true;
            try {
              await faceDetection.send({ image: videoRef.current });
            } catch {
              isProcessingRef.current = false;
            }
          }
          animFrameRef.current = requestAnimationFrame(detect);
        };

        setTimeout(() => {
          if (isMounted) {
            updatePresenceStatus("detecting");
            detect();
          }
        }, 1000);
      } catch (err) {
        console.warn("MediaPipe load failed, using fallback:", err);
        updatePresenceStatus("present");
      }
    };

    const detectWithNativeAPI = async () => {
      if (!isMounted || !videoRef.current || !faceDetectorRef.current || isTerminatedRef.current) return;

      try {
        if (videoRef.current.readyState >= 2) {
          const faces = await faceDetectorRef.current.detect(videoRef.current);
          handleDetectionResult(faces.length > 0);
        }
      } catch {
        // Ignore detection errors
      }

      animFrameRef.current = requestAnimationFrame(detectWithNativeAPI);
    };

    initFaceDetection();

    return () => {
      isMounted = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      clearAllTimers();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [clearAllTimers, handleAbsentSequence, handleDetectionResult, updatePresenceStatus]);

  const statusConfig = {
    initializing: { color: "#6870a6", label: "Initializing...", pulse: true },
    detecting: { color: "#6870a6", label: "Detecting...", pulse: true },
    present: { color: "#49de50", label: "Present", pulse: false },
    absent: { color: "#f75353", label: "Away (Warning)", pulse: true },
    terminated: { color: "#c44141", label: "Terminated", pulse: false },
  };

  const currentStatus = statusConfig[status];

  return (
    <div className="presence-monitor">
      {/* Webcam Feed */}
      <div className="presence-video-container">
        {error ? (
          <div className="presence-error">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#f75353"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
            <p className="text-sm text-center">{error}</p>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              className="presence-video"
              autoPlay
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="presence-canvas" />
          </>
        )}

        {/* Status Badge */}
        <div className="presence-status-badge">
          <span
            className={`presence-dot ${currentStatus.pulse ? "pulse" : ""}`}
            style={{ backgroundColor: currentStatus.color }}
          />
          <span className="presence-status-label">{currentStatus.label}</span>
        </div>
      </div>
    </div>
  );
};

export default PresenceMonitor;
