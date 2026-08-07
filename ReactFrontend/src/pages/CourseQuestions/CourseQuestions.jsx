import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
    ArrowLeft, Award, BookOpen, CheckCircle2, XCircle, 
    ChevronLeft, ChevronRight, RotateCcw, Trophy, Sparkles, 
    Send, Check, HelpCircle, AlertTriangle 
} from "lucide-react";
import API, { fetchCourseById, submitCourseQuiz } from "../../services/api";
import "./CourseQuestions.css";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

function CourseQuestions() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [quizResult, setQuizResult] = useState(null);

    useEffect(() => {
        const loadCourse = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetchCourseById(id);
                setCourse(res.data);
            } catch (err) {
                console.error("Failed to load course questions:", err);
                setError(err.response?.data?.message || "Failed to load course certification details.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadCourse();
        }
    }, [id]);

    const handleSelectOption = (questionId, optionIdx) => {
        if (quizResult) return; // Prevent changing after submission
        setUserAnswers(prev => ({
            ...prev,
            [questionId]: optionIdx
        }));
    };

    const questions = course?.questions || [];
    const totalQuestions = questions.length;
    const answeredCount = Object.keys(userAnswers).length;
    const isAllAnswered = totalQuestions > 0 && answeredCount === totalQuestions;
    const currentQuestion = questions[currentIndex];

    const handleSubmitQuiz = async () => {
        if (submitting) return;

        if (answeredCount < totalQuestions) {
            const confirmSubmit = window.confirm(
                `You have answered ${answeredCount} of ${totalQuestions} questions. Are you sure you want to submit?`
            );
            if (!confirmSubmit) return;
        }

        setSubmitting(true);
        try {
            const res = await submitCourseQuiz(id, userAnswers);
            const data = res.data;

            // Prefer score metrics returned directly from backend evaluation
            let scorePercent = data.scorePercent;
            let correctCount = data.correctCount;
            let totalQ = data.totalQuestions || totalQuestions;

            if (scorePercent === undefined) {
                let calcCorrect = 0;
                questions.forEach(q => {
                    if (q.correctOptionIndex !== undefined && userAnswers[q.id] === q.correctOptionIndex) {
                        calcCorrect++;
                    }
                });
                correctCount = calcCorrect;
                scorePercent = totalQuestions > 0 ? Math.round((calcCorrect / totalQuestions) * 100) : (data.passed ? 100 : 0);
            }

            setQuizResult({
                passed: data.passed,
                message: data.message,
                scorePercent,
                correctCount,
                totalQuestions: totalQ
            });
        } catch (err) {
            console.error("Failed to submit course quiz:", err);
            alert("Error submitting quiz answers. Please check your connection and try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetakeQuiz = () => {
        setUserAnswers({});
        setQuizResult(null);
        setCurrentIndex(0);
    };

    if (loading) {
        return (
            <div className="cq-root">
                <div className="cq-loading-box">
                    <div className="cq-spinner" />
                    <p style={{ fontWeight: 700, color: "#71717a" }}>Loading Course Assessment...</p>
                </div>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="cq-root">
                <div className="cq-error-box">
                    <AlertTriangle size={48} color="#ef4444" />
                    <h2 style={{ fontSize: "22px", fontWeight: 800 }}>Course Assessment Unavailable</h2>
                    <p style={{ color: "#71717a" }}>{error || "Course not found."}</p>
                    <button className="cq-back-btn" onClick={() => navigate("/dashboard")}>
                        <ArrowLeft size={16} /> Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="cq-root">
            {/* Header Navigation Bar */}
            <header className="cq-header">
                <div className="cq-header-left">
                    <button className="cq-back-btn" onClick={() => navigate("/dashboard")}>
                        <ArrowLeft size={15} /> Dashboard
                    </button>
                    <div className="cq-title-group">
                        <h1>{course.title}</h1>
                        <span className="cq-skill-badge">{course.skill || "General"}</span>
                    </div>
                </div>

                <div className="cq-header-right">
                    <div className="cq-progress-stat">
                        <BookOpen size={15} />
                        <span>{answeredCount} of {totalQuestions} Answered</span>
                        <div className="cq-progress-bar-wrap">
                            <div 
                                className="cq-progress-bar-fill"
                                style={{ width: `${totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                </div>
            </header>

            {/* Quiz Result View */}
            {quizResult ? (
                <div className="cq-result-card animate-view-entry">
                    <div className={`cq-result-badge-icon ${quizResult.passed ? "pass" : "fail"}`}>
                        {quizResult.passed ? <Trophy size={40} /> : <XCircle size={40} />}
                    </div>

                    <h2>{quizResult.passed ? "Certification Unlocked! 🎉" : "Assessment Not Passed"}</h2>
                    <p>{quizResult.message}</p>

                    <div className="cq-score-grid">
                        <div className="cq-score-box">
                            <span className={`cq-score-val ${quizResult.passed ? "pass" : "fail"}`}>
                                {quizResult.scorePercent}%
                            </span>
                            <span className="cq-score-lbl">Score Achieved</span>
                        </div>
                        <div className="cq-score-box">
                            <span className="cq-score-val" style={{ color: "#18181b" }}>
                                {quizResult.correctCount} / {quizResult.totalQuestions}
                            </span>
                            <span className="cq-score-lbl">Correct Answers</span>
                        </div>
                        <div className="cq-score-box">
                            <span className="cq-score-val" style={{ color: quizResult.passed ? "#16a34a" : "#ef4444" }}>
                                {quizResult.passed ? "PASSED" : "FAILED"}
                            </span>
                            <span className="cq-score-lbl">Status (70% Req)</span>
                        </div>
                    </div>

                    {quizResult.passed && (
                        <div style={{
                            marginBottom: "28px", 
                            padding: "16px", 
                            background: "rgba(22, 163, 74, 0.06)", 
                            borderRadius: "12px", 
                            border: "1px solid rgba(22, 163, 74, 0.2)",
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            textAlign: "left"
                        }}>
                            <CheckCircle2 size={24} color="#16a34a" style={{ flexShrink: 0 }} />
                            <div>
                                <h4 style={{ margin: 0, fontWeight: 800, color: "#16a34a", fontSize: "14px" }}>
                                    Official Credential Granted
                                </h4>
                                <p style={{ margin: "2px 0 0 0", fontSize: "13px", color: "#52525b" }}>
                                    Your verified certificate has been issued and stored in your credentials profile.
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="cq-result-actions">
                        {quizResult.passed ? (
                            <button 
                                className="cq-submit-btn" 
                                style={{ padding: "12px 28px", fontSize: "15px" }}
                                onClick={() => navigate("/dashboard")}
                            >
                                <Award size={18} /> View Credentials in Dashboard
                            </button>
                        ) : (
                            <>
                                <button className="cq-nav-action-btn" onClick={() => navigate("/dashboard")}>
                                    <ArrowLeft size={16} /> Back to Dashboard
                                </button>
                                <button className="cq-submit-btn" onClick={handleRetakeQuiz}>
                                    <RotateCcw size={16} /> Retake Assessment
                                </button>
                            </>
                        )}
                    </div>
                </div>
            ) : totalQuestions === 0 ? (
                <div className="cq-error-box">
                    <HelpCircle size={48} color="#71717a" />
                    <h2>No Questions Available</h2>
                    <p>This course does not have any questions initialized yet.</p>
                    <button className="cq-back-btn" onClick={() => navigate("/dashboard")}>
                        <ArrowLeft size={16} /> Return to Dashboard
                    </button>
                </div>
            ) : (
                /* Main Quiz Workspace */
                <main className="cq-container">
                    {/* Left Sidebar Navigator */}
                    <aside className="cq-sidebar">
                        <div className="cq-sidebar-title">
                            <span>Question Index</span>
                            <span style={{ fontSize: "11px", color: "#3b82f6" }}>{answeredCount}/{totalQuestions}</span>
                        </div>

                        <div className="cq-questions-grid">
                            {questions.map((q, idx) => {
                                const isCurrent = idx === currentIndex;
                                const isAnswered = userAnswers[q.id] !== undefined;

                                return (
                                    <button
                                        key={q.id || idx}
                                        type="button"
                                        className={`cq-nav-pill ${isCurrent ? "active" : ""} ${isAnswered ? "answered" : ""}`}
                                        onClick={() => setCurrentIndex(idx)}
                                    >
                                        {idx + 1}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="cq-nav-legend">
                            <div className="cq-legend-item">
                                <span className="cq-legend-dot current" /> Current Question
                            </div>
                            <div className="cq-legend-item">
                                <span className="cq-legend-dot answered" /> Answered
                            </div>
                            <div className="cq-legend-item">
                                <span className="cq-legend-dot unanswered" /> Not Answered
                            </div>
                        </div>
                    </aside>

                    {/* Main Question Display */}
                    <section className="cq-main-content">
                        {currentQuestion && (
                            <div className="cq-card animate-view-entry">
                                <div className="cq-question-header">
                                    <span className="cq-question-num-tag">
                                        Question {currentIndex + 1} of {totalQuestions}
                                    </span>
                                    {userAnswers[currentQuestion.id] !== undefined && (
                                        <span style={{ fontSize: "12px", fontWeight: 700, color: "#16a34a", display: "flex", alignItems: "center", gap: "4px" }}>
                                            <Check size={14} /> Saved
                                        </span>
                                    )}
                                </div>

                                <h2 className="cq-question-text">{currentQuestion.questionText}</h2>

                                <div className="cq-options-list">
                                    {currentQuestion.options?.map((optText, optIdx) => {
                                        const isSelected = userAnswers[currentQuestion.id] === optIdx;

                                        return (
                                            <div
                                                key={optIdx}
                                                className={`cq-option-item ${isSelected ? "selected" : ""}`}
                                                onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                                            >
                                                <div className="cq-option-letter">
                                                    {OPTION_LETTERS[optIdx] || optIdx + 1}
                                                </div>
                                                <span className="cq-option-text">{optText}</span>
                                                <div className="cq-radio-indicator">
                                                    {isSelected && <div className="cq-radio-dot" />}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Bottom Actions Bar */}
                        <div className="cq-actions-bar">
                            <button
                                type="button"
                                className="cq-nav-action-btn"
                                disabled={currentIndex === 0}
                                onClick={() => setCurrentIndex(prev => prev - 1)}
                            >
                                <ChevronLeft size={16} /> Previous
                            </button>

                            {currentIndex < totalQuestions - 1 ? (
                                <button
                                    type="button"
                                    className="cq-nav-action-btn"
                                    onClick={() => setCurrentIndex(prev => prev + 1)}
                                >
                                    Next <ChevronRight size={16} />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="cq-submit-btn"
                                    disabled={submitting}
                                    onClick={handleSubmitQuiz}
                                >
                                    {submitting ? "Submitting..." : "Submit Certification Assessment"} <Send size={15} />
                                </button>
                            )}
                        </div>
                    </section>
                </main>
            )}
        </div>
    );
}

export default CourseQuestions;
