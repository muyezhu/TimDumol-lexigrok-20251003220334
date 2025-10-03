import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MessageBubble from '../MessageBubble';
import type { Message } from '../MessageBubble';

describe('MessageBubble', () => {
  const mockOnTextSelection = vi.fn();
  
  const mockMessage: Message = {
    id: 'test-1',
    text: 'Hello world, this is a test message.',
    sender: 'bot',
    timestamp: '10:30 AM'
  };

  beforeEach(() => {
    mockOnTextSelection.mockClear();
  });

  it('renders message text correctly', () => {
    render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    expect(screen.getByText(/Hello/)).toBeInTheDocument();
    expect(screen.getByText(/world/)).toBeInTheDocument();
    expect(screen.getByText(/test/)).toBeInTheDocument();
    expect(screen.getByText(/message/)).toBeInTheDocument();
  });

  it('applies correct styling for bot messages', () => {
    const { container } = render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    const bubble = container.firstChild;
    expect(bubble).toHaveClass('bg-gray-200', 'text-gray-800');
  });

  it('applies correct styling for user messages', () => {
    const userMessage: Message = {
      ...mockMessage,
      sender: 'user'
    };

    const { container } = render(
      <MessageBubble
        message={userMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    const bubble = container.firstChild;
    expect(bubble).toHaveClass('bg-blue-500', 'text-white');
  });

  it('handles single word click selection', () => {
    render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    const helloSpan = screen.getByText('Hello');
    fireEvent.click(helloSpan);

    expect(mockOnTextSelection).toHaveBeenCalledWith('Hello');
    expect(helloSpan).toHaveClass('bg-yellow-300');
  });

  it('extends selection to adjacent words when clicking', () => {
    render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    // Click first word
    const helloSpan = screen.getByText('Hello');
    fireEvent.click(helloSpan);
    expect(mockOnTextSelection).toHaveBeenCalledWith('Hello');

    // Click adjacent word - should extend selection
    const worldSpan = screen.getByText('world,');
    fireEvent.click(worldSpan);
    expect(mockOnTextSelection).toHaveBeenLastCalledWith('Hello world,');
  });

  it('starts new selection when clicking non-adjacent word', () => {
    render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    // Click first word
    const helloSpan = screen.getByText('Hello');
    fireEvent.click(helloSpan);
    expect(mockOnTextSelection).toHaveBeenCalledWith('Hello');

    // Click non-adjacent word - should start new selection
    const testSpan = screen.getByText('test');
    fireEvent.click(testSpan);
    expect(mockOnTextSelection).toHaveBeenLastCalledWith('test');
  });

  it('deselects word when clicking on already selected word', () => {
    render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    const helloSpan = screen.getByText('Hello');
    
    // First click selects
    fireEvent.click(helloSpan);
    expect(mockOnTextSelection).toHaveBeenCalledWith('Hello');
    expect(helloSpan).toHaveClass('bg-yellow-300');

    // Second click deselects
    fireEvent.click(helloSpan);
    expect(mockOnTextSelection).toHaveBeenLastCalledWith('');
    expect(helloSpan).not.toHaveClass('bg-yellow-300');
  });

  it('does not select whitespace when clicked', () => {
    const { container } = render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    // Find and click a space element
    const spaces = container.querySelectorAll('span');
    let spaceElement: HTMLElement | null = null;
    spaces.forEach(span => {
      if (span.textContent === ' ') {
        spaceElement = span;
      }
    });

    if (spaceElement) {
      fireEvent.click(spaceElement);
      expect(mockOnTextSelection).not.toHaveBeenCalled();
    }
  });

  it('displays timestamp when provided', () => {
    render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    expect(screen.getByText('10:30 AM')).toBeInTheDocument();
  });

  it('displays user spoken text when applicable', () => {
    const userMessage: Message = {
      ...mockMessage,
      sender: 'user'
    };

    render(
      <MessageBubble
        message={userMessage}
        onTextSelection={mockOnTextSelection}
        showUserSpokenText={true}
        originalUserSpokenText="Hola mundo"
      />
    );

    expect(screen.getByText(/You said: Hola mundo/)).toBeInTheDocument();
  });

  it('makes text non-selectable with mouse drag', () => {
    const { container } = render(
      <MessageBubble
        message={mockMessage}
        onTextSelection={mockOnTextSelection}
      />
    );

    const bubble = container.firstChild;
    expect(bubble).toHaveClass('select-none');
  });
});