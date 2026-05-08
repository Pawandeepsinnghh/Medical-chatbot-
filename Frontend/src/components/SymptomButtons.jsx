// SymptomButtons.jsx — Premium symptom chip buttons

const symptoms = [
  { label: "🌡️ Fever", query: "I have high fever and body ache" },
  { label: "🤕 Headache", query: "I am suffering from severe headache" },
  { label: "😷 Cough", query: "I have persistent cough and cold" },
  { label: "🤢 Stomach Pain", query: "I have stomach pain and nausea" },
  { label: "💓 Chest Pain", query: "I have chest pain and shortness of breath" },
  { label: "😴 Fatigue", query: "I feel very tired and fatigued all day" },
];

export default function SymptomButtons({ onSelect, darkMode }) {
  return (
    <div className="flex flex-wrap gap-2">
      {symptoms.map((s) => (
        <button
          key={s.label}
          onClick={() => onSelect(s.query)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 hover:scale-105 hover:shadow-md ${
            darkMode
              ? "border-blue-500/40 bg-blue-500/10 text-blue-400 hover:bg-blue-500/25"
              : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:border-blue-400"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}