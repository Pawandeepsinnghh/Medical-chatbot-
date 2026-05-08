// ChatWindow.jsx — Premium scrollable chat area

import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

function TypingIndicator({ darkMode }) {
  return (
    <div className="flex gap-3 items-end animate-fadeIn">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white text-xs font-bold shadow flex-shrink-0">
        AI
      </div>
      <div className={`px-4 py-3 rounded-2xl rounded-bl-sm shadow-md ${darkMode ? "bg-gray-800" : "bg-white border border-blue-100"}`}>
        <div className="flex gap-1.5 items-center">
          <span className={`text-xs mr-2 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>Analysing your symptoms</span>
          {[0,1,2].map((i) => (
            <span key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function WelcomeScreen({ darkMode }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 px-4">
      <div className="flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-xl">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </div>
        <div className="text-center">
          <h2 className={`text-2xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
            Netsmartz Medical Assistant
          </h2>
          <p className={`text-sm mt-1 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
            Ask anything from your medical documents
          </p>
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
        {[
          { icon: "🔍", title: "Smart Search", desc: "Searches your medical PDFs instantly" },
          { icon: "⚡", title: "Fast Answers", desc: "Groq AI responds in seconds" },
          { icon: "🔒", title: "100% Private", desc: "Your data is never stored" },
        ].map((f) => (
          <div key={f.title} className={`p-4 rounded-2xl text-center border shadow-sm hover:shadow-md transition-shadow ${
            darkMode ? "bg-gray-800/60 border-gray-700 text-gray-300" : "bg-white border-blue-100 text-gray-600"
          }`}>
            <div className="text-2xl mb-2">{f.icon}</div>
            <p className="text-xs font-bold">{f.title}</p>
            <p className="text-xs opacity-60 mt-1">{f.desc}</p>
          </div>
        ))}
      </div>

      <div className={`flex items-center gap-2 text-xs px-4 py-2 rounded-full ${
        darkMode ? "bg-blue-900/20 text-blue-400" : "bg-blue-50 text-blue-600"
      }`}>
        <span>👆</span>
        <span>Click a symptom button below or type your question to get started</span>
      </div>
    </div>
  );
}

export default function ChatWindow({ messages, isTyping, error, darkMode }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      {messages.length === 0 && !isTyping ? (
        <WelcomeScreen darkMode={darkMode} />
      ) : (
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} darkMode={darkMode} />
          ))}
          {isTyping && <TypingIndicator darkMode={darkMode} />}
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm max-w-lg shadow-sm">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error} — Make sure your Python backend is running.
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}