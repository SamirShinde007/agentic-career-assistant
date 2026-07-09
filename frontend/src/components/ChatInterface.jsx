import { useRef, useEffect } from 'react';
import { Send, Bot, User } from 'lucide-react';
import './ChatInterface.css';

export default function ChatInterface({
  messages,
  onSendMessage,
  inputValue,
  onInputChange,
  isLoading,
  placeholder = 'Type your answer...',
  disabled = false,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !disabled) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <div className="chat">
      {/* Messages */}
      <div className="chat__messages">
        {messages.length === 0 && (
          <div className="chat__empty">
            <Bot size={40} className="chat__empty-icon" />
            <p>Your AI interview session will begin here.</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`chat__row chat__row--${msg.role}`}>
            <div className={`chat__avatar chat__avatar--${msg.role}`}>
              {msg.role === 'ai' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div className={`chat-bubble ${msg.role}`}>
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="chat__row chat__row--ai">
            <div className="chat__avatar chat__avatar--ai">
              <Bot size={16} />
            </div>
            <div className="chat__typing">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat__input-row">
        <textarea
          className="textarea chat__textarea"
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isLoading}
          rows={2}
        />
        <button
          className="btn btn-primary chat__send"
          onClick={onSendMessage}
          disabled={disabled || isLoading || !inputValue.trim()}
        >
          <Send size={18} />
        </button>
      </div>
      <p className="chat__hint">Press Enter to send, Shift+Enter for new line</p>
    </div>
  );
}
