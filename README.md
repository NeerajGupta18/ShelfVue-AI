# ShelfVue AI

**A full-stack, agentic AI copilot for retail businesses.** Ask your inventory
questions in plain English, get auto-generated ESG/sustainability scores per
product, and view products in interactive 3D — all from one chat-first
dashboard.

> Built as a "Full Stack Development with AI" portfolio project: React +
> Node.js/Express + MongoDB for the application layer, with a Python /
> LangGraph agent providing the AI capabilities.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-agentic_AI-1C3C3C)

<!--
TODO before sharing this repo further:
1. Record a short screen capture (15-30s) of: logging in -> viewing the
   product grid -> opening a 3D model -> asking the agent a question.
2. Save it as docs/demo.gif and it will render right here.
   ![ShelfVue AI demo](docs/demo.gif)
-->

## Why this project

Most student AI projects are a single Python script with a notebook. This one
is deliberately a real full-stack slice: a JS backend that a production team
would actually deploy, talking to a separate AI microservice the way a
polyglot engineering team typically splits responsibilities.

## Known issues

The `/ask` chat endpoint is currently being debugged — it intermittently
returns a 500 error, most likely from a version mismatch between `langgraph`
and `langchain-groq` after unpinning dependencies to work around a Python
3.14 build incompatibility. The rest of the stack (auth, product CRUD, ESG
scoring pipeline, 3D viewer, Node ↔ Python service split) is functional and
tested end-to-end. Tracking the fix in [Issues](../../issues).

## Architecture

```
React (chat + 3D dashboard)
        |
        v
Node.js / Express API  <---->  MongoDB
   (JWT auth, REST)              (catalog, users, ESG scores)
        |
        v
FastAPI + LangGraph agent
   (inventory Q&A, ESG scoring, cross-module reports)
```

- **Frontend (`frontend-react/`)** — React + Vite. Login/register, a product
  grid with stock and ESG badges, an interactive 3D viewer per product
  (Google `<model-viewer>`), and a chat panel for natural-language queries.
- **Backend gateway (`backend-node/`)** — Express REST API. Owns
  authentication (JWT, bcrypt password hashing, role-based access for
  owner/staff), product CRUD, and proxies AI requests to the Python service
  so the frontend only ever talks to one backend.
- **AI service (`ai-service-python/`)** — FastAPI service running a LangGraph
  ReAct agent (same tool-based pattern as my [MapMind](https://github.com/NeerajGupta18/MapMind)
  project, applied to retail data instead of map data). Tools:
  `query_inventory`, `low_stock_report`, `esg_score_lookup`,
  `high_carbon_products`, `store_summary_report`. Also exposes a direct
  `/esg-score` endpoint using a transparent, rule-based scoring function.

## Features

- Natural-language inventory chat ("which products are low on stock and have
  a high carbon footprint?")
- Explainable ESG / sustainability scoring per product (0–100, with reasons)
- Interactive 3D product viewer
- JWT authentication with owner/staff roles
- Clean Node ↔ Python microservice split over REST

## Tech stack

`React` `Node.js` `Express` `MongoDB` `Mongoose` `JWT` `Python` `FastAPI`
`LangGraph` `LangChain` `Groq (Llama 3.3 70B)`

## Running it locally

You'll need Node.js 18+, Python 3.10+, and a MongoDB instance (local or a
free MongoDB Atlas cluster).

### 1. AI service (Python)

```bash
cd ai-service-python
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # add your GROQ_API_KEY (free, no card - console.groq.com)
uvicorn main:app --reload --port 8000
```

The agent runs on Groq's free tier (Llama 3.3 70B, tool-calling capable) —
no paid API key required.

### 2. Backend gateway (Node)

```bash
cd backend-node
npm install
cp .env.example .env   # set MONGO_URI, JWT_SECRET, AI_SERVICE_URL
npm run seed            # loads a demo owner account + 12 sample products
npm run dev              # http://localhost:5000
```

Demo login after seeding: `owner@shelfvue.test` / `password123`

### 3. Frontend (React)

```bash
cd frontend-react
npm install
npm run dev               # http://localhost:5173
```

Log in, then click **Refresh ESG scores** once so every seeded product gets
an initial score, and try asking the chat panel something like *"which
products are low on stock?"*

## Project structure

```
shelfvue-ai/
├── backend-node/        Express API gateway (auth, products, agent proxy)
├── ai-service-python/    FastAPI + LangGraph agent (ESG scoring, Q&A)
├── frontend-react/       React dashboard (chat, product grid, 3D viewer)
└── docs/                 Architecture notes and demo assets
```

## Roadmap / what I'd add next

- Fix the `/ask` agent 500 error (pin `langgraph`/`langchain-groq` to a
  known-compatible version pair)
- Swap the rule-based ESG scorer for a trained model on a larger labeled
  dataset (same pattern as my [MapQualityIQ](https://github.com/NeerajGupta18/MapQualityIQ) project)
- Vector search (RAG) over product descriptions for fuzzier queries
- Deploy: Node + React on Render/Vercel, MongoDB Atlas free tier

## Author

Neeraj Gupta — [GitHub](https://github.com/NeerajGupta18) — [LinkedIn](https://www.linkedin.com/in/neerajgupta18/)
