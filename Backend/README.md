# 🏥 Netsmartz Medical AI Chatbot - Backend

A powerful AI-driven medical chatbot backend built with FastAPI, LangChain, and Groq AI. This service answers medical questions based on PDF document knowledge using vector embeddings and advanced language models.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Data Pipeline](#data-pipeline)
- [Running the Application](#running-the-application)
- [Configuration](#configuration)

## ✨ Features

- **AI-Powered Q&A**: Uses Groq's Llama 3.3 70B model for intelligent medical question answering
- **Vector Database**: ChromaDB for fast semantic search across medical documents
- **PDF Processing**: Automatic PDF loading and chunking for efficient retrieval
- **RESTful API**: FastAPI-based endpoint for easy integration with frontend
- **CORS Support**: Pre-configured for React frontend on localhost:5173
- **Free Embeddings**: HuggingFace embeddings (no API key required)
- **Retrieval QA Chain**: LangChain integration for context-aware responses

## 🏗️ Architecture

```
User Query (React Frontend)
        ↓
   FastAPI Server (/ask endpoint)
        ↓
  LangChain RetrievalQA
        ↓
  Groq LLM (llama-3.3-70b-versatile)
        ↓
  ChromaDB Vector Store (medical_db/)
        ↓
   Response with:
   - Condition: AI-predicted medical condition
   - Advice: Medical guidance
   - When to See Doctor: Urgency indicators
```

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Web Framework | FastAPI |
| LLM | Groq API (Llama 3.3 70B) |
| Embeddings | HuggingFace (all-MiniLM-L6-v2) |
| Vector DB | ChromaDB |
| RAG Framework | LangChain |
| Python Version | 3.8+ |

## 📦 Setup & Installation

### 1. Clone Repository
```bash
cd Backend
```

### 2. Create Virtual Environment
```bash
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Create `.env` File
```bash
cp .env.example .env
```

## 🔑 Environment Variables

Create a `.env` file in the Backend directory:

```env
# Groq API Key (Get from https://console.groq.com/keys)
GROQ_API_KEY=your_groq_api_key_here

# Optional: Debugging
DEBUG=false
```

**Getting a Groq API Key:**
1. Visit [Groq Console](https://console.groq.com/keys)
2. Create an account
3. Generate an API key
4. Add it to your `.env` file

## 📁 Project Structure

```
Backend/
├── app.py              # Streamlit UI interface (alternative frontend)
├── api.py              # FastAPI server (main backend)
├── chatbot.py          # Core LLM logic & RAG chain
├── load_pdf.py         # PDF loading & vector DB setup
├── medical_db/         # ChromaDB vector store (created after load_pdf.py runs)
│   ├── chroma.sqlite3  # Embedded SQLite database
│   └── embeddings/     # Vector embeddings storage
├── Medical_book.pdf    # Source medical document
├── requirements.txt    # Python dependencies
├── .env                # Environment variables (create this)
└── README.md          # This file
```

## 📡 API Endpoints

### POST `/ask`
Ask a medical question and get AI-powered response.

**Request:**
```json
{
  "question": "What are the symptoms of diabetes?"
}
```

**Response:**
```json
{
  "condition": "Diabetes is a metabolic disorder characterized by...",
  "advice": "Please follow medical guidance from your doctor.",
  "whenToSeeDoctor": "If symptoms worsen or persist beyond 3 days."
}
```

**Status Codes:**
- `200 OK`: Successful response
- `400 Bad Request`: Invalid question format
- `500 Internal Server Error`: Backend error

## 🔄 Data Pipeline

### 1. PDF Ingestion (`load_pdf.py`)
```python
# Load PDF document
loader = PyPDFLoader("Medical_book.pdf")
pages = loader.load()

# Split into chunks (500 chars each with 50 char overlap)
splitter = RecursiveCharacterTextSplitter(
    chunk_size=500, 
    chunk_overlap=50
)
chunks = splitter.split_documents(pages)

# Create embeddings and store in ChromaDB
db = Chroma.from_documents(
    chunks, 
    embeddings,
    persist_directory="./medical_db"
)
```

**When to Run:**
- After adding/updating `Medical_book.pdf`
- First time setup

```bash
python load_pdf.py
# Output: ✅ PDF loaded! Total chunks: 41000+
```

### 2. Question Processing (`chatbot.py`)

```
User Question
    ↓
Vector Embedding (HuggingFace)
    ↓
Semantic Search in ChromaDB
    ↓
Retrieve Top-K Relevant Chunks
    ↓
LLM Prompt with Context
    ↓
Groq API Response
    ↓
Structured Answer
```

## ▶️ Running the Application

### Option 1: FastAPI Server (Recommended)
Serve the React frontend with REST API backend.

```bash
uvicorn api:app --reload --port 8000
```

- API running on: `http://localhost:8000`
- CORS enabled for: `http://localhost:5173` (React frontend)
- Auto-reload on file changes

### Option 2: Streamlit UI
Alternative built-in web interface.

```bash
streamlit run app.py
```

- UI running on: `http://localhost:8501`
- Self-contained chat interface
- Good for quick testing

### Running Both Together

**Terminal 1 - Backend API:**
```bash
cd Backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn api:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd Frontend
npm install
npm run dev
```

Then visit: `http://localhost:5173`

## ⚙️ Configuration

### Modify LLM Parameters
Edit `chatbot.py`:

```python
llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama-3.3-70b-versatile",  # Available models
    temperature=0  # 0 = deterministic, 1 = creative
)
```

**Available Groq Models:**
- `llama-3.3-70b-versatile` - Best for medical Q&A
- `mixtral-8x7b-32768` - Alternative option
- `gemma2-9b-it` - Faster, less capable

### Adjust Chunk Parameters
Edit `load_pdf.py`:

```python
splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,      # Smaller = more granular, larger = more context
    chunk_overlap=50     # Overlap for context continuity
)
```

### Change PDF Source
Edit `load_pdf.py`:

```python
loader = PyPDFLoader("Your_Medical_Document.pdf")
```

## 🧠 How It Works

### RAG (Retrieval Augmented Generation)

1. **Retrieval**: Query is converted to embeddings and matched against stored medical knowledge
2. **Augmentation**: Top matching documents are retrieved and provided as context
3. **Generation**: LLM generates response based on retrieved context

### Chain Flow in `chatbot.py`

```python
qa_chain = RetrievalQA.from_chain_type(
    llm=llm,                          # Groq LLM
    retriever=db.as_retriever(),      # ChromaDB retriever
    return_source_documents=True      # Include source chunks
)

result = qa_chain({"query": question})
return result["result"]  # Final answer
```

## 📊 Performance Metrics

- **Response Time**: ~2-5 seconds (Groq API)
- **Database Size**: ~50MB (41,000+ chunks)
- **Embedding Model**: all-MiniLM-L6-v2 (384 dimensions)
- **Max Chunk Size**: 500 characters

## 🔒 Security Notes

- API keys are stored in `.env` (never commit to git)
- CORS is restricted to frontend domain
- No data persistence on server (stateless)
- PDF is processed locally, not sent to external services
- Add to `.gitignore`:
  ```
  .env
  __pycache__/
  *.pyc
  medical_db/
  venv/
  ```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `GROQ_API_KEY not found` | Check `.env` file and restart server |
| `ChromaDB error` | Run `python load_pdf.py` to rebuild database |
| `CORS error from frontend` | Ensure FastAPI is running on port 8000 |
| `Slow responses` | Check Groq API rate limits |
| `PDF loading fails` | Verify `Medical_book.pdf` exists in Backend/ |

## 📚 Dependencies

See `requirements.txt` for complete list:
- `fastapi` - Web framework
- `uvicorn` - ASGI server
- `python-dotenv` - Environment management
- `langchain` - RAG framework
- `langchain-groq` - Groq integration
- `langchain-community` - Community components
- `chromadb` - Vector database
- `pypdf` - PDF processing
- `streamlit` - Alternative UI

## 📄 License

Built by Netsmartz | Medical AI Assistant

## ✅ Checklist for Deployment

- [ ] Groq API key configured
- [ ] `Medical_book.pdf` in Backend directory
- [ ] `python load_pdf.py` executed successfully
- [ ] FastAPI server tested on localhost:8000
- [ ] Frontend configured to use correct API URL
- [ ] `.env` added to `.gitignore`
- [ ] CORS settings verified

## 📞 Support

For issues or questions:
1. Check Groq API status
2. Verify PDF file exists
3. Check API logs for error details
4. Ensure all dependencies installed correctly
