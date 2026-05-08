// Header.jsx — Professional header with Netsmartz logo + tagline

import netsmartLogo from "../logo.png";

export default function Header({ darkMode, setDarkMode, sidebarOpen, setSidebarOpen }) {
  return (
    <header className={`flex items-center justify-between px-4 py-3 border-b z-10 transition-colors duration-300 ${
      darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-100 shadow-sm"
    }`}>

      {/* LEFT — Hamburger + Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen((p) => !p)}
          className={`p-2 rounded-lg transition ${
            darkMode ? "hover:bg-gray-800 text-gray-400" : "hover:bg-gray-100 text-gray-500"
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex items-center gap-3">
          <img
            src={netsmartLogo}
            alt="Netsmartz Logo"
            className="h-10 w-auto object-contain"
          />
          <div className="hidden sm:flex flex-col leading-tight">
            <span className={`font-bold text-base tracking-tight ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
              Medical Assistant
            </span>
            
          </div>
        </div>
      </div>

      {/* CENTER — Tagline */}
      <div className={`hidden md:flex items-center gap-2 text-sm font-semibold px-5 py-2 rounded-full border ${
        darkMode
          ? "border-orange-500/30 bg-orange-500/10 text-orange-400"
          : "border-orange-200 bg-orange-50 text-orange-600"
      }`}>
        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
        </svg>
        Your Health, Our Priority
      </div>

      {/* RIGHT — Emergency + Dark mode + Avatar */}
      <div className="flex items-center gap-2">
          <a
          href="tel:112"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition shadow-sm"
        >
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
          </svg>
          Emergency
        </a>

        <button
          onClick={() => setDarkMode((p) => !p)}
          className={`p-2 rounded-lg transition ${
            darkMode ? "hover:bg-gray-800 text-yellow-400" : "hover:bg-gray-100 text-gray-500"
          }`}
        >
          {darkMode ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          )}
        </button>

        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-xs font-bold shadow">
          PS
        </div>

      </div>

    </header>
  );
}