# I am keeping this in a separate file so that in future I can do try different models and other best techniques

from llama_index.embeddings.huggingface import HuggingFaceEmbedding 


# 384
hf_embedding = HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5", device='cuda') #

# 1024
bge_m3_embedding = HuggingFaceEmbedding(model_name="BAAI/bge-m3", device="cuda")