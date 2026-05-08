import streamlit as st
from chatbot import ask_question

st.set_page_config(
    page_title="Netsmartz Medical Chatbot",
    page_icon="🏥",
    layout="wide"
)

# Custom CSS
st.markdown("""
<style>
    .stApp {
        background: linear-gradient(135deg, #FF6B00 0%, #FF8C00 30%, #FFF5E6 70%, #FFFFFF 100%);
    }
    .main-header {
        background: linear-gradient(90deg, #FF6B00, #FF8C00);
        padding: 20px 30px;
        border-radius: 15px;
        text-align: center;
        margin-bottom: 20px;
        box-shadow: 0 4px 15px rgba(255,107,0,0.4);
    }
    .main-header h1 {
        color: white;
        font-size: 2.5em;
        font-weight: bold;
        margin: 0;
    }
    .main-header p {
        color: #FFE4CC;
        font-size: 1.1em;
        margin: 5px 0 0 0;
    }
    .company-bar {
        background: white;
        padding: 10px 20px;
        border-radius: 10px;
        text-align: center;
        margin-bottom: 15px;
        border: 2px solid #FF6B00;
        box-shadow: 0 2px 10px rgba(255,107,0,0.2);
    }
    .company-name {
        color: #FF6B00;
        font-size: 1.8em;
        font-weight: 900;
        letter-spacing: 2px;
    }
    .company-tagline {
        color: #666;
        font-size: 0.9em;
    }
    .stat-card {
        background: white;
        border-radius: 10px;
        padding: 15px;
        text-align: center;
        border-top: 4px solid #FF6B00;
        box-shadow: 0 2px 10px rgba(255,107,0,0.1);
    }
    .stat-number {
        font-size: 2em;
        font-weight: bold;
        color: #FF6B00;
    }
    .stat-label {
        color: #666;
        font-size: 0.9em;
    }
    .stButton button {
        background: linear-gradient(90deg, #FF6B00, #FF8C00);
        color: white;
        border: none;
        border-radius: 25px;
        padding: 8px 20px;
        font-weight: bold;
        cursor: pointer;
    }
    .stButton button:hover {
        background: linear-gradient(90deg, #E55A00, #E57A00);
        box-shadow: 0 4px 15px rgba(255,107,0,0.4);
    }
</style>
""", unsafe_allow_html=True)

# ── COMPANY BAR WITH LOGO FROM URL ──
col_logo, col_title = st.columns([1, 4])
with col_logo:
    st.markdown("""
    <img src="https://www.netsmartz.com/wp-content/uploads/2024/01/netsmartz-logo.svg" 
    width="180" style="margin-top:10px;">
    """, unsafe_allow_html=True)
with col_title:
    st.markdown("""
    <div class="company-bar">
        <div class="company-name">⚡ NETSMARTZ</div>
        <div class="company-tagline">AI-Powered Software Development Company — Since 1999</div>
    </div>
    """, unsafe_allow_html=True)

# ── MAIN HEADER ──
st.markdown("""
<div class="main-header">
    <h1>🏥 Medical AI Chatbot</h1>
    <p>Ask questions from your medical documents — Powered by Groq AI</p>
</div>
""", unsafe_allow_html=True)

# ── STATS ROW ──
col1, col2, col3, col4 = st.columns(4)
with col1:
    st.markdown("""
    <div class="stat-card">
        <div class="stat-number">41K+</div>
        <div class="stat-label">📄 Knowledge Chunks</div>
    </div>""", unsafe_allow_html=True)
with col2:
    st.markdown("""
    <div class="stat-card">
        <div class="stat-number">24/7</div>
        <div class="stat-label">⏰ Available</div>
    </div>""", unsafe_allow_html=True)
with col3:
    st.markdown("""
    <div class="stat-card">
        <div class="stat-number">AI</div>
        <div class="stat-label">🤖 Groq Powered</div>
    </div>""", unsafe_allow_html=True)
with col4:
    st.markdown("""
    <div class="stat-card">
        <div class="stat-number">🔒</div>
        <div class="stat-label">Secure & Private</div>
    </div>""", unsafe_allow_html=True)

st.markdown("<br>", unsafe_allow_html=True)

# ── SIDEBAR ──
with st.sidebar:
    st.markdown("""
    <img src="https://www.netsmartz.com/wp-content/uploads/2024/01/netsmartz-logo.svg" 
    width="200" style="margin-bottom:10px;">
    """, unsafe_allow_html=True)
    st.markdown("### 🏥 Medical AI Assistant")
    st.markdown("---")
    st.markdown("#### 💡 Quick Questions")

    quick_questions = [
        "What is diabetes?",
        "Symptoms of fever?",
        "What is blood pressure?",
        "How does heart work?",
        "What causes anemia?",
        "Signs of heart attack?"
    ]

    for q in quick_questions:
        if st.button(q, key=q):
            st.session_state.quick_q = q

    st.markdown("---")
    st.markdown("#### ℹ️ About")
    st.info("This chatbot answers questions from your medical PDF document using AI.")

    if st.button("🗑️ Clear Chat"):
        st.session_state.messages = []
        st.rerun()

# ── CHAT AREA ──
if "messages" not in st.session_state:
    st.session_state.messages = []

if "quick_q" not in st.session_state:
    st.session_state.quick_q = None

# Welcome message
if len(st.session_state.messages) == 0:
    st.markdown("""
    <div style="text-align:center; padding:30px; color:#FF6B00;">
        <h3>👋 Welcome to Netsmartz Medical Chatbot!</h3>
        <p>Ask any medical question or click a quick question from the sidebar.</p>
    </div>
    """, unsafe_allow_html=True)

# Display chat history
for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.write(msg["content"])

# Handle quick question from sidebar
if st.session_state.quick_q:
    question = st.session_state.quick_q
    st.session_state.quick_q = None
    st.session_state.messages.append({"role": "user", "content": question})
    with st.chat_message("user"):
        st.write(question)
    with st.spinner("🔍 Searching medical knowledge..."):
        answer = ask_question(question)
    st.session_state.messages.append({"role": "assistant", "content": answer})
    with st.chat_message("assistant"):
        st.write(answer)

# Handle typed question
if question := st.chat_input("💬 Ask your medical question here..."):
    st.session_state.messages.append({"role": "user", "content": question})
    with st.chat_message("user"):
        st.write(question)
    with st.spinner("🔍 Searching medical knowledge..."):
        answer = ask_question(question)
    st.session_state.messages.append({"role": "assistant", "content": answer})
    with st.chat_message("assistant"):
        st.write(answer)

# ── FOOTER ──
st.markdown("---")
st.markdown("""
<div style="text-align:center; color:#FF6B00; font-size:0.9em;">
    <strong>⚡ NETSMARTZ</strong> | AI-Powered Medical Chatbot | Built with Groq + LangChain + Streamlit
</div>
""", unsafe_allow_html=True)