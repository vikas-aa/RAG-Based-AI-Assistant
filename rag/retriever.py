from app.services.retriever import RetrieverService


def retrieve_docs(query):
    return [result.document for result in RetrieverService().retrieve(query)]

