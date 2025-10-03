import React, { useState, useRef } from 'react';
import { cn } from "@/lib/utils"; // For combining class names, common in shadcn projects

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
  onTextSelection: (text: string) => void;
  selectedPhrase?: string; // Currently selected phrase
  showUserSpokenText?: boolean; // To show user's original spoken text if applicable
  originalUserSpokenText?: string; // The text if user spoke
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onTextSelection,
  selectedPhrase, // eslint-disable-line @typescript-eslint/no-unused-vars
  showUserSpokenText,
  originalUserSpokenText,
}) => {
  const { text, sender } = message;
  const [selectedWords, setSelectedWords] = useState<Set<number>>(new Set());
  const messageRef = useRef<HTMLDivElement>(null);

  // Split text into words while preserving spaces and punctuation
  const getWords = (text: string) => {
    // Split by word boundaries but keep the delimiters
    const words: string[] = [];
    let currentWord = '';
    
    for (const char of text) {
      if (/\s/.test(char)) {
        if (currentWord) {
          words.push(currentWord);
          currentWord = '';
        }
        words.push(char);
      } else {
        currentWord += char;
      }
    }
    if (currentWord) {
      words.push(currentWord);
    }
    
    return words;
  };

  const words = getWords(text);

  const handleWordClick = (wordIndex: number, word: string) => {
    // Skip if clicking on whitespace
    if (/^\s+$/.test(word)) return;
    
    const newSelectedWords = new Set(selectedWords);
    
    if (selectedWords.has(wordIndex)) {
      // If clicking on already selected word, deselect it
      newSelectedWords.delete(wordIndex);
    } else {
      // Check if this word is adjacent to any selected word
      const isAdjacent = Array.from(selectedWords).some(idx => {
        // Check if indices are adjacent (accounting for spaces)
        for (let i = Math.min(idx, wordIndex) + 1; i < Math.max(idx, wordIndex); i++) {
          if (!/^\s+$/.test(words[i])) {
            return false;
          }
        }
        return true;
      });
      
      if (isAdjacent && selectedWords.size > 0) {
        // Extend selection to include this word and any words in between
        const minIdx = Math.min(wordIndex, ...Array.from(selectedWords));
        const maxIdx = Math.max(wordIndex, ...Array.from(selectedWords));
        
        newSelectedWords.clear();
        for (let i = minIdx; i <= maxIdx; i++) {
          if (!/^\s+$/.test(words[i])) {
            newSelectedWords.add(i);
          }
        }
      } else {
        // Start new selection
        newSelectedWords.clear();
        newSelectedWords.add(wordIndex);
      }
    }
    
    setSelectedWords(newSelectedWords);
    
    // Build the selected phrase
    if (newSelectedWords.size > 0) {
      const sortedIndices = Array.from(newSelectedWords).sort((a, b) => a - b);
      const minIdx = sortedIndices[0];
      const maxIdx = sortedIndices[sortedIndices.length - 1];
      
      let phrase = '';
      for (let i = minIdx; i <= maxIdx; i++) {
        phrase += words[i];
      }
      
      onTextSelection(phrase.trim());
    } else {
      onTextSelection('');
    }
  };

  return (
    <div
      ref={messageRef}
      className={cn(
        "max-w-[70%] p-3 rounded-lg shadow-sm mb-3 break-words select-none",
        sender === 'user' ? "bg-blue-500 text-white self-end ml-auto" : "bg-gray-200 text-gray-800 self-start mr-auto"
      )}
    >
      <div className="text-sm">
        {words.map((word, index) => {
          const isSpace = /^\s+$/.test(word);
          const isSelected = selectedWords.has(index);
          
          if (isSpace) {
            return <span key={index}>{word}</span>;
          }
          
          return (
            <span
              key={index}
              onClick={() => handleWordClick(index, word)}
              className={cn(
                "cursor-pointer hover:opacity-80 transition-all",
                isSelected && (sender === 'user' 
                  ? "bg-blue-300 text-blue-900 px-0.5 rounded" 
                  : "bg-yellow-300 text-gray-900 px-0.5 rounded")
              )}
              style={{ userSelect: 'none' }}
            >
              {word}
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
