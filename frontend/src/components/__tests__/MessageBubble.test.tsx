import { render, screen, fireEvent } from '@testing-library/react';
import { vi, expect, it, describe } from 'vitest';
import MessageBubble, { Message } from '../MessageBubble';

describe('MessageBubble', () => {
  const mockMessage: Message = {
    id: 'test-message-1',
    text: 'Hello world this is a test',
    sender: 'bot',
    timestamp: '12:34 PM',
  };

  it('renders the message text correctly', () => {
    render(
      <MessageBubble
        message={mockMessage}
        selectedWordIndices={new Set()}
        onWordClick={() => {}}
      />
    );
    // Check for parts of the text to ensure it's rendered, split into spans
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('world')).toBeInTheDocument();
    expect(screen.getByText('this')).toBeInTheDocument();
    expect(screen.getByText('is')).toBeInTheDocument();
    expect(screen.getByText('a')).toBeInTheDocument();
    expect(screen.getByText('test')).toBeInTheDocument();
  });

  it('calls onWordClick with the correct messageId and wordIndex', () => {
    const onWordClick = vi.fn();
    render(
      <MessageBubble
        message={mockMessage}
        selectedWordIndices={new Set()}
        onWordClick={onWordClick}
      />
    );

    const wordToClick = screen.getByText('world');
    fireEvent.click(wordToClick);

    expect(onWordClick).toHaveBeenCalledWith(mockMessage.id, 1);
  });

  it('applies selected styling to words based on selectedWordIndices', () => {
    const selectedWordIndices = new Set([0, 2]); // "Hello" and "this"
    render(
      <MessageBubble
        message={mockMessage}
        selectedWordIndices={selectedWordIndices}
        onWordClick={() => {}}
      />
    );

    const firstWord = screen.getByText('Hello');
    const thirdWord = screen.getByText('this');
    const secondWord = screen.getByText('world');

    // These checks are based on the classes applied in the component
    // The mock in PracticeView.test.tsx uses a simple 'selected' class, but the real component uses conditional classes.
    // We will check for the class that indicates selection for a 'bot' message.
    expect(firstWord.className).toContain('bg-gray-400/50');
    expect(thirdWord.className).toContain('bg-gray-400/50');
    expect(secondWord.className).not.toContain('bg-gray-400/50');
  });

  it('applies correct selected styling for user messages', () => {
    const userMessage: Message = { ...mockMessage, sender: 'user' };
    const selectedWordIndices = new Set([1]); // "world"
    render(
      <MessageBubble
        message={userMessage}
        selectedWordIndices={selectedWordIndices}
        onWordClick={() => {}}
      />
    );

    const selectedWord = screen.getByText('world');
    expect(selectedWord.className).toContain('bg-blue-700/70');
  });
});