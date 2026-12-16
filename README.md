<h1 align="center">🛒 ShelfVue AI — Agentic Retail Copilot</h1>
<p align="center"><em>Ask your inventory questions in plain English, get an explainable ESG score for every product, and view products in 3D, all from one chat-first dashboard.</em></p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-EC1C24?style=for-the-badge&logo=jsonwebtokens&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-AI%20service-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/LangGraph-ReAct%20agent-1C3C3C?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Groq-Llama%203.3%2070B-F55036?style=for-the-badge" />
  <img src="https://img.shields.io/badge/STATUS-chat%20fix%20pending-F59E0B?style=for-the-badge" />
</p>

---

## 📌 Overview

**ShelfVue AI** is a full-stack, agentic AI copilot for retail businesses, built as a *Full Stack Development with AI*
portfolio project. It is deliberately a real full-stack slice rather than a single notebook: a **React** dashboard
talks to one **Node.js / Express** gateway that owns auth and the product catalogue in **MongoDB**, and the gateway
calls a separate **Python FastAPI + LangGraph** microservice for the AI work, the way a polyglot team would split
responsibilities.

Owners and staff sign in, see the product grid with stock and ESG badges, open any product in an interactive 3D
viewer, and ask the chat panel questions like *"which products are low on stock and have a high carbon footprint?"*

---

## ✅ What's built

| Layer | Folder | What it does |
|-------|--------|--------------|
| 🖥️ **Frontend** | `frontend-react/` | React + Vite: login / register, product grid with stock and ESG badges, 3D viewer per product (Google `<model-viewer>`), chat panel |
| 🔐 **Backend gateway** | `backend-node/` | Express REST API: JWT auth with bcrypt hashing, **owner / staff** roles, product CRUD (owner only), low-stock alerts, and a proxy to the AI service so the frontend only talks to one backend |
| 🤖 **AI service** | `ai-service-python/` | FastAPI running a LangGraph **ReAct agent** on Groq *(Llama 3.3 70B)* with five tools, plus a direct `/esg-score` endpoint |
| 🌱 **ESG scoring** | `ai-service-python/scoring.py` | Transparent, rule-based 0–100 score with reasons, from materials, packaging, carbon estimate, sourcing and recyclability |

**Agent tools:** `query_inventory` · `low_stock_report` · `esg_score_lookup` · `high_carbon_products` · `store_summary_report`

---

## 🏗️ Architecture

```
React (chat + 3D dashboard)
        |
        v
Node.js / Express API  <---->  MongoDB
   (JWT auth, REST)              (catalogue, users, ESG scores)
        |
        v
FastAPI + LangGraph agent
   (inventory Q&A, ESG scoring, store reports)
```

### 🔌 API (Node gateway)

| Method | Route | Access |
|--------|-------|--------|
| `POST` | `/api/auth/register`, `/api/auth/login` | Public |
| `GET` | `/api/products`, `/api/products/:id` | Signed in |
| `POST` / `PUT` / `DELETE` | `/api/products`, `/api/products/:id` | Owner |
| `GET` | `/api/products/alerts/low-stock` | Signed in |
| `POST` | `/api/agent/ask` | Signed in |
| `POST` | `/api/agent/esg-score/:productId`, `/api/agent/esg-score/refresh-all` | Signed in |

---

## 1. Quick start

Requirements: **Node.js 18+**, **Python 3.10+** and a **MongoDB** instance (local or a free MongoDB Atlas cluster).

### AI service (Python)

```bash
cd ai-service-python
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # add your GROQ_API_KEY (free tier at console.groq.com)
uvicorn main:app --reload --port 8000
```

### Backend gateway (Node)

```bash
cd backend-node
npm install
cp .env.example .env        # set MONGO_URI, JWT_SECRET, AI_SERVICE_URL
npm run seed                # demo owner account + 12 sample products
npm run dev                 # http://localhost:5000
```

Demo login after seeding: `owner@shelfvue.test` / `password123`

### Frontend (React)

```bash
cd frontend-react
npm install
npm run dev                 # http://localhost:5173
```

Sign in, click **Refresh ESG scores** once so every seeded product gets a score, then ask the chat panel something
like *"which products are low on stock?"*

---

## 📁 Project structure

```
shelfvue-ai/
├── frontend-react/       React dashboard (chat, product grid, 3D viewer)
├── backend-node/         Express gateway (auth, products, agent proxy)
│   ├── routes/           authRoutes · productRoutes · agentRoutes
│   ├── models/           User · Product
│   ├── middleware/       auth (JWT + roles)
│   └── seed/             demo data
└── ai-service-python/    FastAPI + LangGraph agent
    ├── main.py           /health · /ask · /esg-score
    ├── agent.py          ReAct agent and its five tools
    └── scoring.py        rule-based ESG score
```

---

## 📍 Project status

- ✅ Auth with owner / staff roles, product CRUD, low-stock alerts
- ✅ ESG scoring pipeline and 3D product viewer
- ✅ Node ↔ Python service split
- 🚧 **Known issue:** the `/ask` chat endpoint can return a 500 error, most likely from a version mismatch between
  `langgraph` and `langchain-groq` after unpinning dependencies to work around a Python 3.14 build problem

**Next:** pin `langgraph` / `langchain-groq` to a compatible pair · swap the rule-based ESG scorer for a trained
model · vector search over product descriptions · deploy (Node + React on Render or Vercel, MongoDB Atlas)

---

<p align="center">Built with ☕ and 🧠 by <a href="https://github.com/NeerajGupta18">Neeraj Sudesh Gupta</a></p>
