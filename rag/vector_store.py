from app.services.vector_store import add_documents_to_vector_store


def store_in_chroma(chunks):
    add_documents_to_vector_store(chunks)
    return True

