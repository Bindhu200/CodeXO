import React, { useState } from "react";
import { MessageSquare, X, ChevronLeft, RotateCcw, HelpCircle, ChevronRight } from "lucide-react";
import "./FaqBot.css";

const FAQ_TREE = {
  id: "root",
  title: "Main Topics",
  message: "Hi there! 👋 Welcome to CodeXO. How can I assist you today?",
  options: [
    {
      id: "platform",
      label: "🚀 About CodeXO Platform",
      message: "CodeXO is an advanced competitive programming & code execution platform designed to build algorithmic mastery.",
      options: [
        {
          id: "features",
          label: "What features are offered?",
          message: "CodeXO provides a real-time Code Playground, Competitive Arenas/Contests, Leaderboards, Heatmaps, and Official Certifications!"
        },
        {
          id: "languages",
          label: "Which programming languages are supported?",
          message: "We currently support Java, Python, C++, and JavaScript for playground execution and contest submissions."
        }
      ]
    },
    {
      id: "contests",
      label: "⚔️ Contests & Arenas",
      message: "Here is what you need to know about our Competitive Coding Arenas:",
      options: [
        {
          id: "host_contest",
          label: "Can I host my own contest?",
          message: "Yes! Under the Contests tab, click 'Host New Contest'. You can create public or private contests with custom problems and test cases."
        },
        {
          id: "contest_scoring",
          label: "How is scoring calculated?",
          message: "Scores are assigned per problem. Time and memory performance act as tie-breakers on live contest leaderboards."
        }
      ]
    },
    {
      id: "certs",
      label: "🏆 Certificates & Milestones",
      message: "Earn verified credentials as you solve algorithmic problems on CodeXO.",
      options: [
        {
          id: "claim_cert",
          label: "How do I claim a certificate?",
          message: "Go to the Certificates tab. Once you reach solved milestones (250, 500, or 1000 problems), the 'Claim Certificate' button will unlock."
        },
        {
          id: "print_cert",
          label: "Can I verify and print certificates?",
          message: "Yes! Every claimed certificate includes a unique verification hash and a print-ready official record view."
        }
      ]
    },
    {
      id: "account",
      label: "👤 Account & Settings",
      message: "Need help managing your profile or language settings?",
      options: [
        {
          id: "change_lang",
          label: "How do I change the website language?",
          message: "Open Settings -> Language tab to switch between 10+ supported languages using Google Translate."
        },
        {
          id: "edit_profile",
          label: "How do I update my profile details?",
          message: "Head over to Settings to edit your full name, bio, social links, developer preferences, and change your password."
        }
      ]
    }
  ]
};

export default function FaqBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState([FAQ_TREE]);

  const currentNode = history[history.length - 1];

  const handleSelectOption = (option) => {
    if (option.options || option.message) {
      setHistory((prev) => [...prev, option]);
    }
  };

  const handleBack = () => {
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  const handleReset = () => {
    setHistory([FAQ_TREE]);
  };

  return (
    <div className="faq-bot-wrapper">
      {/* Floating Toggle Button */}
      <button
        type="button"
        className={`faq-bot-toggle ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Need Help? FAQ Bot"
      >
        {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
      </button>

      {/* Floating Chat Box Window */}
      {isOpen && (
        <div className="faq-bot-window animate-scale-in">
          {/* Header */}
          <div className="faq-bot-header">
            <div className="faq-bot-header-info">
              <div className="faq-bot-avatar">
                <HelpCircle size={16} />
              </div>
              <div>
                <h4 className="faq-bot-title">CodeXO Assistant</h4>
                <span className="faq-bot-status">Instant Answers</span>
              </div>
            </div>

            <div className="faq-bot-header-actions">
              {history.length > 1 && (
                <button
                  type="button"
                  className="faq-bot-icon-btn"
                  onClick={handleReset}
                  title="Reset to Top Menu"
                >
                  <RotateCcw size={14} />
                </button>
              )}
              <button
                type="button"
                className="faq-bot-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Navigation Bar / Breadcrumb */}
          {history.length > 1 && (
            <div className="faq-bot-nav">
              <button type="button" className="faq-bot-back-btn" onClick={handleBack}>
                <ChevronLeft size={14} /> Back
              </button>
              <span className="faq-bot-depth-tag">Level {history.length - 1}</span>
            </div>
          )}

          {/* Messages & Options Area */}
          <div className="faq-bot-body custom-scroll">
            <div className="faq-bot-msg bot-msg animate-fade-in">
              <p>{currentNode.message}</p>
            </div>

            {/* Tree Navigation Buttons */}
            {currentNode.options && currentNode.options.length > 0 && (
              <div className="faq-bot-options-grid">
                {currentNode.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="faq-bot-option-card"
                    onClick={() => handleSelectOption(opt)}
                  >
                    <span>{opt.label}</span>
                    <ChevronRight size={14} className="opt-arrow" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="faq-bot-footer">
            <span>CodeXO Automated Guide</span>
          </div>
        </div>
      )}
    </div>
  );
}
