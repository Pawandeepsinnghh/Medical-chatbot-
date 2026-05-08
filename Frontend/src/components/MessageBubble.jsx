// MessageBubble.jsx — Shows text, bot cards, and uploaded images

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit",
  });
}

function BotResponseCard({ data, darkMode }) {
  return (
    <div className={`rounded-2xl overflow-hidden shadow-md border max-w-lg animate-fadeIn ${
      darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-blue-100"
    }`}>
      <div className={`px-4 py-3 border-b ${darkMode ? "border-gray-700 bg-blue-900/20" : "border-blue-50 bg-blue-50"}`}>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-500 mb-1">🩺 Possible Condition</p>
        <p className={`text-sm leading-relaxed whitespace-pre-wrap ${darkMode ? "text-gray-200" : "text-gray-800"}`}>
          {data.condition}
        </p>
      </div>
      <div className={`px-4 py-3 border-b ${darkMode ? "border-gray-700" : "border-blue-50"}`}>
        <p className="text-xs font-bold uppercase tracking-wider text-green-500 mb-1">💊 Advice</p>
        <p className={`text-sm leading-relaxed ${darkMode ? "text-gray-200" : "text-gray-700"}`}>
          {data.advice}
        </p>
      </div>
      <div className="px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-wider text-red-500 mb-1">🏥 When to See a Doctor</p>
        <p className={`text-sm leading-relaxed ${darkMode ? "text-gray-200" : "text-gray-700"}`}>
          {data.whenToSeeDoctor}
        </p>
      </div>
      <div className={`px-4 py-2 text-xs font-medium ${darkMode ? "bg-yellow-900/20 text-yellow-400" : "bg-yellow-50 text-yellow-700"}`}>
        ⚠️ AI-generated only. Always consult a qualified doctor.
      </div>
    </div>
  );
}

export default function MessageBubble({ message, darkMode }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 animate-fadeIn ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-md ${
        isUser
          ? "bg-gradient-to-br from-blue-500 to-blue-700 text-white"
          : "bg-gradient-to-br from-slate-600 to-slate-800 text-white"
      }`}>
        {isUser ? "PS" : "AI"}
      </div>

      {/* Content */}
      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>

        {/* If user message has an image preview */}
        {isUser && message.imageUrl ? (
          <div className="flex flex-col items-end gap-2">
            <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed shadow-md">
              {message.text}
            </div>
            <img
              src={message.imageUrl}
              alt="Uploaded"
              className="max-w-[220px] max-h-[180px] rounded-xl shadow-md border-2 border-blue-200 object-cover"
            />
          </div>
        ) : isUser ? (
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed shadow-md">
            {message.text}
          </div>
        ) : (
          <BotResponseCard data={message.data} darkMode={darkMode} />
        )}

        <span className={`text-xs px-1 ${darkMode ? "text-gray-600" : "text-gray-400"}`}>
          {formatTime(message.time)}
        </span>
      </div>
    </div>
  );
}