"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Vapi from "@vapi-ai/web";
import { ASSISTANT_ID, DEFAULT_VOICE, getVoiceById } from "@/lib/constants";

const VAPI_API_KEY = process.env.NEXT_PUBLIC_VAPI_API_KEY;

let vapi: InstanceType<typeof Vapi>;
function getVapi() {
  if (!vapi) {
    if (!VAPI_API_KEY) {
      throw new Error(
        "NEXT_PUBLIC_VAPI_API_KEY environment variable is not set",
      );
    }
    vapi = new Vapi(VAPI_API_KEY);
  }
  return vapi;
}

export type CallStatus =
  | "idle"
  | "connecting"
  | "starting"
  | "listening"
  | "thinking"
  | "speaking";

export interface VapiMessage {
  role: "user" | "assistant";
  content: string;
}

interface Book {
  _id: string;
  title: string;
  author: string;
  persona?: string;
}

export function useVapi(book: Book) {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [messages, setMessages] = useState<VapiMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [currentUserMessage, setCurrentUserMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isStoppingRef = useRef(false);
  const voice = book.persona || DEFAULT_VOICE;

  useEffect(() => {
    const handlers = {
      "call-start": () => {
        isStoppingRef.current = false;
        setStatus("starting");
        setCurrentMessage("");
        setCurrentUserMessage("");
      },
      "call-end": () => {
        setStatus("idle");
        setCurrentMessage("");
        setCurrentUserMessage("");
      },
      "speech-start": () => {
        if (!isStoppingRef.current) setStatus("speaking");
      },
      "speech-end": () => {
        if (!isStoppingRef.current) setStatus("listening");
      },
      message: (message: {
        type: string;
        role: string;
        transcriptType: string;
        transcript: string;
      }) => {
        if (message.type !== "transcript") return;

        if (message.role === "user" && message.transcriptType === "final") {
          if (!isStoppingRef.current) setStatus("thinking");
          setCurrentUserMessage("");
        }

        if (message.role === "user" && message.transcriptType === "partial") {
          setCurrentUserMessage(message.transcript);
          return;
        }

        if (
          message.role === "assistant" &&
          message.transcriptType === "partial"
        ) {
          setCurrentMessage(message.transcript);
          return;
        }

        if (message.transcriptType === "final") {
          if (message.role === "assistant") setCurrentMessage("");
          if (message.role === "user") setCurrentUserMessage("");

          setMessages((prev) => {
            const isDupe = prev.some(
              (m) =>
                m.role === message.role && m.content === message.transcript,
            );
            return isDupe
              ? prev
              : [
                  ...prev,
                  {
                    role: message.role as "user" | "assistant",
                    content: message.transcript,
                  },
                ];
          });
        }
      },
      error: (err: Error) => {
        console.error("Vapi error:", err);
        setStatus("idle");
        setCurrentMessage("");
        setCurrentUserMessage("");
        setError("Session ended unexpectedly. Click the mic to start again.");
      },
    };

    Object.entries(handlers).forEach(([event, handler]) => {
      getVapi().on(event as keyof typeof handlers, handler as () => void);
    });

    return () => {
      Object.entries(handlers).forEach(([event, handler]) => {
        getVapi().off(event as keyof typeof handlers, handler as () => void);
      });
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setStatus("connecting");

    try {
      const firstMessage = `Hey, good to meet you. Ask me anything about ${book.title}.`;
      const voiceConfig = getVoiceById(voice);

      await getVapi().start(ASSISTANT_ID, {
        firstMessage,
        variableValues: {
          title: book.title,
          author: book.author,
          bookId: book._id,
        },
        voice: voiceConfig.elevenLabsVoiceId
          ? {
              provider: "11labs" as const,
              voiceId: voiceConfig.elevenLabsVoiceId,
            }
          : undefined,
      });
    } catch (err) {
      console.error("Failed to start call:", err);
      setStatus("idle");
      setError("Failed to start voice session. Please try again.");
    }
  }, [book._id, book.title, book.author, voice]);

  const stop = useCallback(() => {
    isStoppingRef.current = true;
    getVapi().stop();
  }, []);

  const isActive =
    status === "starting" ||
    status === "listening" ||
    status === "thinking" ||
    status === "speaking";

  return {
    status,
    isActive,
    messages,
    currentMessage,
    currentUserMessage,
    start,
    stop,
    error,
    clearError: () => setError(null),
  };
}

export default useVapi;
