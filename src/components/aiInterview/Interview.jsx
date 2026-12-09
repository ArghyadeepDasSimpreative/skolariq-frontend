import React, { useEffect, useState, useRef } from "react";
import { FaPhone, FaPhoneSlash, FaRegCommentDots, FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { useParams, useNavigate } from "react-router-dom";
import "./Interview.css";

const AI_BASE_URL = import.meta.env.VITE_AI_INTERVIEW_URL;
const NODE_BASE_URL = import.meta.env.VITE_BASE_URL;

const Interview = () => {
  // UI & chat state
  const [loaderVisible, setLoaderVisible] = useState(true);
  const { id: routeId } = useParams();
  const id = (routeId || "").replace(/[\\/]+$/g, "");
  const navigate = useNavigate();
  const [noInterview, setNoInterview] = useState(false);
  const [qType, setQType] = useState("");
  const [userId, setUserId] = useState("");
  const [messages, setMessages] = useState([]);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isTerminated, setIsTerminated] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [showTranscript, setShowTranscript] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isStartingCall, setIsStartingCall] = useState(false);
  const [micPermission, setMicPermission] = useState("pending"); // "pending" | "granted" | "denied"

  // Speech refs / timers
  const recognitionRef = useRef(null);
  const silenceTimer = useRef(null);
  const noAnswerTimer = useRef(null);
  const transcriptRef = useRef("");
  const isListeningRef = useRef(false);
  const isTerminatedRef = useRef(false);
  const qTypeRef = useRef("");
  const userIdRef = useRef("");

  const SILENCE_TIMEOUT = 5000;
  const NO_ANSWER_TIMEOUT = 40000;

  const loadVoicesAsync = () => {
    return new Promise((resolve) => {
      let voices = speechSynthesis.getVoices();
      if (voices.length) {
        resolve(voices);
        return;
      }
      speechSynthesis.onvoiceschanged = () => {
        voices = speechSynthesis.getVoices();
        resolve(voices);
      };
    });
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const supportsSpeechRecognition = Boolean(SpeechRecognition);

    if (!supportsSpeechRecognition) {
      console.warn("Speech Recognition not supported in this browser.");
      setMicPermission("denied");
    } else if (navigator.mediaDevices?.getUserMedia) {
      // Request mic permission immediately on mount so the browser prompt
      // appears before the student clicks "Start Call".
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          setMicPermission("granted");
          // Release the stream — we only needed it to trigger the permission prompt.
          stream.getTracks().forEach((t) => t.stop());
        })
        .catch(() => {
          setMicPermission("denied");
        });
    } else {
      setMicPermission("denied");
    }

    const validateId = async () => {
      setLoaderVisible(true);
      try {
        if (!id) {
          setNoInterview(true);
          return;
        }

        if (routeId !== id) {
          navigate(`/student/ai-interview/${id}`, { replace: true });
        }

        if (!AI_BASE_URL) {
          console.error("VITE_AI_INTERVIEW_URL is missing.");
          setNoInterview(true);
          return;
        }

        const res = await fetch(`${AI_BASE_URL}/api/v1/service/interview/validate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uuid: id })
        });

        const data = await res.json();

        if (!res.ok) {
          console.error("Validation error:", data.detail?.content || data.detail || "Unknown error");
          setNoInterview(true);
          return;
        }

        setUserId(data.data.id || id);
        setQType(data.data.interviewType || "");
        userIdRef.current = data.data.id || id;
        qTypeRef.current = data.data.interviewType || "";

        await loadHistory();
        setLoaderVisible(false);
      } catch (e) {
        console.error("Error validating ID:", e);
        setNoInterview(true);
        // Keep loaderVisible=true so the popup shows "No Interview Schedule Found"
        // with the Go Back button — do NOT set it to false here.
      }
    };

    validateId();

    if (!supportsSpeechRecognition) {
      return () => {
        try { speechSynthesis.cancel(); } catch (e) {}
        clearTimeout(silenceTimer.current);
        clearTimeout(noAnswerTimer.current);
      };
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      setIsWaiting(false);
      let interim = "";
      let final = "";
      for (let i = 0; i < event.results.length; i++) {
        const r = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += r + " ";
        else interim += r;
      }
      const full = (final + interim).trim();
      setTranscript(full);
      transcriptRef.current = full;
      if (full) resetSilenceTimer();
      startNoAnswerTimer();
    };

    recognition.onerror = (e) => {
      console.error("Speech recognition error:", e.error || e);
      if (e.error === "not-allowed" || e.error === "permission-denied") {
        setMicPermission("denied");
        return;
      }
      if (e.error === "aborted" || e.error === "no-speech") {
        clearTimeout(silenceTimer.current);
        return;
      }
      clearTimeout(silenceTimer.current);
      if (isListeningRef.current && !isTerminatedRef.current) {
        setTimeout(() => {
          try {
            if (isListeningRef.current && recognitionRef.current) {
              recognition.start();
              resetSilenceTimer();
              startNoAnswerTimer();
            }
          } catch (err) {
            if (err.name !== "InvalidStateError") {
              console.warn("Could not restart recognition:", err);
            }
          }
        }, 1000);
      }
    };

    recognition.onstart = () => {
      startNoAnswerTimer();
    };

    recognition.onend = () => {
      if (isListeningRef.current && !isTerminatedRef.current) {
        setTimeout(() => {
          try {
            if (isListeningRef.current && recognitionRef.current) {
              recognition.start();
            }
          } catch (e) {
            if (e.name === "InvalidStateError") {
              // already running, no action needed
            } else {
              console.warn("Recognition restart failed:", e);
              setIsListening(false);
              isListeningRef.current = false;
            }
          }
        }, 100);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try { recognition.stop?.(); } catch (e) {}
      try { speechSynthesis.cancel(); } catch (e) {}
      clearTimeout(silenceTimer.current);
      clearTimeout(noAnswerTimer.current);
    };
  }, []);

  const resetSilenceTimer = () => {
    clearTimeout(silenceTimer.current);
    silenceTimer.current = setTimeout(async () => {
      const currentTranscript = transcriptRef.current;
      const listening = isListeningRef.current;
      const terminated = isTerminatedRef.current;
      if (listening && !terminated) {
        if (currentTranscript && currentTranscript.length > 0) {
          sendMessage();
        }
        setTranscript("");
        transcriptRef.current = "";
      }
    }, SILENCE_TIMEOUT);
  };

  const startNoAnswerTimer = () => {
    clearTimeout(noAnswerTimer.current);
    noAnswerTimer.current = setTimeout(() => {
      if (isListeningRef.current) {
        stopContinuousListening();
      }
    }, NO_ANSWER_TIMEOUT);
  };

  const startContinuousListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    if (isListening) return;
    try {
      recognition.start();
      setIsListening(true);
      isListeningRef.current = true;
      startNoAnswerTimer();
    } catch (e) {
      if (e.name === "InvalidStateError") {
        setIsListening(true);
        isListeningRef.current = true;
        startNoAnswerTimer();
      } else {
        console.error("Could not start recognition:", e);
      }
    }
  };

  const stopContinuousListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    if (!isListening && !isListeningRef.current) return;
    try {
      recognition.stop();
    } catch (e) {
      console.warn("Error stopping recognition:", e);
    } finally {
      clearTimeout(silenceTimer.current);
      clearTimeout(noAnswerTimer.current);
      setIsListening(false);
      isListeningRef.current = false;
    }
  };

  const speakText = async (text) => {
    if (!text) return;

    try {
      stopContinuousListening();
      setIsSpeaking(true);
      setIsWaiting(false);

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-IN";
      utter.rate = 0.95;
      utter.pitch = 1.0;
      utter.volume = 1.0;

      const voices = await loadVoicesAsync();

      const indianMaleVoice = voices.find((voice) => {
        const name = voice.name.toLowerCase();
        const isIndian = voice.lang === "en-IN" || name.includes("india") || name.includes("indian");
        const isMale = name.includes("male") || name.includes("ravi") || name.includes("ajit") || name.includes("guy") || name.includes("google");
        return isIndian && isMale;
      });

      if (indianMaleVoice) {
        utter.voice = indianMaleVoice;
      } else {
        const indianFallback = voices.find((v) => v.lang === "en-IN");
        utter.voice = indianFallback || voices[0];
      }

      utter.onstart = () => {
        stopContinuousListening();
        setIsSpeaking(true);
        setIsWaiting(false);
      };

      utter.onend = () => {
        setIsSpeaking(false);
        setIsWaiting(true);
        onSpeakTextComplete();
      };

      utter.onerror = () => {
        setIsSpeaking(false);
        setIsWaiting(true);
        onSpeakTextComplete();
      };

      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
    } catch (e) {
      console.error("TTS error:", e);
      setIsSpeaking(false);
      setIsWaiting(true);
      onSpeakTextComplete();
    }
  };

  const onSpeakTextComplete = () => {
    // Use ref to avoid stale closure — state value of isTerminated may be stale here
    if (!isTerminatedRef.current) {
      startContinuousListening();
    }
  };

  const displayMessage = (content, source) =>
    setMessages((prev) => [...prev, { content, source }]);

  const loadHistory = async () => {
    try {
      if (!userIdRef.current) return;
      const res = await fetch(
        `${AI_BASE_URL}/api/v1/service/interview/history?uuid=${userIdRef.current}&include_summary=true`
      );
      if (res.ok) {
        const data = await res.json();
        // Backend returns { history: [...], session_summary: ... }
        if (data && Array.isArray(data.history)) {
          setMessages(data.history);
        } else if (Array.isArray(data)) {
          setMessages(data);
        } else if (data && Array.isArray(data.messages)) {
          setMessages(data.messages);
        } else if (data && Array.isArray(data.data)) {
          setMessages(data.data);
        } else {
          setMessages([]);
        }
      }
    } catch (e) {
      console.error("Error loading history:", e);
    }
  };

  const sendMessage = async (msg) => {
    if (isTerminated) return;
    stopContinuousListening();
    setIsWaiting(false);

    const messageToSend = (typeof msg === "string" && msg.trim()) ? msg.trim() : transcriptRef.current.trim();
    if (!messageToSend) return;

    displayMessage(messageToSend, "user");
    setTranscript("");
    transcriptRef.current = "";

    try {
      const res = await fetch(`${AI_BASE_URL}/api/v1/service/interview/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: messageToSend,
          source: "user",
          uuid: userIdRef.current,
          qtype: qTypeRef.current
        })
      });

      const data = await res.json();

      if (!res.ok) {
        displayMessage("Error: " + (data.detail?.content || data.detail || "Unknown"), "error");
      } else {
        displayMessage(data.content, "assistant");
        if (data.content && (data.content.includes("TERMINATED") || data.content.includes("Goodbye"))) {
          setIsTerminated(true);
          isTerminatedRef.current = true;
          stopContinuousListening();
          setIsWaiting(false);
        }
        speakText(data.content);
      }
    } catch (e) {
      console.error("Error sending message:", e);
      displayMessage("Error connecting to server.", "error");
    }
  };

  const makeCall = async () => {
    setIsTerminated(false);
    isTerminatedRef.current = false;
    setIsCallActive(true);
    setIsStartingCall(true);
    try {
      await sendMessage("Hi");
    } finally {
      setIsStartingCall(false);
    }
  };

  const endInterview = async () => {
    try {
      const res = await fetch(`${AI_BASE_URL}/api/v1/service/interview/end`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uuid: userIdRef.current })
      });

      const data = await res.json();

      if (!res.ok) {
        console.log("Error ending session:", data.detail?.content || data.detail || "Unknown");
      }

      if (NODE_BASE_URL) {
        try {
          const token = localStorage.getItem("access_token");
          await fetch(`${NODE_BASE_URL}/ai-interviews/attempts/complete`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: JSON.stringify({ ai_session_id: userIdRef.current })
          });
        } catch (err) {
          console.error("Failed to sync completion:", err);
        }
      }

      try { speechSynthesis.cancel(); } catch (e) {}
      navigate("/student/ai-interviews", { state: { refresh: Date.now() } });
    } catch (e) {
      console.error("Error ending interview:", e);
      setLoaderVisible(true);
    }
  };

  const toggleCall = async () => {
    if (isCallActive) await endCall();
    else await makeCall();
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      startContinuousListening();
      return;
    }
    setIsMuted(true);
    stopContinuousListening();
  };

  const endCall = async () => {
    setIsCallActive(false);
    setIsTerminated(true);
    isTerminatedRef.current = true;
    stopContinuousListening();
    await sendMessage("TERMINATE");
    await endInterview();
  };

  return (
    <div className="ai-interview-app">
      {loaderVisible ? (
        <div className="ai-interview-popup">
          <div className="ai-interview-popup-content" id="popupForm">
            <h2>{noInterview ? "No Interview Schedule Found" : "Setting Up Interview ..."}</h2>
            {noInterview && (
              <button
                onClick={() => navigate("/student/ai-interviews")}
                style={{
                  marginTop: "20px",
                  padding: "10px 24px",
                  background: "#3b82f6",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "14px",
                  cursor: "pointer"
                }}
              >
                Go Back
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className={`ai-interview-meeting ${showTranscript ? "with-transcript" : ""}`}>
          <div className="ai-interview-center-stage">
            <div className="ai-interview-avatar">
              <div className="ai-avatar">
                <div className={`ai-avatar-face ${isSpeaking ? "speaking" : ""} ${isWaiting ? "waiting" : ""}`}>
                  <div className="ai-avatar-head">
                    <span className="ai-avatar-eye" />
                    <span className="ai-avatar-eye" />
                    <span className="ai-avatar-mouth" />
                  </div>
                </div>
              </div>
            </div>

            <div className="ai-interview-button-area">
              {micPermission === "denied" && (
                <div style={{
                  background: "rgba(220, 38, 38, 0.15)",
                  border: "1px solid rgba(220, 38, 38, 0.5)",
                  borderRadius: "8px",
                  padding: "10px 16px",
                  color: "#fca5a5",
                  fontSize: "13px",
                  maxWidth: "380px",
                  textAlign: "center"
                }}>
                  Microphone access is blocked. You can start the interview, but voice answers need microphone permission.
                </div>
              )}
              {!isCallActive && (
                <div className="ai-interview-hint">
                  Click the start call button below to begin your interview.
                </div>
              )}
              {isStartingCall && (
                <div className="ai-interview-hint">
                  Starting interview...
                </div>
              )}
              {isListening && (
                <div className="ai-interview-speech-text" role="status" aria-live="polite">
                  <strong>Listening:</strong> {transcript || "..."}
                </div>
              )}
            </div>
          </div>

          <div className={`ai-interview-transcript-panel ${showTranscript ? "open" : ""}`}>
            <h3>Transcript</h3>
            <div id="messages" className="ai-interview-messages">
              {messages.map((m, i) => (
                <div key={i} className={`ai-interview-msg ${m.source === "user" ? "user" : "ai"}`}>
                  {m.content}
                </div>
              ))}
            </div>
          </div>

          <div className="ai-interview-controls">
            <button
              type="button"
              className={`ai-control-btn ${isCallActive ? "danger" : "primary"}`}
              onClick={toggleCall}
              disabled={isStartingCall}
              title={isCallActive ? "End call" : "Start call"}
            >
              {isCallActive ? <FaPhoneSlash /> : <FaPhone />}
            </button>
            <button
              type="button"
              className="ai-control-btn"
              onClick={toggleMute}
              disabled={micPermission === "denied"}
              title={isMuted ? "Unmute mic" : "Mute mic"}
            >
              {isMuted ? <FaMicrophoneSlash /> : <FaMicrophone />}
            </button>
            <button
              type="button"
              className="ai-control-btn"
              onClick={() => setShowTranscript((s) => !s)}
              title={showTranscript ? "Hide transcript" : "Show transcript"}
            >
              <FaRegCommentDots />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Interview;
