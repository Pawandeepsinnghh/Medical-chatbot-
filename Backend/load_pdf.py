from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings

# ✅ Put your PDF file name here
loader = PyPDFLoader("Medical_book.pdf")
pages = loader.load()

# Cut into small pieces
splitter = RecursiveCharacterTextSplitter(
    chunk_size=500, chunk_overlap=50
)
chunks = splitter.split_documents(pages)

# Save into memory (free embeddings - no API key needed)
embeddings = HuggingFaceEmbeddings(
    model_name="all-MiniLM-L6-v2"
)
db = Chroma.from_documents(
    chunks, embeddings,
    persist_directory="./medical_db"
)
db.persist()
print("✅ PDF loaded! Total chunks:", len(chunks))