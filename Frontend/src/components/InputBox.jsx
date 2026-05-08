// InputBox.jsx — Text + Voice + File upload all working

import { useState, useRef, useEffect } from "react";
import SymptomButtons from "./SymptomButtons";

export default function InputBox({ onSend, onUpload, isTyping, darkMode }) {
  const [text, setText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadFileName, setUploadFileName] = useState("");
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return;
    }
    setVoiceSupported(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += t;
        else interim += t;
      }
      setText(final || interim);
    };

    recognition.onstart = () => setVoiceStatus("listening");
    recognition.onend = () => {
      setIsListening(false);
      setVoiceStatus(null);
    };
    recognition.onerror = (e) => {
      setIsListening(false);
      if (e.error === "not-allowed") setVoiceStatus("denied");
      else if (e.error === "no-speech") setVoiceStatus("noSpeech");
      else setVoiceStatus("error");
      setTimeout(() => setVoiceStatus(null), 3000);
    };
    recognitionRef.current = recognition;
  }, []);

  const toggleVoice = () => {
    if (!voiceSupported) {
      alert("Please use Google Chrome for voice input.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setVoiceStatus(null);
    } else {
      setText("");
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // ── This is the fixed file handler ──
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      console.log("No file selected");
      return;
    }

    console.log("File selected:", file.name, file.type, file.size);
    setUploadFileName(file.name);
    setUploadStatus("uploading");

    try {
      await onUpload(file); // Pass file directly — not event
      setUploadStatus("success");
    } catch (err) {
      console.error("Upload error:", err);
      setUploadStatus("error");
    } finally {
      setTimeout(() => {
        setUploadStatus(null);
        setUploadFileName("");
      }, 3000);
      // Reset so same file can be uploaded again
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSend = () => {
    if (!text.trim() || isTyping) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setVoiceStatus(null);
    }
    onSend(text.trim());
    setText("");
    textareaRef.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`border-t px-4 py-4 transition-colors duration-300 ${
      darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-blue-100"
    }`}>
      <div className="max-w-3xl mx-auto space-y-3">

        {/* Symptom chips */}
        <SymptomButtons
          onSelect={(q) => {
            setText(q);
            textareaRef.current?.focus();
          }}
          darkMode={darkMode}
        />

        {/* Voice status */}
        {voiceStatus && (
          <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium border ${
            voiceStatus === "listening"
              ? darkMode ? "bg-red-900/20 border-red-500/30 text-red-400" : "bg-red-50 border-red-200 text-red-600"
              : voiceStatus === "noSpeech"
              ? darkMode ? "bg-yellow-900/20 border-yellow-500/30 text-yellow-400" : "bg-yellow-50 border-yellow-200 text-yellow-700"
              : darkMode ? "bg-red-900/20 border-red-500/30 text-red-400" : "bg-red-50 border-red-200 text-red-600"
          }`}>
            {voiceStatus === "listening" && (
              <div className="flex items-end gap-0.5 h-5 flex-shrink-0">
                {[3, 6, 9, 6, 3].map((h, i) => (
                  <div key={i} className="w-1 bg-red-500 rounded-full animate-pulse"
                    style={{ height: `${h * 2}px`, animationDelay: `${i * 0.12}s` }} />
                ))}
              </div>
            )}
            <span className="flex-1">
              {voiceStatus === "listening" && "🎤 Listening... speak your symptoms"}
              {voiceStatus === "denied" && "❌ Microphone denied. Allow mic in browser settings."}
              {voiceStatus === "noSpeech" && "⚠️ No speech detected. Try again."}
              {voiceStatus === "error" && "❌ Voice error. Please try again."}
            </span>
            {voiceStatus === "listening" && (
              <button onClick={toggleVoice}
                className="px-3 py-1 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
                Stop
              </button>
            )}
          </div>
        )}

        {/* Upload status */}
        {uploadStatus && (
          <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border ${
            uploadStatus === "uploading"
              ? darkMode ? "bg-blue-900/20 border-blue-500/30 text-blue-400" : "bg-blue-50 border-blue-200 text-blue-600"
              : uploadStatus === "success"
              ? darkMode ? "bg-green-900/20 border-green-500/30 text-green-400" : "bg-green-50 border-green-200 text-green-600"
              : darkMode ? "bg-red-900/20 border-red-500/30 text-red-400" : "bg-red-50 border-red-200 text-red-600"
          }`}>
            {uploadStatus === "uploading" && (
              <svg className="w-4 h-4 animate-spin flex-shrink-0" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            <span>
              {uploadStatus === "uploading" && `⏳ Analysing ${uploadFileName}...`}
              {uploadStatus === "success" && `✅ ${uploadFileName} analysed!`}
              {uploadStatus === "error" && `❌ Upload failed. Check backend is running.`}
            </span>
          </div>
        )}

        {/* Main input row */}
        <div className={`flex items-end gap-2 p-2 rounded-2xl border-2 transition-all duration-200 ${
          isListening
            ? "border-red-400 bg-red-50/40"
            : darkMode
            ? "bg-gray-800 border-gray-700 focus-within:border-blue-500 focus-within:shadow-md"
            : "bg-slate-50 border-blue-100 focus-within:border-blue-400 focus-within:bg-white focus-within:shadow-md"
        }`}>

          {/* Hidden file input — accepts PDF + images */}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* 📎 Upload button */}
          <button
            type="button"
            onClick={() => {
              console.log("Upload button clicked");
              fileInputRef.current?.click();
            }}
            disabled={isTyping || uploadStatus === "uploading"}
            title="Upload PDF or Image (jpg, png)"
            className={`p-2 rounded-xl transition-all flex-shrink-0 ${
              isTyping || uploadStatus === "uploading"
                ? "text-gray-300 cursor-not-allowed"
                : darkMode
                ? "text-gray-400 hover:text-blue-400 hover:bg-gray-700 active:scale-90"
                : "text-gray-400 hover:text-blue-500 hover:bg-blue-50 active:scale-90"
            }`}
          >
            {uploadStatus === "uploading" ? (
              <svg className="w-5 h-5 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            )}
          </button>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder={
              isListening
                ? "🎤 Your words appear here..."
                : "Type symptoms, speak via mic, or upload PDF/image..."
            }
            rows={1}
            disabled={isTyping}
            className={`flex-1 resize-none bg-transparent outline-none text-sm leading-relaxed px-2 py-1.5 max-h-32 ${
              isListening
                ? "text-red-600 placeholder-red-300"
                : darkMode
                ? "text-white placeholder-gray-500"
                : "text-gray-800 placeholder-gray-400"
            } disabled:opacity-50`}
            style={{ scrollbarWidth: "none" }}
          />

          {/* 🎤 Mic button */}
          <button
            type="button"
            onClick={toggleVoice}
            disabled={isTyping}
            title={isListening ? "Stop listening" : "Click to speak"}
            className={`p-2 rounded-xl flex-shrink-0 transition-all duration-200 ${
              !voiceSupported
                ? "text-gray-300 cursor-not-allowed"
                : isListening
                ? "bg-red-500 text-white shadow-lg scale-110 hover:bg-red-600"
                : darkMode
                ? "text-gray-400 hover:text-red-400 hover:bg-gray-700 hover:scale-110"
                : "text-gray-400 hover:text-red-500 hover:bg-red-50 hover:scale-110"
            }`}
          >
            {isListening ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
          </button>

          {/* ➤ Send button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={!text.trim() || isTyping}
            title="Send message"
            className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white hover:from-blue-600 hover:to-blue-800 transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 hover:scale-105 active:scale-95"
          >
            {isTyping ? (
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>

        {/* Hints */}
        <div className={`flex items-center justify-center gap-4 text-xs ${
          darkMode ? "text-gray-600" : "text-gray-400"
        }`}>
          <span>⌨️ Type</span>
          <span className={`w-1 h-1 rounded-full ${darkMode ? "bg-gray-700" : "bg-gray-300"}`} />
          <span className={!voiceSupported ? "line-through opacity-40" : ""}>🎤 Speak</span>
          <span className={`w-1 h-1 rounded-full ${darkMode ? "bg-gray-700" : "bg-gray-300"}`} />
          <span>📎 PDF / Image</span>
          <span className={`w-1 h-1 rounded-full ${darkMode ? "bg-gray-700" : "bg-gray-300"}`} />
          <span className="text-blue-500 font-semibold">Netsmartz</span>
        </div>
      </div>
    </div>
  );
}