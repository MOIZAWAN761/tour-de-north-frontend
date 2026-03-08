import React from "react";
import { useNavigate } from "react-router-dom";

export default function ErrorPage({ status, title, message, onBack }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) onBack(); // clear error in Redux
    navigate("/"); // go back to home page (or change to previous route)
  };

  // Optional: show emoji for fun UX
  const statusEmoji = {
    401: "🔒",
    403: "🚫",
    404: "😕",
    500: "💥",
    Unknown: "❌",
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-theme text-theme px-4">
      <div className="text-center bg-card border border-theme rounded-xl p-8 shadow-md max-w-md w-full">
        <div className="text-6xl mb-4">{statusEmoji[status] || "⚠️"}</div>
        <h1 className="text-4xl font-heading font-bold mb-2">{status}</h1>
        <h2 className="text-2xl font-semibold mb-4">{title}</h2>
        <p className="text-muted mb-6">{message}</p>

        <button
          onClick={handleBack}
          className="btn-primary px-6 py-3 rounded-xl hover:brightness-90 transition"
        >
          Go Back Home
        </button>
      </div>
    </div>
  );
}
