import { useState, useEffect } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import InputBox from "./components/InputBox";

async function fetchBotResponse(question) {
  const res = await fetch("http://localhost:8000/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error("API error");
  return await res.json();
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chats, setChats] = useState([
    { id: 1, title: "New Chat", messages: [], active: true },
  ]);
  const [activeChatId, setActiveChatId] = useState(1);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const activeChat = chats.find((c) => c.id === activeChatId);

  const updateMessages = (msg) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChatId
          ? { ...c, messages: [...c.messages, msg] }
          : c
      )
    );
  };

  const sendMessage = async (text, uploadedData = null) => {
    if (!text.trim()) return;
    setError(null);

    const userMsg = {
      id: Date.now(),
      role: "user",
      text,
      time: new Date(),
    };
    updateMessages(userMsg);

    if (uploadedData) {
      const botMsg = {
        id: Date.now() + 1,
        role: "bot",
        data: uploadedData,
        time: new Date(),
      };
      updateMessages(botMsg);
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId && c.title === "New Chat"
            ? { ...c, title: text.slice(0, 30) }
            : c
        )
      );
      return;
    }

    setIsTyping(true);
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChatId && c.title === "New Chat"
          ? { ...c, title: text.slice(0, 30) + (text.length > 30 ? "…" : "") }
          : c
      )
    );

    try {
      const data = await fetchBotResponse(text);
      const botMsg = {
        id: Date.now() + 1,
        role: "bot",
        data,
        time: new Date(),
      };
      updateMessages(botMsg);
    } catch (e) {
      setError("Failed to get response. Make sure your Python backend is running on port 8000.");
    } finally {
      setIsTyping(false);
    }
  };

  const newChat = async () => {
    await fetch("http://localhost:8000/clear", { method: "POST" }).catch(() => {});
    const id = Date.now();
    setChats((prev) => [
      ...prev,
      { id, title: "New Chat", messages: [], active: false },
    ]);
    setActiveChatId(id);
  };

  const clearChat = () => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChatId ? { ...c, messages: [] } : c
      )
    );
  };

  const downloadChat = () => {
    if (!activeChat || activeChat.messages.length === 0) {
      alert("No messages to download!");
      return;
    }
    const lines = activeChat.messages.map((m) => {
      if (m.role === "user") {
        return `You (${new Date(m.time).toLocaleTimeString()}): ${m.text}`;
      }
      return `Bot (${new Date(m.time).toLocaleTimeString()}):\n  Condition: ${m.data?.condition}\n  Advice: ${m.data?.advice}\n  When to see doctor: ${m.data?.whenToSeeDoctor}`;
    });
    const content = `Netsmartz Medical Chatbot — Chat History\nDate: ${new Date().toLocaleDateString()}\n\n${lines.join("\n\n")}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medical-chat-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── THIS IS THE KEY FUNCTION — handles both image and PDF ──
  const handleFileUpload = async (file) => {
    if (!file) return;

    // Create preview URL for images
    const isImage = file.type.startsWith("image/");
    const imageUrl = isImage ? URL.createObjectURL(file) : null;

    // Show user message immediately with image preview
    const userMsg = {
      id: Date.now(),
      role: "user",
      text: `📎 Uploaded: ${file.name}`,
      imageUrl,
      time: new Date(),
    };
    updateMessages(userMsg);
    setIsTyping(true);
    setError(null);

    // Build form data
    const formData = new FormData();
    formData.append("file", file);

    try {
      const isPDF = file.name.toLowerCase().endsWith(".pdf");
      const endpoint = isPDF
        ? "http://localhost:8000/upload/pdf"
        : "http://localhost:8000/upload/image";

      console.log("Uploading to:", endpoint);
      console.log("File:", file.name, file.type, file.size);

      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("Upload error:", errText);
        throw new Error("Upload failed: " + errText);
      }

      const data = await res.json();
      console.log("Upload response:", data);

      const botMsg = {
        id: Date.now() + 1,
        role: "bot",
        data,
        time: new Date(),
      };
      updateMessages(botMsg);

      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId && c.title === "New Chat"
            ? { ...c, title: `Report: ${file.name.slice(0, 20)}` }
            : c
        )
      );
    } catch (err) {
      console.error("Upload caught error:", err);
      setError(`Upload failed: ${err.message}. Make sure backend is running on port 8000.`);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className={`flex flex-col h-screen font-sans transition-colors duration-300 ${
      darkMode ? "bg-gray-950 text-white" : "bg-slate-50 text-gray-900"
    }`}>
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          open={sidebarOpen}
          chats={chats}
          activeChatId={activeChatId}
          setActiveChatId={setActiveChatId}
          newChat={newChat}
          clearChat={clearChat}
          downloadChat={downloadChat}
          onUpload={handleFileUpload}
          darkMode={darkMode}
        />
        <main className="flex flex-col flex-1 overflow-hidden">
          <ChatWindow
            messages={activeChat?.messages || []}
            isTyping={isTyping}
            error={error}
            darkMode={darkMode}
          />
          <InputBox
            onSend={sendMessage}
            onUpload={handleFileUpload}
            isTyping={isTyping}
            darkMode={darkMode}
          />
        </main>
      </div>
    </div>
  );
}