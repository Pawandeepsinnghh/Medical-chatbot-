// Sidebar.jsx — Chat history, upload, download, clear

export default function Sidebar({
  open,
  chats,
  activeChatId,
  setActiveChatId,
  newChat,
  clearChat,
  downloadChat,
  onUpload,
  darkMode,
}) {
  if (!open) return null;

  return (
    <aside className={`flex flex-col w-64 flex-shrink-0 border-r h-full transition-colors duration-300 ${
      darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-orange-100"
    }`}>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={newChat}
          className="w-full flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold text-sm shadow transition-all hover:scale-105"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Chat
        </button>
      </div>

      {/* Chat History List */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        <p className={`text-xs font-semibold uppercase tracking-wider px-2 py-2 ${
          darkMode ? "text-gray-500" : "text-gray-400"
        }`}>
          Recent Chats
        </p>

        {chats.length === 0 && (
          <p className={`text-xs text-center px-2 py-4 ${darkMode ? "text-gray-600" : "text-gray-400"}`}>
            No chats yet. Start a new one!
          </p>
        )}

        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => setActiveChatId(chat.id)}
            className={`w-full text-left px-3 py-2.5 rounded-xl mb-1 transition-all group ${
              chat.id === activeChatId
                ? darkMode
                  ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                  : "bg-orange-50 text-orange-700 border border-orange-200"
                : darkMode
                ? "hover:bg-gray-800 text-gray-400"
                : "hover:bg-slate-50 text-gray-600"
            }`}
          >
            <div className="flex items-start gap-2">
              {/* Icon — image or chat */}
              <span className="mt-0.5 flex-shrink-0 text-sm">
                {chat.title.startsWith("Report:") ? "📎" : "💬"}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{chat.title}</p>
                <p className={`text-xs truncate mt-0.5 ${
                  chat.id === activeChatId
                    ? darkMode ? "text-orange-400/60" : "text-orange-500/70"
                    : "opacity-50"
                }`}>
                  {chat.messages.length === 0
                    ? "Empty chat"
                    : chat.messages[chat.messages.length - 1]?.role === "user"
                    ? `You: ${chat.messages[chat.messages.length - 1]?.text?.slice(0, 25)}…`
                    : "Bot replied"}
                </p>
              </div>
              {/* Message count badge */}
              {chat.messages.length > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                  chat.id === activeChatId
                    ? "bg-orange-200 text-orange-700"
                    : darkMode ? "bg-gray-700 text-gray-400" : "bg-gray-100 text-gray-500"
                }`}>
                  {chat.messages.length}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Bottom Utility Buttons */}
      <div className={`p-3 border-t space-y-1 ${darkMode ? "border-gray-800" : "border-orange-100"}`}>

        {/* Upload Report */}
        {/* Upload Report */}
<input
  type="file"
  id="sidebar-upload"
  className="hidden"
  accept="application/pdf,image/jpeg,image/jpg,image/png,image/webp"
  onChange={(e) => {
    const file = e.target.files[0];
    if (file) {
      onUpload(file);
      e.target.value = "";
    }
  }}
/>
<button
  onClick={() => document.getElementById("sidebar-upload").click()}
  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition hover:scale-105 ${
    darkMode ? "hover:bg-gray-800 text-gray-400" : "hover:bg-orange-50 text-gray-600"
  }`}
>
  <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
  Upload Report / Image
</button>

        {/* Download Chat */}
        <button
          onClick={downloadChat}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition hover:scale-105 ${
            darkMode ? "hover:bg-gray-800 text-gray-400" : "hover:bg-orange-50 text-gray-600"
          }`}
        >
          <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download Chat
        </button>

        {/* Clear Chat */}
        <button
          onClick={clearChat}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition hover:scale-105 ${
            darkMode ? "hover:bg-red-900/20 text-red-400" : "hover:bg-red-50 text-red-500"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Clear Chat
        </button>

        {/* Privacy */}
        <div className={`mt-2 p-2 rounded-lg text-xs ${
          darkMode ? "bg-gray-800 text-gray-500" : "bg-slate-50 text-gray-400"
        }`}>
          🔒 Your data is private and never stored on our servers.
        </div>
      </div>
    </aside>
  );
}