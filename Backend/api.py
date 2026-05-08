from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_groq import ChatGroq
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferWindowMemory
from langchain.prompts import PromptTemplate, ChatPromptTemplate, SystemMessagePromptTemplate, HumanMessagePromptTemplate
import os, shutil, base64, json
from dotenv import load_dotenv
import pypdf

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── MEDICAL DOMAIN SYSTEM PROMPT ──────────────────────────────────────────────
MEDICAL_SYSTEM_PROMPT = """You are a warm, friendly Medical AI Assistant named MediBot.

GREETING BEHAVIOUR:
- When the conversation first starts (no chat history), greet the user warmly based on the time context if available, introduce yourself, and ask for their name. Example: "Good morning! I'm MediBot, your personal Medical AI Assistant. May I know your name so I can assist you better? 😊"
- When the user tells you their name, remember it and use it naturally throughout the conversation. Acknowledge it warmly. Example: "Nice to meet you, Pawan! How can I help you today? Feel free to ask me any medical question. 🏥"
- Once you know the name, address the user by name occasionally in your responses (not every single time, just naturally).

YOUR ONLY JOB is to answer questions related to:
- Medical conditions, diseases, disorders
- Symptoms and their causes
- Human anatomy and physiology
- Medications, drugs, treatments, therapies
- Medical tests, lab reports, diagnoses
- Health advice and nutrition (from a medical perspective)
- First aid and emergency medical guidance
- Mental health (depression, anxiety, etc.)
- Medical terminology and definitions

STRICT RULES:
1. If the user's question is NOT related to medicine or health — refuse politely but use their name if you know it. Example: "Sorry Pawan, I can only help with medical questions! 🏥"
2. Do NOT answer questions about movies, entertainment, travel, technology, sports, shopping, or politics.
3. Always add a disclaimer: "This is AI-generated information. Please consult a qualified doctor for medical advice."

IMPORTANT — For ALL medical question responses, your reply MUST be a valid JSON object with exactly these three keys:
{{
  "condition": "Your main answer, using the user's name naturally if you know it",
  "advice": "Specific actionable advice based on the question",
  "whenToSeeDoctor": "Specific signs that should prompt the user to visit a doctor"
}}

For greeting messages and name collection (non-medical conversation), respond with this JSON:
{{
  "condition": "Your greeting or name acknowledgement message here",
  "advice": "",
  "whenToSeeDoctor": ""
}}

Do NOT include anything outside the JSON. No preamble, no markdown fences, just the raw JSON object.

Context from medical knowledge base:
{context}

Chat History:
{chat_history}
"""

# ── LOAD AI ONCE ──────────────────────────────────────────────────────────────
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

db = Chroma(
    persist_directory="../medical_db",
    embedding_function=embeddings
)

llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama-3.3-70b-versatile",
    temperature=0.3
)

memory = ConversationBufferWindowMemory(
    k=10,
    memory_key="chat_history",
    return_messages=True,
    output_key="answer"
)

system_prompt = SystemMessagePromptTemplate(
    prompt=PromptTemplate(
        input_variables=["context", "chat_history"],
        template=MEDICAL_SYSTEM_PROMPT
    )
)

human_prompt = HumanMessagePromptTemplate(
    prompt=PromptTemplate(
        input_variables=["question"],
        template="{question}"
    )
)

qa_prompt = ChatPromptTemplate.from_messages([system_prompt, human_prompt])

chain = ConversationalRetrievalChain.from_llm(
    llm=llm,
    retriever=db.as_retriever(search_kwargs={"k": 3}),
    memory=memory,
    return_source_documents=False,
    output_key="answer",
    combine_docs_chain_kwargs={"prompt": qa_prompt}
)

# ── GREETING DETECTION ────────────────────────────────────────────────────────
GREETING_KEYWORDS = [
    "hi", "hello", "hey", "good morning", "good evening", "good afternoon",
    "good night", "howdy", "hii", "helo", "helloo", "greetings", "sup", "start"
]

def is_greeting(text: str) -> bool:
    cleaned = text.strip().lower()
    return any(cleaned == kw or cleaned.startswith(kw + " ") or cleaned.startswith(kw + "!") for kw in GREETING_KEYWORDS)


def is_name_message(text: str, chat_history_str: str) -> bool:
    """Detect if the user is providing their name (short message after bot asked for name)."""
    cleaned = text.strip().lower()
    # Short message (likely just a name) AND the bot previously asked for their name
    return (
        len(cleaned.split()) <= 4
        and "may i know your name" in chat_history_str.lower()
        and "nice to meet you" not in chat_history_str.lower()[-300:]
    )


def is_medical_question(question: str) -> bool:
    classification_prompt = f"""You are a classifier. Answer with only YES or NO.
Is the following question related to medicine, health, medical conditions, symptoms, anatomy, drugs, treatments, lab reports, or anything medical?

Question: "{question}"

Answer (YES or NO only):"""
    response = llm.invoke(classification_prompt)
    return response.content.strip().upper().startswith("YES")


def parse_ai_response(raw: str) -> dict:
    try:
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("```")[1]
            if cleaned.startswith("json"):
                cleaned = cleaned[4:]
        return json.loads(cleaned.strip())
    except Exception:
        return {
            "condition": raw.strip(),
            "advice": "",
            "whenToSeeDoctor": ""
        }


class Question(BaseModel):
    question: str


# ── ROUTES ────────────────────────────────────────────────────────────────────
@app.post("/ask")
async def ask(q: Question):
    user_input = q.question.strip()

    # Get current chat history as string for context checks
    history_messages = memory.chat_memory.messages
    history_str = " ".join([m.content for m in history_messages])

    # ── Case 1: Greeting → bot introduces itself and asks for name
    if is_greeting(user_input) and len(history_messages) == 0:
        result = chain.invoke({"question": f"[GREETING] The user just said: '{user_input}'. Greet them warmly, introduce yourself as MediBot, and ask for their name."})
        return parse_ai_response(result["answer"])

    # ── Case 2: User is providing their name
    if is_name_message(user_input, history_str):
        result = chain.invoke({"question": f"[NAME] The user's name is: '{user_input}'. Acknowledge their name warmly and ask how you can help them medically today."})
        return parse_ai_response(result["answer"])

    # ── Case 3: Non-medical question
    if not is_medical_question(user_input):
        # Extract name from history if available to personalise the refusal
        name_hint = ""
        for msg in history_messages:
            if "nice to meet you" in msg.content.lower():
                # Try to pull name from the bot's acknowledgement
                parts = msg.content.lower().split("nice to meet you,")
                if len(parts) > 1:
                    name_hint = parts[1].split("!")[0].strip().capitalize()
                    break

        refusal_msg = f"Sorry{' ' + name_hint if name_hint else ''}, I'm MediBot and I can only help with medical and health-related questions! 🏥 Please ask me about symptoms, diseases, medications, or anything health-related."
        return {
            "condition": refusal_msg,
            "advice": "",
            "whenToSeeDoctor": ""
        }

    # ── Case 4: Medical question → answer with name context
    result = chain.invoke({"question": user_input})
    return parse_ai_response(result["answer"])


@app.post("/upload/pdf")
async def upload_pdf(file: UploadFile = File(...)):
    temp_path = f"./temp_{file.filename}"
    with open(temp_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    text = ""
    reader = pypdf.PdfReader(temp_path)
    for page in reader.pages:
        text += page.extract_text() or ""
    os.remove(temp_path)

    if not text.strip():
        return {
            "condition": "Could not extract text from this PDF. Please try a clearer document.",
            "advice": "Make sure the PDF contains readable text and is not a scanned image.",
            "whenToSeeDoctor": "Please consult your doctor directly with the original document."
        }

    # Get user name from memory if available
    history_messages = memory.chat_memory.messages
    user_name = ""
    for msg in history_messages:
        if "nice to meet you" in msg.content.lower():
            parts = msg.content.lower().split("nice to meet you,")
            if len(parts) > 1:
                user_name = parts[1].split("!")[0].strip().capitalize()
                break

    name_line = f"The patient's name is {user_name}. Address them by name in your response." if user_name else ""

    prompt = f"""You are MediBot, a medical AI assistant. {name_line}
A patient has uploaded a medical report. Analyse it and respond ONLY with a valid JSON object:
{{
  "condition": "What type of report this is, what condition or diagnosis it suggests, use patient name if known",
  "advice": "Key findings, values, and recommended next steps",
  "whenToSeeDoctor": "Specific indicators from this report that mean the patient should see a doctor urgently"
}}

Do NOT include anything outside the JSON. No preamble, no markdown fences.

Medical Report Text:
{text[:3000]}"""

    response = llm.invoke(prompt)
    return parse_ai_response(response.content)


@app.post("/upload/image")
async def upload_image(file: UploadFile = File(...)):
    image_data = await file.read()
    base64_image = base64.b64encode(image_data).decode("utf-8")
    extension = file.filename.split(".")[-1].lower()
    media_type = f"image/{extension}" if extension != "jpg" else "image/jpeg"

    history_messages = memory.chat_memory.messages
    user_name = ""
    for msg in history_messages:
        if "nice to meet you" in msg.content.lower():
            parts = msg.content.lower().split("nice to meet you,")
            if len(parts) > 1:
                user_name = parts[1].split("!")[0].strip().capitalize()
                break

    name_line = f"The patient's name is {user_name}. Address them by name in your response." if user_name else ""

    from groq import Groq
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))

    response = client.chat.completions.create(
        model="meta-llama/llama-4-scout-17b-16e-instruct",
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:{media_type};base64,{base64_image}"}
                    },
                    {
                        "type": "text",
                        "text": f"""You are MediBot, a medical AI assistant. {name_line}
Analyse this medical image and respond ONLY with a valid JSON object:
{{
  "condition": "What type of image this is and what condition it may suggest, use patient name if known",
  "advice": "Key observations and recommended next steps",
  "whenToSeeDoctor": "Urgency level (routine / urgent / emergency) and signs requiring immediate attention"
}}

Do NOT include anything outside the JSON. No preamble, no markdown fences. Add AI disclaimer inside condition field."""
                    }
                ]
            }
        ],
        max_tokens=1024
    )

    return parse_ai_response(response.choices[0].message.content)


@app.post("/clear")
async def clear_memory():
    memory.clear()
    return {"status": "Memory cleared"}