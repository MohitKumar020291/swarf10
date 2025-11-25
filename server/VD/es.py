# File for Elastic Search Embedding
# Notion Blog: https://www.notion.so/ElasticSearch-2617fdf211918089a96ff42983701093

from llama_index.vector_stores.elasticsearch import ElasticsearchStore

from utils.helper import get_creds_es


ES_ENDPOINT = get_creds_es()

es = ElasticsearchStore(
    index_name="search-2lrr",
    es_url=f"{ES_ENDPOINT}"
)