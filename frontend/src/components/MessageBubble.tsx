import React, { useMemo } from 'react';
import { cn } from "@/lib/utils";

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp?: string;
}

interface MessageBubbleProps {
  message: Message;
  selectedWordIndices: Set<number>;
  onWordClick: (messageId: string, wordIndex: number) => void;
  showUserSpokenText?: boolean;
  originalUserSpokenText?: string;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  selectedWordIndices,
  onWordClick,
  showUserSpokenText,
  originalUserSpokenText,
}) => {
  const { text, sender, id } = message;

  // Tokenize the text into words (split on whitespace, but keep punctuation attached)
  const words = useMemo(() => {
    return text.split(/\s+/).filter(Boolean);
  }, [text]);

  // Check if a word is selected
  const isWordSelected = (index: number) => {
    return selectedWordIndices.has(index);
  };

  // Check if a word is the start of a selected range
  const isStartOfSelectedRange = (index: number) => {
    if (!isWordSelected(index)) return false;
    const indices = Array.from(selectedWordIndices).sort((a, b) => a - b);
    return index === indices[0];
  };

  // Check if a word is the end of a selected range
  const isEndOfSelectedRange = (index: number) => {
    if (!isWordSelected(index)) return false;
    const indices = Array.from(selectedWordIndices).sort((a, b) => a - b);
    return index === indices[indices.length - 1];
  };

  return (
    <div
      className={cn(
        "max-w-[70%] p-3 rounded-lg shadow-sm mb-3 break-words",
        sender === 'user' ? "bg-blue-500 text-white self-end ml-auto" : "bg-gray-200 text-gray-800 self-start mr-auto"
      )}
    >
      <div className="text-sm leading-6">
        {words.map((word, index) => {
          const isSelected = isWordSelected(index);
          const isStart = isStartOfSelectedRange(index);
          const isEnd = isEndOfSelectedRange(index);

          return (
            <React.Fragment key={index}>
              <span
                onClick={() => onWordClick(id, index)}
                className={cn(
                  "cursor-pointer transition-colors duration-200 py-0.5",
                  {
                    "bg-gray-400/50": isSelected && sender === 'bot',
                    "bg-blue-700/70": isSelected && sender === 'user',
                    "group-selected": isSelected,
                  },
                  {
                    "rounded-l": isSelected && isStart,
                    "rounded-r": isSelected && isEnd,
                  }
                )}
                style={{
                  marginRight: isSelected && !isEnd ? "-0.25em" : undefined,
                  marginLeft: isSelected && !isStart ? "-0.25em" : undefined,
                }}
              >
                {word}
              </span>
              {index < words.length - 1 && ' '}
            </React.Fragment>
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
            sender === 'user' ? "text-blue-200 text-right" : "text-gray-500 text-left"
          )}
        >
          {message.timestamp}
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
