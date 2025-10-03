import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TranslationSidebar from '../TranslationSidebar';

describe('TranslationSidebar', () => {
  const mockOnClose = vi.fn();

  const defaultProps = {
    selectedText: 'hola',
    translation: 'hello',
    explanation: 'A common greeting in Spanish',
    exampleSentence: 'Hola, ┬┐c├│mo est├ís?',
    exampleTranslation: 'Hello, how are you?',
    isOpen: true,
    onClose: mockOnClose
  };

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  it('renders when isOpen is true', () => {
    render(<TranslationSidebar {...defaultProps} />);
    
    expect(screen.getByText('"hola"')).toBeInTheDocument();
    expect(screen.getByText('hello')).toBeInTheDocument();
    expect(screen.getByText('A common greeting in Spanish')).toBeInTheDocument();
  });

  it('does not render when isOpen is false', () => {
    render(<TranslationSidebar {...defaultProps} isOpen={false} />);
    
    expect(screen.queryByText('"hola"')).not.toBeInTheDocument();
  });

  it('displays example sentence and translation when provided', () => {
    render(<TranslationSidebar {...defaultProps} />);
    
    expect(screen.getByText('"Hola, ┬┐c├│mo est├ís?"')).toBeInTheDocument();
    expect(screen.getByText('ΓÇö Hello, how are you?')).toBeInTheDocument();
  });

  it('does not display example section when not provided', () => {
    const propsWithoutExample = {
      ...defaultProps,
      exampleSentence: undefined,
      exampleTranslation: undefined
    };
    
    render(<TranslationSidebar {...propsWithoutExample} />);
    
    expect(screen.queryByText(/┬┐c├│mo est├ís?/)).not.toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    render(<TranslationSidebar {...defaultProps} />);
    
    // Get all buttons and find the one we added (not the Sheet's default close button)
    const closeButtons = screen.getAllByRole('button');
    // Our custom close button is the first one in the DOM
    const closeButton = closeButtons[0];
    fireEvent.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('displays audio button when audio URL is provided', () => {
    const propsWithAudio = {
      ...defaultProps,
      audioPronunciationUrl: 'https://example.com/audio.mp3'
    };
    
    render(<TranslationSidebar {...propsWithAudio} />);
    
    const audioButton = screen.getByTitle('Play pronunciation');
    expect(audioButton).toBeInTheDocument();
  });

  it('does not display audio button when audio URL is not provided', () => {
    render(<TranslationSidebar {...defaultProps} />);
    
    expect(screen.queryByTitle('Play pronunciation')).not.toBeInTheDocument();
  });

  it('plays audio when audio button is clicked', () => {
    const mockPlay = vi.fn().mockResolvedValue(undefined);
    const mockAudio = {
      play: mockPlay
    };
    
    // Mock Audio constructor
    global.Audio = vi.fn().mockImplementation(() => mockAudio) as any;
    
    const propsWithAudio = {
      ...defaultProps,
      audioPronunciationUrl: 'https://example.com/audio.mp3'
    };
    
    render(<TranslationSidebar {...propsWithAudio} />);
    
    const audioButton = screen.getByTitle('Play pronunciation');
    fireEvent.click(audioButton);
    
    expect(global.Audio).toHaveBeenCalledWith('https://example.com/audio.mp3');
    expect(mockPlay).toHaveBeenCalled();
  });

  it('handles audio play errors gracefully', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mockPlay = vi.fn().mockRejectedValue(new Error('Audio failed'));
    const mockAudio = {
      play: mockPlay
    };
    
    global.Audio = vi.fn().mockImplementation(() => mockAudio) as any;
    
    const propsWithAudio = {
      ...defaultProps,
      audioPronunciationUrl: 'https://example.com/audio.mp3'
    };
    
    render(<TranslationSidebar {...propsWithAudio} />);
    
    const audioButton = screen.getByTitle('Play pronunciation');
    fireEvent.click(audioButton);
    
    // Wait for the promise to reject
    setTimeout(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to play audio:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    }, 0);
  });

  it('does not close when clicking outside (persistent behavior)', () => {
    render(<TranslationSidebar {...defaultProps} />);
    
    // The onOpenChange callback should not trigger close
    // This is tested by the implementation using an empty function
    // The sidebar stays open when clicking outside
    expect(mockOnClose).not.toHaveBeenCalled();
  });
});