import os, json
from dotenv import load_dotenv
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_groq import ChatGroq
from langchain.chains import RetrievalQA
from langchain.prompts import PromptTemplate

load_dotenv()

embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
db = Chroma(persist_directory="./medical_db", embedding_function=embeddings)

llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama-3.3-70b-versatile",
    temperature=0.3
)

# Store user name in module-level variable for Streamlit session
_user_name = ""

GREETING_KEYWORDS = [
    "hi", "hello", "hey", "good morning", "good evening", "good afternoon",
    "good night", "howdy", "hii", "helo", "helloo", "greetings", "sup", "start"
]

MEDICAL_PROMPT_TEMPLATE = """You are MediBot, a warm and friendly Medical AI Assistant.
If you know the user's name, address them naturally by name in your response.
User's name (if known): {user_name}

Answer ONLY medical, health, anatomy, symptom, drug, or treatment questions.

If the question is NOT medical, respond with this exact JSON:
{{"condition": "Sorry{{name_part}}, I'm MediBot and I can only help with medical questions! 🏥", "advice": "", "whenToSeeDoctor": ""}}

Otherwise respond ONLY with a valid JSON object:
{{
  "condition": "Your main answer, use user's name naturally if known",
  "advice": "Specific actionable advice for this question",
  "whenToSeeDoctor": "Specific signs that should prompt visiting a doctor"
}}

Do NOT include anything outside the JSON. No preamble, no markdown fences.
Always add AI disclaimer inside the condition field.

Context:
{context}

Question: {question}

JSON Answer:"""

medical_prompt = PromptTemplate(
    template=MEDICAL_PROMPT_TEMPLATE,
    input_variables=["context", "question", "user_name"]
)

qa_chain = RetrievalQA.from_chain_type(
    llm=llm,
    retriever=db.as_retriever(search_kwargs={"k": 3}),
    return_source_documents=False,
    chain_type_kwargs={"prompt": medical_prompt}
)


def is_greeting(text: str) -> bool:
    cleaned = text.strip().lower()
    return any(
        cleaned == kw or cleaned.startswith(kw + " ") or cleaned.startswith(kw + "!")
        for kw in GREETING_KEYWORDS
    )


def is_medical_question(question: str) -> bool:
    classification_prompt = f"""You are a classifier. Answer with only YES or NO.
Is the following question related to medicine, health, medical conditions, symptoms, anatomy, drugs, or treatments?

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
        return {"condition": raw.strip(), "advice": "", "whenToSeeDoctor": ""}


def ask_question(question: str, chat_history: list = None) -> str:
    global _user_name
    user_input = question.strip()
    history_str = " ".join([m.get("content", "") for m in (chat_history or [])])

    # ── Greeting
    if is_greeting(user_input) and not chat_history:
        greeting_prompt = f"""You are MediBot. The user said: '{user_input}'.
Respond with a warm greeting, introduce yourself as MediBot, and ask for their name.
Reply ONLY with JSON: {{"condition": "your greeting here", "advice": "", "whenToSeeDoctor": ""}}"""
        response = llm.invoke(greeting_prompt)
        parsed = parse_ai_response(response.content)
        return parsed.get("condition", "")

    # ── Name detection: short message after bot asked for name
    if (
        len(user_input.split()) <= 4
        and "may i know your name" in history_str.lower()
        and not _user_name
    ):
        _user_name = user_input.strip().split()[0].capitalize()
        name_prompt = f"""You are MediBot. The user just told you their name is '{_user_name}'.
Acknowledge their name warmly and ask how you can help them medically today.
Reply ONLY with JSON: {{"condition": "your acknowledgement here", "advice": "", "whenToSeeDoctor": ""}}"""
        response = llm.invoke(name_prompt)
        parsed = parse_ai_response(response.content)
        return parsed.get("condition", f"Nice to meet you, {_user_name}! How can I help you today? 😊")

    # ── Non-medical
    if not is_medical_question(user_input):
        name_part = f" {_user_name}" if _user_name else ""
        return f"Sorry{name_part}, I'm MediBot and I can only help with medical and health-related questions! 🏥\n\nPlease ask me about symptoms, diseases, medications, or anything health-related."

    # ── Medical question
    result = qa_chain({"query": user_input, "user_name": _user_name or "the patient"})
    parsed = parse_ai_response(result["result"])

    parts = []
    if parsed.get("condition"):
        parts.append(parsed["condition"])
    if parsed.get("advice"):
        parts.append(f"\n💊 **Advice:** {parsed['advice']}")
    if parsed.get("whenToSeeDoctor"):
        parts.append(f"\n🏥 **When to See a Doctor:** {parsed['whenToSeeDoctor']}")
    return "\n".join(parts)