import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, RotateCcw } from "lucide-react";
import { askChatBot } from "../../services/api"; // Updated import
import "./ChatBot.css";

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi there! 👋 I am CodeXO's AI Assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef(null);

  // Auto-scroll to the newest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input.trim();
    // Add user message to UI
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setInput("");
    setIsLoading(true);

    try {
      // Use the new centralized API function
      const response = await askChatBot(userText);
      
      setMessages((prev) => [
        ...prev, 
        { role: "bot", text: response.data || "Sorry, I couldn't process that." }
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev, 
        { role: "bot", text: "⚠️ Error connecting to the server. Please try again later." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const handleReset = () => {
    setMessages([
      { role: "bot", text: "Chat history cleared. How can I help you now?" }
    ]);
  };

  return (
    <div className="chat-bot-wrapper">
      {/* Floating Toggle Button */}
      <button
        type="button"
        className={`chat-bot-toggle ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Ask AI Assistant"
      >
        {isOpen ? <X size={22} /> : <Sparkles size={22} />}
      </button>

      {/* Floating Chat Box Window */}
      {isOpen && (
        <div className="chat-bot-window animate-scale-in">
          {/* Header */}
          <div className="chat-bot-header">
            <div className="chat-bot-header-info">
              <div className="chat-bot-avatar">
                <Sparkles size={16} />
              </div>
              <div>
                <h4 className="chat-bot-title">CodeXO AI</h4>
                <span className="chat-bot-status">Powered by Gemini</span>
              </div>
            </div>

            <div className="chat-bot-header-actions">
              <button
                type="button"
                className="chat-bot-icon-btn"
                onClick={handleReset}
                title="Clear Chat"
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                className="chat-bot-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="chat-bot-body custom-scroll">
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`chat-bot-msg-wrapper ${msg.role === 'user' ? 'user' : 'bot'}`}
              >
                <div className="chat-bot-msg animate-fade-in">
                  <p>{msg.text}</p>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="chat-bot-msg-wrapper bot">
                <div className="chat-bot-msg typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area (Footer) */}
          <div className="chat-bot-footer">
            <input
              type="text"
              className="chat-bot-input"
              placeholder="Ask anything about CodeXO..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={isLoading}
            />
            <button 
              className="chat-bot-send-btn" 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
