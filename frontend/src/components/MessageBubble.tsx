import React from 'react';
import { cn } from "@/lib/utils"; // For combining class names, common in shadcn projects

export interface Message { // Exporting Message to be used elsewhere
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp?: string; // Optional timestamp
}

interface MessageBubbleProps {
  message: Message;
  selectedWordIndices: Set<number>;
  onWordClick: (messageId: string, wordIndex: number) => void;
  showUserSpokenText?: boolean; // To show user's original spoken text if applicable
  originalUserSpokenText?: string; // The text if user spoke
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  selectedWordIndices,
  onWordClick,
  showUserSpokenText,
  originalUserSpokenText,
}) => {
  const { text, sender, id } = message;

  const words = text.split(' ');

  return (
    <div
      className={cn(
        "max-w-[70%] p-3 rounded-lg shadow-sm mb-3 break-words",
        sender === 'user' ? "bg-blue-500 text-white self-end ml-auto" : "bg-gray-200 text-gray-800 self-start mr-auto"
      )}
    >
      <div className="text-sm leading-6">
        {words.map((word, index) => (
          <React.Fragment key={index}>
            <span
              onClick={() => onWordClick(id, index)}
              className={cn("cursor-pointer transition-colors duration-200 py-0.5", {
                "bg-gray-400/50 rounded": selectedWordIndices.has(index) && sender === 'bot',
                "bg-blue-700/70 rounded": selectedWordIndices.has(index) && sender === 'user',
              })}
            >
              {word}
            </span>
            {index < words.length - 1 && ' '}
          </React.Fragment>
        ))}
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