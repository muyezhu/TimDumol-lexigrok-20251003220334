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
    expect(firstWord.className).toContain('bg-gray-400/50');
    expect(firstWord.className).toContain('rounded');
    expect(thirdWord.className).toContain('bg-gray-400/50');
    expect(thirdWord.className).toContain('rounded');
    expect(secondWord.className).not.toMatch('bg-gray-400/50');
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
    expect(selectedWord.className).toContain('rounded');
  });

  it('applies continuous styling for multi-word selections', () => {
    const selectedWordIndices = new Set([1, 2]); // "world" and "this"
    render(
      <MessageBubble
        message={mockMessage}
        selectedWordIndices={selectedWordIndices}
        onWordClick={() => {}}
      />
    );
    const firstSelectedWord = screen.getByText('world');
    const secondSelectedWord = screen.getByText('this');
    expect(firstSelectedWord.className).toContain('rounded-l');
    expect(firstSelectedWord.className).not.toContain('rounded-r');
    expect(secondSelectedWord.className).not.toContain('rounded-l');
    expect(secondSelectedWord.className).toContain('rounded-r');
  });

  it('handles punctuation correctly in tokenizer', () => {
    const punctuationMessage: Message = {
      id: 'test-message-2',
      text: 'Hello, world! How are you?',
      sender: 'bot',
      timestamp: '12:34 PM',
    };
    render(
      <MessageBubble
        message={punctuationMessage}
        selectedWordIndices={new Set()}
        onWordClick={() => {}}
      />
    );
    expect(screen.getByText('Hello,')).toBeInTheDocument();
    expect(screen.getByText('world!')).toBeInTheDocument();
    expect(screen.getByText('How')).toBeInTheDocument();
    expect(screen.getByText('are')).toBeInTheDocument();
    expect(screen.getByText('you?')).toBeInTheDocument();
  });

  it('applies overlapping margins for continuous multi-word selections', () => {
    const selectedWordIndices = new Set([1, 2]); // "world" and "this"
    render(
      <MessageBubble
        message={mockMessage}
        selectedWordIndices={selectedWordIndices}
        onWordClick={() => {}}
      />
    );
    const firstSelectedWord = screen.getByText('world');
    const secondSelectedWord = screen.getByText('this');
    expect(firstSelectedWord).toHaveStyle('margin-right: -0.25em');
    expect(secondSelectedWord).toHaveStyle('margin-left: -0.25em');
  });

  it('applies rounded corners only to start and end of selected range', () => {
    const selectedWordIndices = new Set([1, 2, 3]); // "world", "this", "is"
    render(
      <MessageBubble
        message={mockMessage}
        selectedWordIndices={selectedWordIndices}
        onWordClick={() => {}}
      />
    );
    const firstSelectedWord = screen.getByText('world');
    const middleSelectedWord = screen.getByText('this');
    const lastSelectedWord = screen.getByText('is');
    expect(firstSelectedWord.className).toContain('rounded-l');
    expect(firstSelectedWord.className).not.toContain('rounded-r');
    expect(middleSelectedWord.className).not.toContain('rounded-r');
    expect(middleSelectedWord.className).not.toContain('rounded-l');
    expect(lastSelectedWord.className).not.toContain('rounded-l');
    expect(lastSelectedWord.className).toContain('rounded-r');
  });

  // New test for multi-word selection UX: start and end of range
  it('applies rounded corners for single selected word', () => {
    const selectedWordIndices = new Set([1]); // "world", "this", "is"
    render(
      <MessageBubble
        message={mockMessage}
        selectedWordIndices={selectedWordIndices}
        onWordClick={() => {}}
      />
    );
    const firstSelectedWord = screen.getByText('world');
    expect(firstSelectedWord.className).toContain('rounded-r');
    expect(firstSelectedWord.className).toContain('rounded-l');
  });
});
