"use client";

import { useLayoutEffect, useRef } from "react";

/** Keep both sides readable while streaming; never discard transcript text. */
export function SpeechBubble({ text, speaker, active, turn }: {
  text: string;
  speaker: "You" | "Atlas";
  active: boolean;
  turn: string;
}) {
  const content = text.replace(/\s+/g, " ").trim();
  const transcript = useRef<HTMLParagraphElement>(null);
  const follow = useRef(true);
  const previousTurn = useRef(turn);
  const previousContent = useRef("");
  useLayoutEffect(() => {
    const firstText = !previousContent.current || previousTurn.current !== turn;
    if (firstText) {
      follow.current = true;
      if (transcript.current) transcript.current.scrollTop = 0;
    } else if (active && follow.current && transcript.current) {
      transcript.current.scrollTop = transcript.current.scrollHeight;
    }
    previousTurn.current = turn;
    previousContent.current = content;
  }, [content, turn, active]);
  return (
    <div className={`apple-speech-bubble is-visible ${speaker === "You" ? "is-user" : "is-atlas"}`}>
      <strong>{speaker}{active && <span className="apple-caption-activity"> · {speaker === "You" ? "Listening" : "Speaking"}</span>}</strong>
      <p ref={transcript} tabIndex={content ? 0 : -1} aria-label={`${speaker} transcript`}
        onScroll={() => {
          const el = transcript.current;
          if (el) follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 12;
        }}>
        {content || <span className="apple-caption-placeholder">{speaker === "You" ? "Your words appear here." : "Avatar replies appear here."}</span>}
      </p>
    </div>
  );
}

export function ConversationCaptions({user, assistant, inputId, responseId, userActive, assistantActive, className = ""}: {
  user: string; assistant: string; inputId: string; responseId: string;
  userActive: boolean; assistantActive: boolean; className?: string;
}) {
  return <div className={`apple-speech-slot ${className}`} aria-live="polite" aria-label="Conversation captions">
    <SpeechBubble text={user} speaker="You" active={userActive} turn={inputId} />
    <SpeechBubble text={assistant} speaker="Atlas" active={assistantActive} turn={responseId} />
  </div>;
}
