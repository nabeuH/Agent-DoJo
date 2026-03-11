"use client";

import { useEffect, useRef } from "react";
import { useSessionsStore } from "@/stores/sessions";
import { useLessonsStore } from "@/stores/mistakes";
import type { WsMessage } from "@/lib/utils";

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { addSession, updateSessionPrompt, updatePromptResponse, closeSession, setConnectionState } =
    useSessionsStore();
  const { addLesson: addLessonToStore, removeLesson } = useLessonsStore();

  useEffect(() => {
    function connect() {
      setConnectionState(wsRef.current ? "reconnecting" : "connecting");
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("[WS] Connected");
        setConnectionState("connected");
      };

      ws.onmessage = (event) => {
        try {
          const message: WsMessage = JSON.parse(event.data);

          switch (message.type) {
            case "session:start":
              addSession(message.session);
              break;
            case "session:prompt":
              updateSessionPrompt(message.sessionId, message.prompt, message.promptCount);
              break;
            case "session:prompt-response":
              updatePromptResponse(message.sessionId, message.promptId, message.response);
              break;
            case "session:end":
              closeSession(message.sessionId);
              break;
            case "lesson:new":
              addLessonToStore(message.lesson);
              break;
            case "lesson:deleted":
              removeLesson(message.lessonId);
              break;
          }

          setConnectionState("connected");
        } catch (error) {
          console.error("[WS] Failed to parse message:", error);
        }
      };

      ws.onclose = () => {
        console.log("[WS] Disconnected. Reconnecting in 3s...");
        setConnectionState("disconnected");
        reconnectTimeoutRef.current = setTimeout(connect, 3000);
      };

      ws.onerror = (error) => {
        console.error("[WS] Error:", error);
        setConnectionState("disconnected");
        ws.close();
      };
    }

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [
    addSession,
    updateSessionPrompt,
    updatePromptResponse,
    closeSession,
    addLessonToStore,
    removeLesson,
    setConnectionState,
  ]);
}
