import { useEffect, useState } from "react";
import "./Toast.css";

function Toast({ message, type, show, onClose }) {
    const [shouldRender, setShouldRender] = useState(show);

    useEffect(() => {
        if (show) {
            setShouldRender(true);
            const timer = setTimeout(() => {
                if (onClose) onClose();
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [show, onClose]);

    if (!shouldRender && !show) return null;

    const getTypeIcon = () => {
        switch (type) {
            case "success": return "🟢";
            case "error": return "🔴";
            case "info":
            default: return "🟡";
        }
    };

    return (
        <div
            className={`toast-modern-container ${type} ${show ? "visible" : "hidden"}`}
            onAnimationEnd={() => { if (!show) setShouldRender(false); }}
        >
            <div className="toast-content-wrapper">
                <span className="toast-status-icon">{getTypeIcon()}</span>
                <p className="toast-message-payload">{message}</p>
            </div>
            <div className="toast-progress-bar"></div>
        </div>
    );
}

export default Toast;
