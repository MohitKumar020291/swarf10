import yaml
import os

from llama_index.core import Document
from langchain_community.document_loaders.generic import GenericLoader
from langchain_community.document_loaders.parsers import LanguageParser




def get_creds_es(filename="ElasticSearch/creds.yaml"):
    # The filename will be changed to user id
    try:
        with open(filename, 'r') as es_creds:
            creds = yaml.safe_load(es_creds)
            username = creds.get("Username")
            password = creds.get("Password")
            ES_ENDPOINT=f"http://{username}:{password}@localhost:9200"
            return ES_ENDPOINT
    except Exception as e:
        # Should be handled - such as the user do not exists
        print(e)


def read_file(filepath):
    try:
        with open(filepath, 'r') as file:
            data = file.read()
        return data
    except Exception as e:
        print(e)
        return None
    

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


def text2doc(text, metadata=None):
    if metadata is None:
        metadata = {}
    doc = Document(
            text=text, 
            metadata=metadata)

    return doc