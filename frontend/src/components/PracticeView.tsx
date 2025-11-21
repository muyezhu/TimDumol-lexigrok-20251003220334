import React, { useState, useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import ConversationHistory from './ConversationHistory';
import UserInput from './UserInput';
import SuggestionPrompt from './SuggestionPrompt';
import TranslationSidebar from './TranslationSidebar';
import { Message } from './MessageBubble';
import { ChevronLeft } from 'lucide-react';
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable"

interface WordSelection {
  messageId: string | null;
  wordIndices: Set<number>;
}

interface PracticeViewProps {
  currentTopicId?: string;
  currentTopicName?: string;
  imageUrl?: string; // New prop for the image URL
}

const PracticeView: React.FC<PracticeViewProps> = ({
  currentTopicId = 'general',
  currentTopicName = 'General Practice',
  imageUrl,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [showSpokenText, setShowSpokenText] = useState(true);
  const [currentSuggestion, setCurrentSuggestion] = useState<string | null>(null);

  const [selection, setSelection] = useState<WordSelection>({
    messageId: null,
    wordIndices: new Set(),
  });

  const [translationSidebar, setTranslationSidebar] = useState<{
    isOpen: boolean;
    selectedText: string;
    translation: string;
    explanation?: string;
    exampleSentence?: string;
    exampleTranslation?: string;
  }>({
    isOpen: false,
    selectedText: '',
    translation: '',
  });

  useEffect(() => {
    const isImagePractice = currentTopicId === 'image-practice' && imageUrl;
    const introText = isImagePractice
      ? "¡Qué buena foto! ¿Qué ves en la imagen?"
      : `Hola! Let's practice the topic: "${currentTopicName}". How can I help you?`;
    const suggestionText = isImagePractice
      ? "Describe the main subject of the image."
      : `Ask something related to "${currentTopicName}".`;

    setMessages([{
      id: 'bot-intro',
      sender: 'bot',
      text: introText,
      timestamp: new Date().toLocaleTimeString(),
    }]);
    setCurrentSuggestion(suggestionText);
  }, [currentTopicId, currentTopicName, imageUrl]);

  const handleSendMessage = (text: string) => {
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMessage]);

    setTimeout(() => {
      const botResponse: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `I received: "${text}". (Placeholder response)`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, botResponse]);
      setCurrentSuggestion("Now, describe another part of the image or ask a question.");
    }, 1000);
  };

  const handleToggleRecording = () => {
    setIsRecording(!isRecording);
    // Speech recognition logic would be here
  };

  const handleNextSuggestion = () => {
    const mockSuggestions = [
      "¿Puedes repetir eso, por favor?",
      "No entiendo. ¿Qué significa eso?",
      `Tell me more about the background.`,
      "What's another way to say that?",
    ];
    setCurrentSuggestion(mockSuggestions[Math.floor(Math.random() * mockSuggestions.length)]);
  };

  const handleUseSuggestion = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const handleWordClick = (messageId: string, wordIndex: number) => {
    setSelection(prevSelection => {
      const { messageId: currentMessageId, wordIndices } = prevSelection;
      const targetMessage = messages.find(m => m.id === messageId);
      if (!targetMessage) return prevSelection;
  
      // Case 1: Clicking a word in a different message resets selection
      if (currentMessageId !== messageId) {
        return { messageId, wordIndices: new Set([wordIndex]) };
      }
  
      const newWordIndices = new Set(wordIndices);
  
      // Case 2: Clicking an already selected word clears the selection
      if (newWordIndices.has(wordIndex)) {
        return { messageId: null, wordIndices: new Set() };
      }
  
      // Case 3: Extending selection to an adjacent word
      if (newWordIndices.size > 0) {
        const min = Math.min(...newWordIndices);
        const max = Math.max(...newWordIndices);
        if (wordIndex === min - 1 || wordIndex === max + 1) {
          newWordIndices.add(wordIndex);
          return { messageId, wordIndices: newWordIndices };
        }
      }
  
      // Case 4: Non-adjacent word or first word in a message, start new selection
      return { messageId, wordIndices: new Set([wordIndex]) };
    });
  };

  useEffect(() => {
    if (selection.messageId && selection.wordIndices.size > 0) {
      const message = messages.find(m => m.id === selection.messageId);
      if (message) {
        const words = message.text.split(' ');
        const selectedWords = Array.from(selection.wordIndices).sort((a, b) => a - b).map(index => words[index]);
        const selectedText = selectedWords.join(' ');
        setTranslationSidebar({
          isOpen: true,
          selectedText: selectedText,
          translation: `Translation of "${selectedText}"`, // Placeholder
          explanation: "This is a placeholder explanation for the selected text.",
          exampleSentence: "This is a placeholder example sentence.",
          exampleTranslation: "This is a placeholder example sentence translation.",
        });
      }
    } else {
      setTranslationSidebar(prev => ({ ...prev, isOpen: false }));
    }
  }, [selection, messages]);

  const handleCloseTranslationSidebar = () => {
    setTranslationSidebar({ ...translationSidebar, isOpen: false });
    setSelection({ messageId: null, wordIndices: new Set() });
  };

  const isImagePractice = currentTopicId === 'image-practice' && imageUrl;

  const ChatInterface = () => (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b bg-background sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div>
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Change Topic
            </Link>
            <h1 className="text-xl font-semibold mt-1">
              {currentTopicName}
            </h1>
          </div>
        </div>
      </header>
      <SuggestionPrompt
        suggestion={currentSuggestion}
        onNextSuggestion={handleNextSuggestion}
        onUseSuggestion={handleUseSuggestion}
      />
      <ConversationHistory
        messages={messages}
        selectedMessageId={selection.messageId}
        selectedWordIndices={selection.wordIndices}
        onWordClick={handleWordClick}
        showUserSpokenTextSetting={showSpokenText}
        className="flex-grow"
      />
      <UserInput
        onSendMessage={handleSendMessage}
        isRecording={isRecording}
        onToggleRecording={handleToggleRecording}
        showSpokenText={showSpokenText}
        onToggleShowSpokenText={() => setShowSpokenText(!showSpokenText)}
      />
    </div>
  );

  return (
    <>
      {isImagePractice ? (
        <ResizablePanelGroup direction="horizontal" className="h-full max-h-[calc(100vh-var(--header-height,60px))]">
          <ResizablePanel defaultSize={50}>
            <div className="flex h-full items-center justify-center p-4">
              <img src={imageUrl} alt="Practice context" className="max-h-full max-w-full object-contain rounded-lg" />
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50}>
            <ChatInterface />
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <div className="h-full max-h-[calc(100vh-var(--header-height,60px))]">
          <ChatInterface />
        </div>
      )}
      <TranslationSidebar
        {...translationSidebar}
        onClose={handleCloseTranslationSidebar}
      />
    </>
  );
};

export default PracticeView;
