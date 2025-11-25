import tempfile
import os
from llama_index.core import Document
from langchain_community.document_loaders.generic import GenericLoader
from langchain_community.document_loaders.parsers import LanguageParser
from langchain_text_splitters import Language
import re



def docs_from_lang(filepath):
    extension = os.path.splitext(filepath)[1]
    loader = GenericLoader.from_filesystem(
        filepath,
        glob="*",
        suffixes=[extension], #would be better if this is found from the file itself
        parser=LanguageParser(),
    )
    docs = loader.load()

    return docs

def docs_from_code(file_path: str, file_content: list):
    """
        file_content: list = [code, extension]
    """
    languages = {
        'py': Language.PYTHON,
    }
    with tempfile.NamedTemporaryFile(mode='w+', delete=True) as named_temp_file:
        # Get the file path
        temp_file_path = named_temp_file.name

        code = file_content[0]

        with open(temp_file_path, 'w') as f:
            f.write(code)

        extension = file_content[1]
        loader = GenericLoader.from_filesystem(
            temp_file_path,
            glob="*",
            suffixes=[f".{extension}"], #would be better if this is found from the file itself
            parser=LanguageParser(languages.get(extension, None)),
        )
        docs = loader.load()
        for doc in docs:
            doc.metadata['source'] = file_path

        return docs

def text2LlamaDoc(text, metadata=None):
    if metadata is None:
        metadata = {}
    doc = Document(
            text=text, 
            metadata=metadata)

    return doc

def sanitize_collection_name(name: str) -> str:
    # Replace any non-alphanumeric character with underscore
    return re.sub(r'[^a-zA-Z0-9_]', '_', name)