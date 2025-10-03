import React, { useMemo } from 'react';
import { cn } from "@/lib/utils"; // For combining class names, common in shadcn projects
import type { SelectionRange, WordSelectionPayload } from "@/lib/wordSelection";

export interface Message { // Exporting Message to be used elsewhere
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp?: string; // Optional timestamp
  // For contextual translation, we might need to pass the full message context
  // or handle word segmentation and click events more robustly.
  // For now, onWordClick will receive the clicked word and the full text of this bubble.
}

interface MessageBubbleProps {
  message: Message;
  onWordClick: (payload: WordSelectionPayload) => void;
  selectedRange?: SelectionRange | null;
  showUserSpokenText?: boolean; // To show user's original spoken text if applicable
  originalUserSpokenText?: string; // The text if user spoke
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onWordClick,
  selectedRange,
  showUserSpokenText,
  originalUserSpokenText,
}) => {
  const { text, sender } = message;

  const tokens = useMemo(() => {
    const parts = text.split(/(\s+)/);
    let wordIndex = -1;

    return parts.map((part) => {
      const isWhitespace = /^\s+$/.test(part);
      if (isWhitespace) {
        return { content: part, isWhitespace: true } as const;
      }

      wordIndex += 1;
      return { content: part, isWhitespace: false, wordIndex } as const;
    });
  }, [text]);

  const words = useMemo(
    () => tokens.filter((token) => !token.isWhitespace).map((token) => token.content),
    [tokens],
  );

  const isWordSelected = (wordIndex: number) => {
    if (!selectedRange || selectedRange.messageId !== message.id) {
      return false;
    }
    return wordIndex >= selectedRange.startIndex && wordIndex <= selectedRange.endIndex;
  };

  const handleWordClick = (wordIndex: number) => {
    onWordClick({
      messageId: message.id,
      wordIndex,
      words,
    });
  };

  return (
    <div
      className={cn(
        "max-w-[70%] p-3 rounded-lg shadow-sm mb-3 break-words",
        sender === 'user' ? "bg-blue-500 text-white self-end ml-auto" : "bg-gray-200 text-gray-800 self-start mr-auto",
      )}
    >
      <div className="text-sm">
        {tokens.map((token, index) => {
          if (token.isWhitespace) {
            return <span key={`space-${index}`}>{token.content}</span>;
          }

          const wordIndex = token.wordIndex;
          const selected = isWordSelected(wordIndex);

          return (
            <span
              key={`word-${index}`}
              role="button"
              tabIndex={0}
              className={cn(
                "cursor-pointer rounded-sm px-0.5 outline-none",
                sender === 'user'
                  ? "hover:bg-white/20 focus-visible:bg-white/30"
                  : "hover:bg-gray-300 focus-visible:bg-gray-300",
                selected && (sender === 'user' ? "bg-white/30" : "bg-gray-400/80"),
              )}
              onClick={() => handleWordClick(wordIndex)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleWordClick(wordIndex);
                }
              }}
            >
              {token.content}
            </span>
          );
        })}
      </div>
      {sender === 'user' && showUserSpokenText && originalUserSpokenText && (
        <div className="text-xs text-blue-200 mt-1 italic">
          (You said: {originalUserSpokenText})
        </div>
      )}
      {message.timestamp && (
        <div
          className={cn(
            "text-xs mt-1",
            sender === 'user' ? "text-blue-200 text-right" : "text-gray-500 text-left",
          )}
        >
          {message.timestamp}
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
