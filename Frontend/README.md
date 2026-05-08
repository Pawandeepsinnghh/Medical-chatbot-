# 💻 Netsmartz Medical AI Chatbot - Frontend

A modern, responsive React-based web interface for the Netsmartz Medical AI Chatbot. Built with Vite, React 18, and Tailwind CSS, featuring real-time chat, dark mode, and a beautiful UI.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Setup & Installation](#setup--installation)
- [Project Structure](#project-structure)
- [Component Guide](#component-guide)
- [Features Deep Dive](#features-deep-dive)
- [State Management](#state-management)
- [Styling](#styling)
- [Building & Deployment](#building--deployment)
- [API Integration](#api-integration)

## ✨ Features

- **🎯 Real-time Chat Interface**: Interactive messaging with typing indicators
- **🌙 Dark Mode**: Toggle between light and dark themes with persistent state
- **📱 Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **💬 Chat History**: Multiple chat sessions with quick access sidebar
- **⚡ Quick Symptom Buttons**: Pre-defined medical symptom queries
- **📥 Download Conversations**: Export chat history as text file
- **🎨 Polished UI**: Premium animations, gradients, and modern design
- **⚕️ Medical Disclaimers**: Built-in warnings and safety messages
- **🏥 Emergency Button**: Quick access to emergency services
- **✨ Smooth Animations**: Fade-ins, bouncing indicators, and transitions

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React App (Vite)                         │
├─────────────────────────────────────────────────────────────┤
│                        App.jsx                              │
│  (State Management, API Logic, Message Handling)            │
└─────────────────────────────────────────────────────────────┘
            ↓                              ↓
    ┌──────────────┐           ┌──────────────────────────┐
    │  Header.jsx  │           │   Sidebar.jsx            │
    │  - Branding  │           │   - Chat History         │
    │  - Dark Mode │           │   - New Chat Button      │
    │  - Emergency │           │   - Utilities (Download, │
    └──────────────┘           │     Clear, Upload)       │
                               └──────────────────────────┘
                                       ↓
    ┌───────────────────────────────────────────────────────┐
    │              Main Content Area                        │
    ├───────────────────────────────────────────────────────┤
    │          ChatWindow.jsx                              │
    │  ┌─────────────────────────────────────────────┐    │
    │  │ MessageBubble.jsx (User & Bot messages)    │    │
    │  │ TypingIndicator (Loading state)            │    │
    │  │ WelcomeScreen (Initial state)              │    │
    │  └─────────────────────────────────────────────┘    │
    ├───────────────────────────────────────────────────────┤
    │          InputBox.jsx                                │
    │  ┌─────────────────────────────────────────────┐    │
    │  │ SymptomButtons.jsx (Quick queries)          │    │
    │  │ File Upload, Textarea, Send Button          │    │
    │  │ Voice Input (Coming soon)                   │    │
    │  └─────────────────────────────────────────────┘    │
    └───────────────────────────────────────────────────────┘
                            ↓
    ┌───────────────────────────────────────────────────────┐
    │         FastAPI Backend (http://localhost:8000)      │
    └───────────────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Build Tool | Vite 5.1.4 |
| Framework | React 18.2.0 |
| Styling | Tailwind CSS 3.4.1 |
| CSS Processing | PostCSS 8.4.35 |
| Node Version | 16+ |

## 📦 Setup & Installation

### 1. Navigate to Frontend Directory
```bash
cd Frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

- Application will start on: `http://localhost:5173`
- Auto-reload enabled for all code changes

## 📁 Project Structure

```
Frontend/
├── src/
│   ├── App.jsx                      # Main component & state management
│   ├── main.jsx                     # Entry point
│   ├── index.css                    # Global styles
│   ├── logo.png                     # Netsmartz logo
│   └── components/
│       ├── Header.jsx               # Top navigation bar
│       ├── Sidebar.jsx              # Left chat history panel
│       ├── ChatWindow.jsx           # Main chat display area
│       ├── MessageBubble.jsx        # Individual message rendering
│       ├── InputBox.jsx             # Message input area
│       └── SymptomButtons.jsx       # Quick symptom queries
├── public/                          # Static assets
├── index.html                       # HTML entry point
├── vite.config.js                   # Vite configuration
├── tailwind.config.js               # Tailwind CSS config
├── postcss.config.js                # PostCSS config
├── package.json                     # Dependencies & scripts
├── package-lock.json                # Dependency lock file
└── README.md                        # This file
```

## 🧩 Component Guide

### App.jsx (Main Component)
**Responsibilities:**
- Global state management for chats and messages
- API communication with backend
- Dark mode toggling
- Chat operations (create, clear, update)

**Key State:**
```javascript
const [darkMode, setDarkMode] = useState(false);
const [sidebarOpen, setSidebarOpen] = useState(true);
const [chats, setChats] = useState([...]);  // Chat history
const [activeChatId, setActiveChatId] = useState(1);
const [isTyping, setIsTyping] = useState(false);
const [error, setError] = useState(null);
```

**Key Functions:**
```javascript
fetchBotResponse(question)   // Calls FastAPI backend
sendMessage(text)             // Sends user message & gets response
newChat()                     // Creates new chat session
clearChat()                   // Clears active chat
downloadChat()                // Exports chat history
```

### Header.jsx
**Features:**
- Netsmartz branding with logo
- Dark/Light mode toggle
- Emergency button (tel:112)
- Medical disclaimer badge
- Responsive hamburger menu

**Props:**
- `darkMode`: Boolean for theme state
- `setDarkMode`: Theme setter function
- `sidebarOpen`: Sidebar visibility state
- `setSidebarOpen`: Sidebar toggle function

### Sidebar.jsx
**Features:**
- Chat history list with message counts
- Create new chat button
- Download current chat
- Clear chat messages
- Privacy notice

**Dynamic Styling:**
- Active chat highlighted with orange accent
- Hover effects for interactivity
- Dark mode adapted colors

### ChatWindow.jsx
**Components:**
1. **WelcomeScreen**: Shown when no messages exist
   - Feature cards highlighting capabilities
   - Call-to-action hint
   
2. **MessageBubble**: Individual message display
   - User messages (blue, right-aligned)
   - Bot messages (gray, left-aligned)
   
3. **TypingIndicator**: Loading state animation
   - Bouncing dots animation
   - "Analysing your symptoms" text

**Auto-scroll**: Automatically scrolls to latest message

### MessageBubble.jsx
**Rendering:**
- **User Messages**: Blue gradient background, right-aligned
- **Bot Response Card**: Multi-section structured response
  - Condition (blue section)
  - Advice (green section)
  - When to see doctor (red section)
  - Disclaimer (yellow section)

**Time Display**: Formatted timestamp for each message

### InputBox.jsx
**Features:**
1. **SymptomButtons**: Quick query suggestions
2. **File Upload**: Attach medical reports (UI only)
3. **Textarea**: Dynamic height adjustment
4. **Send Button**: Visual loading state
5. **Voice Button**: Coming soon (disabled)
6. **Disclaimer Footer**: Medical advice warning

**Keyboard Shortcuts:**
- `Enter`: Send message
- `Shift + Enter`: New line

### SymptomButtons.jsx
**Pre-defined Symptoms:**
- 🌡️ Fever
- 🤕 Headache
- 😷 Cough
- 🤢 Stomach Pain
- 💓 Chest Pain
- 😴 Fatigue

**Behavior:**
- Clicking inserts query into textarea
- Auto-focuses input field
- Smooth scale animation on hover

## 🎯 Features Deep Dive

### Chat Management
```javascript
// Create new chat
newChat() → generates unique ID → adds to chats array → sets as active

// Switch between chats
setActiveChatId(id) → updates active chat → rerenders messages

// Clear messages
clearChat() → empties messages array of active chat

// Download chat
downloadChat() → formats messages → creates blob → triggers download
```

### Message Flow
```javascript
User Types → Send Button Click → sendMessage(text)
    ↓
Add user message to state
    ↓
Fetch from API:
  POST http://localhost:8000/ask
  Body: { question: text }
    ↓
Update chat title from first message
    ↓
Show typing indicator
    ↓
Add bot response to state
    ↓
Hide typing indicator
    ↓
Auto-scroll to bottom
    ↓
Display formatted response card
```

### Error Handling
```javascript
try {
  const data = await fetchBotResponse(text);
  // Success path
} catch (e) {
  setError("Failed to get response. Make sure your Python backend...")
  // Displays red error banner
}
```

## 💾 State Management

### Chat Structure
```javascript
{
  id: 1,
  title: "What is diabetes?",  // From first message
  messages: [
    {
      id: 1234567890,
      role: "user",
      text: "What is diabetes?",
      time: Date object
    },
    {
      id: 1234567891,
      role: "bot",
      data: {
        condition: "...",
        advice: "...",
        whenToSeeDoctor: "..."
      },
      time: Date object
    }
  ],
  active: true
}
```

### Global State Flow
```
App.jsx (state keeper)
    ↓
  Props passed down to:
    ├─ Header (darkMode, setDarkMode, sidebarOpen, setSidebarOpen)
    ├─ Sidebar (chats, activeChatId, setActiveChatId, newChat, ...)
    ├─ ChatWindow (messages, isTyping, error, darkMode)
    └─ InputBox (onSend, isTyping, darkMode)
```

## 🎨 Styling

### Color Scheme

**Light Mode:**
- Primary: Orange (#FF6B00, #FF8C00) - Netsmartz branding
- Secondary: Blue (#3b82f6) - Interactive elements
- Background: White/Slate
- Text: Gray-900

**Dark Mode:**
- Background: Gray-950
- Cards: Gray-800/900
- Text: White/Gray-200
- Accents: Orange/Blue maintained

### Tailwind Configuration
```javascript
// tailwind.config.js - Custom utilities used:
- Gradients: from-orange-500 to-orange-600
- Animations: animate-fadeIn, animate-bounce, animate-spin
- Shadows: shadow-md, shadow-xl
- Responsive: sm:, md:, lg: breakpoints
```

### CSS Animations
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes bounce (built-in Tailwind)
```

## 🚀 Building & Deployment

### Development Build
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

Creates optimized bundle in `dist/` directory:
- Minified JavaScript
- Optimized CSS
- Lazy loading enabled
- Source maps generated

### Preview Production Build
```bash
npm run preview
```

Test production build locally before deployment.

### Deployment to Vercel/Netlify

**Vercel:**
```bash
npm i -g vercel
vercel
```

**Netlify:**
```bash
npm run build
# Drag-and-drop dist/ folder to Netlify
```

**Environment Setup for Deployment:**
```javascript
// Create .env.production
VITE_API_URL=https://your-backend-domain.com/ask
```

Update `App.jsx` to use environment variable:
```javascript
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/ask";

async function fetchBotResponse(question) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  // ...
}
```

## 🔌 API Integration

### Backend Connection
```javascript
// App.jsx - Line 8-18
async function fetchBotResponse(question) {
  const res = await fetch("http://localhost:8000/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });

  if (!res.ok) throw new Error("API error");
  const data = await res.json();
  return data;
}
```

### Expected Response Format
```json
{
  "condition": "Type 2 Diabetes Mellitus",
  "advice": "Please follow medical guidance from your doctor.",
  "whenToSeeDoctor": "If symptoms worsen or persist beyond 3 days."
}
```

### Error Scenarios

| Scenario | Handling |
|----------|----------|
| Backend offline | Red error banner displayed |
| Invalid response | Generic error message |
| Network timeout | "Failed to get response" message |
| CORS error | Check backend CORS configuration |

## 🔧 Configuration

### Change Backend URL
Edit `App.jsx` line 9:
```javascript
const res = await fetch("http://your-api-domain.com/ask", {
```

### Customize Symptom Buttons
Edit `SymptomButtons.jsx`:
```javascript
const symptoms = [
  { label: "Custom Symptom", query: "Custom query text" },
  // Add more...
];
```

### Modify Colors
Edit `tailwind.config.js` or use inline Tailwind classes.

### Disable Dark Mode
Remove from `App.jsx`:
```javascript
// Comment out or remove:
useEffect(() => {
  document.documentElement.classList.toggle("dark", darkMode);
}, [darkMode]);
```

## 📱 Responsive Breakpoints

```javascript
// Tailwind CSS breakpoints
sm: 640px   // Tablets
md: 768px   // Small laptops
lg: 1024px  // Desktop
xl: 1280px  // Large screens
```

**Mobile Optimizations:**
- Touch-friendly button sizes (44px min)
- Hidden elements on small screens (`hidden sm:block`)
- Responsive sidebar toggle
- Full-width chat area on mobile

## ✅ Checklist Before Production

- [ ] Backend API running and tested
- [ ] CORS settings configured correctly
- [ ] Environment variables set for production API
- [ ] Dark mode toggle tested
- [ ] Chat download feature working
- [ ] Responsive design tested on mobile
- [ ] Error states properly displayed
- [ ] Lighthouse performance audit passed
- [ ] Medical disclaimers visible
- [ ] Emergency button linking correctly

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| API call fails | Check backend running on port 8000 |
| CORS error | Backend must allow localhost:5173 |
| Styling not loading | Clear cache: `npm run dev` |
| Messages not appearing | Check browser console for errors |
| Dark mode not working | Verify `toggleDarkMode` function |
| Mobile layout broken | Test viewport in DevTools (F12) |

## 📊 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Android)

## 📚 Scripts

```bash
npm run dev      # Start development server
npm run build    # Create production bundle
npm run preview  # Preview production build
```

## 📞 Support

For frontend-specific issues:
1. Check browser console for errors (F12)
2. Verify backend is running
3. Test API manually with Postman
4. Check network tab in DevTools
5. Verify Tailwind CSS is compiling

## 📄 License

Built by Netsmartz | AI-Powered Software Development

---

**Next Steps:**
1. Run `npm install`
2. Ensure backend is running on localhost:8000
3. Run `npm run dev`
4. Visit `http://localhost:5173`
5. Start chatting with the medical AI assistant!
