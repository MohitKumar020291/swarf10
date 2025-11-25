from watchdog.events import FileSystemEventHandler

import os
import pickle
import subprocess
from llama_index.embeddings.huggingface import HuggingFaceEmbedding

from utils.helper import read_file, text2doc, docs_from_lang



class Watcher(FileSystemEventHandler):
	def __init__(self):
		self.file_codes = dict()
		print("Loading the model")
		output = subprocess.check_output(["nvidia-smi"]).decode("utf-8")
		if "CUDA Version" in output:
			model_kwargs = {'device': 'cuda'}
		else:
			model_kwargs = {}

		self.embed_model = \
			HuggingFaceEmbedding(
					model_name="BAAI/bge-small-en-v1.5",
					model_kwargs=model_kwargs
				)
		with open("embed_model.pkl", "wb") as f:
			pickle.dump(self.embed_model, f)
		print("Model loaded")

	def on_created(self, event):
		if self.checks(event=event):
			print("File name,", event.src_path)

	def on_modified(self, event):
		"""
		This function:
		- Checks if the file is not a directory or the watcher file itself
		- Checks if the file content has changed
		- If changed, updates the stored content in self.file_codes
		- Reads the new content of the file
		- Gets their documents
		- Gets their embeddings
		- Updates the vector store with new embeddings
		"""
		if self.checks(event=event):
			self.file_codes[event.src_path] = read_file(event.src_path)
			code = self.file_codes.get(event.src_path, None)

			# creating docs
			docs =  docs_from_lang(filepath=event.src_path) #these are from langchain
			docs_llama_index = [text2doc(text=doc.page_content, metadata=doc.metadata) for doc in docs]

			# creating embeddings
			embedding = [self.embed_model.get_text_embedding(doc.text) for doc in docs_llama_index]
			

	def checks(self, event):
		if event.src_path in ['.', './Watcher/watcher.py'] or os.path.isdir(event.src_path):
			return False

		# This dual thing could be stopped with something else
		current_code = read_file(event.src_path)
		if current_code == self.file_codes.get(event.src_path, None):
			return False

		return True
