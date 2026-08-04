import React from "react";
import "./LoadingSpinner.css";

export default function LoadingSpinner() {
    return (
        <div className="codexo-global-loader">
            <div className="codexo-spinner-ring"></div>
            <p>Loading CodeXO Workspace...</p>
        </div>
    );
}
