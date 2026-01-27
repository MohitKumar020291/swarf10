# Swarf

A code search and querying system using embeddings (LlamaIndex + HuggingFace) and Elasticsearch. Watch your codebase for changes, embed them, and query semantically.

## Stack

- **Backend**: FastAPI + LlamaIndex + HuggingFace embeddings
- **Frontend**: React + Monaco Editor (Electron app)
- **Search**: Elasticsearch
- **File Watching**: Watchdog
- **Database**: Alembic migrations + SQLAlchemy

## Setup

### Prerequisites
- Python 3.8+
- Node.js
- Docker + Docker Compose
- CUDA (optional, for GPU acceleration)

### Server

```bash
cd server 
pip install -r requirements.txt
python main.py
```

Runs on `http://localhost:8000`

### Client Backend

```bash
cd Client/backend
pip install -r requirements.txt
python main.py
```

### Client Frontend

```bash
cd Client/frontend/rf
npm install
npm start
```

### Docker Setup

```bash
cd ServerDocker
docker-compose up
```

### Elasticsearch (Local)

```bash
cd elastic-start-local
bash start.sh
```

## How It Works

1. **Watcher** monitors your codebase for file changes
2. **Embeddings** are generated for code using HuggingFace model
3. **Vector store** indexes embeddings for fast retrieval
4. **Query API** lets you semantically search code

## Key Endpoints

- `POST /server_api/query` - Search code
- `POST /server_api/upload` - Index new files
- `GET /server_api/health` - Health check

## Configuration

Check `Client/backend/app/` for authentication, database models, and API logic.
