import React, { useEffect } from "react";
import "./Spinner.css";

export default function LoadingSpinner({ 
    message = "Loading CodeXO Workspace...", 
    fullScreen = true 
}) {

    useEffect(() => {
        if (fullScreen) {
            document.body.style.overflow = "hidden";
            return () => {
                document.body.style.overflow = "auto";
            };
        }
    }, [fullScreen]);

    return (
        <div 
            className={`codexo-loader-container ${fullScreen ? "fixed-overlay" : "relative-box"}`}
            role="alert" 
            aria-busy="true"
        >
            <div className="codexo-spinner-ring"></div>
            <p className="codexo-loader-text">{message}</p>
        </div>
    );
}
