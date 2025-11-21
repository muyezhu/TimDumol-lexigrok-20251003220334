import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, expect, it, describe, beforeEach } from 'vitest';
import PracticeView from '../PracticeView';

// Mock child components to isolate PracticeView logic
vi.mock('../ConversationHistory', () => ({
  default: ({ messages, selectedMessageId, selectedWordIndices, onWordClick }: any) => (
    <div data-testid="conversation-history">
      {messages.map((msg: any) => (
        <div key={msg.id} data-testid={`message-${msg.id}`}>
          {msg.text.split(' ').map((word: string, index: number) => (
            <span
              key={index}
              data-testid={`word-${msg.id}-${index}`}
              onClick={() => onWordClick(msg.id, index)}
              className={selectedMessageId === msg.id && selectedWordIndices.has(index) ? 'selected' : ''}
            >
              {word}
            </span>
          ))}
        </div>
      ))}
    </div>
  ),
}));

vi.mock('../UserInput', () => ({
  default: () => <div data-testid="user-input" />,
}));
vi.mock('../SuggestionPrompt', () => ({
  default: () => <div data-testid="suggestion-prompt" />,
}));
vi.mock('../TranslationSidebar', () => ({
  default: ({ isOpen, selectedText }: any) =>
    isOpen ? <div data-testid="translation-sidebar">{selectedText}</div> : null,
}));
vi.mock('@tanstack/react-router', () => ({
  Link: (props: any) => <a {...props} />,
  createFileRoute: () => ({
    useSearch: () => ({
        topicId: 'general',
        topicName: 'General Practice',
        imageUrl: undefined,
    }),
  }),
}));


describe('PracticeView Word Selection', () => {
  beforeEach(() => {
    // IntersectionObserver isn't available in test environment
    const mockIntersectionObserver = vi.fn();
    mockIntersectionObserver.mockReturnValue({
      observe: () => null,
      unobserve: () => null,
      disconnect: () => null,
    });
    window.IntersectionObserver = mockIntersectionObserver;
  });

  it('selects a single word on click', async () => {
    render(<PracticeView />);
    
    // Wait for the initial bot message to be set
    await waitFor(() => {
      expect(screen.getByTestId('message-bot-intro')).toBeInTheDocument();
    });

    const wordToClickTestId = 'word-bot-intro-2'; // "practice"
    fireEvent.click(screen.getByTestId(wordToClickTestId));

    await waitFor(() => {
      expect(screen.getByTestId(wordToClickTestId)).toHaveClass('selected');
      const sidebar = screen.getByTestId('translation-sidebar');
      expect(sidebar).toBeInTheDocument();
      expect(sidebar).toHaveTextContent("practice");
    });
  });

  it('extends selection to an adjacent word', async () => {
    render(<PracticeView />);
    await waitFor(() => {
        expect(screen.getByTestId('message-bot-intro')).toBeInTheDocument();
    });

    const firstWordTestId = 'word-bot-intro-2'; // "practice"
    const secondWordTestId = 'word-bot-intro-3'; // "the"

    fireEvent.click(screen.getByTestId(firstWordTestId));
    await waitFor(() => expect(screen.getByTestId(firstWordTestId)).toHaveClass('selected'));

    fireEvent.click(screen.getByTestId(secondWordTestId));
    await waitFor(() => {
        expect(screen.getByTestId(firstWordTestId)).toHaveClass('selected');
        expect(screen.getByTestId(secondWordTestId)).toHaveClass('selected');
        const sidebar = screen.getByTestId('translation-sidebar');
        expect(sidebar).toHaveTextContent("practice the");
    });
  });

  it('resets selection when a non-adjacent word is clicked', async () => {
    render(<PracticeView />);
    await waitFor(() => {
        expect(screen.getByTestId('message-bot-intro')).toBeInTheDocument();
    });
    
    const firstWordTestId = 'word-bot-intro-1'; // "Let's"
    const nonAdjacentWordTestId = 'word-bot-intro-4'; // "topic:"

    fireEvent.click(screen.getByTestId(firstWordTestId));
    await waitFor(() => expect(screen.getByTestId(firstWordTestId)).toHaveClass('selected'));

    fireEvent.click(screen.getByTestId(nonAdjacentWordTestId));
    await waitFor(() => {
        expect(screen.getByTestId(firstWordTestId)).not.toHaveClass('selected');
        expect(screen.getByTestId(nonAdjacentWordTestId)).toHaveClass('selected');
        const sidebar = screen.getByTestId('translation-sidebar');
        expect(sidebar).toHaveTextContent("topic:");
    });
  });

  it('clears selection when a selected word is clicked again', async () => {
    render(<PracticeView />);
    await waitFor(() => {
        expect(screen.getByTestId('message-bot-intro')).toBeInTheDocument();
    });

    const wordToClickTestId = 'word-bot-intro-2'; // "practice"
    
    // First click to select
    fireEvent.click(screen.getByTestId(wordToClickTestId));
    await waitFor(() => {
        expect(screen.getByTestId(wordToClickTestId)).toHaveClass('selected');
        expect(screen.getByTestId('translation-sidebar')).toBeInTheDocument();
    });

    // Second click to deselect
    fireEvent.click(screen.getByTestId(wordToClickTestId));
    await waitFor(() => {
        expect(screen.getByTestId(wordToClickTestId)).not.toHaveClass('selected');
        expect(screen.queryByTestId('translation-sidebar')).not.toBeInTheDocument();
    });
  });
});