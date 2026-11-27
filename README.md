<div align="center">

# ⚡ **PAYTM ZENITH COPILOT 3.0** ⚡
### *Neural Vision POS • Digital Khata • Bilingual Voice AI & Autonomous Retail OS*

[![Typing SVG](https://readme-typing-svg.herokuapp.com?font=Plus+Jakarta+Sans&weight=800&size=26&pause=1000&color=A855F7&center=true&vCenter=true&width=720&lines=ZENITH+3.0+NEURAL+BACKBONE+ACTIVE;AI+CAMERA+PRODUCT+VISION+POS;SMART+DIGITAL+KHATA+BOOK;BILINGUAL+VOICE+COPILOT+(EN+%2F+HI);REAL-TIME+REVENUE+%26+MARGIN+TELEMETRY)](https://git.io/typing-svg)

<br />

<img src="docs/assets/banner.png" alt="Paytm Zenith Copilot 3.0 Banner" width="100%" style="border-radius: 20px;">

<br /><br />

<p align="center">
  <a href="https://github.com/Yug-dev0/ZenithCopilot">
    <img src="https://img.shields.io/badge/VERSION-ZENITH_3.0-A855F7?style=for-the-badge&logo=git&logoColor=white" alt="Version">
  </a>
  <a href="#-quick-start">
    <img src="https://img.shields.io/badge/BACKEND-FASTAPI-0E0E12?style=for-the-badge&logo=fastapi&logoColor=d0bcff" alt="FastAPI">
  </a>
  <a href="#-quick-start">
    <img src="https://img.shields.io/badge/FRONTEND-REACT_18_+_WEBGL-F43F5E?style=for-the-badge&logo=react&logoColor=white" alt="React">
  </a>
  <a href="#-core-capabilities">
    <img src="https://img.shields.io/badge/AI-OPENAI_VISION_+_SCIKIT--LEARN-7C3AED?style=for-the-badge&logo=openai&logoColor=white" alt="AI Engine">
  </a>
</p>

</div>

---

## 🎯 **Overview**

**Paytm Zenith Copilot 3.0** is an AI-powered retail POS, inventory vision, and digital Khata platform engineered for local merchants, kirana stores, and high-velocity retail counters. Built on an isolated **FastAPI** neural backend and a custom **Zenith 3.0 Obsidian** React interface with interactive WebGL shaders, it unifies camera-based product billing, credit ledger tracking, margin analytics, and bilingual (English & Hindi) voice intelligence in one workspace.

---

## 🖼️ **UI Showcase**

### 🌐 **Landing Page & Interactive ROI Console**
<p align="center">
  <img src="docs/assets/landing_preview.png" alt="Zenith Copilot 3.0 Landing Page" width="100%">
</p>

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <b>🔐 Merchant Access Gateway (Login &amp; Store ID)</b><br /><br />
      <img src="docs/assets/login_preview.png" alt="Zenith Copilot 3.0 Login Portal" width="100%">
    </td>
    <td width="50%" align="center">
      <b>📊 Zenith Core Dashboard &amp; Live POS Billing</b><br /><br />
      <img src="docs/assets/dashboard_preview.png" alt="Zenith Copilot 3.0 Dashboard" width="100%">
    </td>
  </tr>
</table>

---

## 🧠 **Core Capabilities**

<div align="center">
<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/assets/vision_icon.png" width="110px" alt="AI Inventory Vision"><br />
      <h3><b>📷 AI Vision POS</b></h3>
      <p>Live camera product recognition (<code>/vision/recognize</code>), shutter feedback, and instant cart injection with zero manual typing.</p>
    </td>
    <td width="33%" align="center">
      <img src="docs/assets/ai_icon.png" width="110px" alt="Bilingual Voice Copilot"><br />
      <h3><b>🎙️ Bilingual Voice AI</b></h3>
      <p>Floating AI Copilot supporting English (<code>en-US</code>) and Hindi (<code>hi-IN</code>) speech recognition, voice synthesis, and store-aware Q&amp;A.</p>
    </td>
    <td width="33%" align="center">
      <img src="docs/assets/data_icon.png" width="110px" alt="Telemetry & Khata"><br />
      <h3><b>📓 Digital Khata &amp; Analytics</b></h3>
      <p>Automated credit ledger tracking, 1-click debt settlement, Cash Drawer tracking, P&amp;L reports, and profit margin insights.</p>
    </td>
  </tr>
</table>
</div>

### ✨ **Feature Highlights**
- **Quick Bill & GST Tax Invoicing:** Multi-item cart, Cash vs. Udhaar (Credit) toggle, automatic stock deduction, and printable invoice receipts.
- **Inventory & Low-Stock Alerts:** Real-time stock levels, cost vs. selling price margin calculation, product image lookup, and automated low-stock warnings.
- **AI Insights & Forecasting:** Store-specific sales tips (`/sales-tip`), restock/clearance optimization plans (`/inventory-optimization`), and revenue forecasts (`/predict`).
- **Multi-Theme Workspace:** Synced user themes (`Zenith Obsidian`, `Obsidian Pro`, `Midnight Glow`, `Titanium Elite`, `Golden Cream`, `Pure White`) persisted in backend settings.
- **JWT-Secured Multi-Merchant Isolation:** Per-merchant isolated storage with bcrypt password hashing and Bearer JWT authentication.

---

## 🪐 **3D System Architecture**

<table>
  <tr>
    <td width="50%" align="center">
      <b>Exploded Neural Stack Topology</b><br /><br />
      <img src="docs/assets/3d_arch.png" alt="3D System Architecture" width="100%">
    </td>
    <td width="50%" align="center">
      <b>Autonomous Commerce Core</b><br /><br />
      <img src="docs/assets/3d_core.png" alt="Zenith Autonomous Core" width="100%">
    </td>
  </tr>
</table>

```mermaid
graph LR
    UI["React 18 + WebGL Obsidian UI"] -->|JWT + REST| API["FastAPI Neural Gateway"]
    API --> AUTH["Auth & Merchant Isolation"]
    API --> POS["Quick Bill, Inventory & Khata"]
    API --> AI["OpenAI Vision, Voice & ML Forecast"]
    POS --> DATA["Isolated Store Data & Reports"]
    AI --> DATA
```

---

## 🛠️ **Tech Stack**

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, React Router v7, Tailwind CSS, Recharts, Framer Motion, Lucide Icons, WebGL Shaders, Web Speech API |
| **Backend** | FastAPI, Uvicorn, Pydantic, Python-JOSE (JWT), Passlib + Bcrypt |
| **AI & Data** | OpenAI API (Chat & Vision), OpenCV, Pandas, NumPy, Scikit-Learn |

---

## 🚀 **Quick Start**

### **1. Clone the Repository**
```bash
git clone https://github.com/Yug-dev0/ZenithCopilot.git
cd ZenithCopilot
```

### **2. Start the FastAPI Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Optional: configure OpenAI & JWT secret
# export OPENAI_API_KEY="your-openai-api-key"

uvicorn app.main:app --host 127.0.0.1 --port 8002 --reload
```
> Interactive API docs are available at `http://127.0.0.1:8002/docs`.

### **3. Start the React Frontend**
```bash
cd frontend
npm install --force
npm start
```
> Open `http://localhost:3000` (or `REACT_APP_API_URL=http://127.0.0.1:8002` if running backend on a custom port).

---

## 📂 **Project Structure**

```text
ZenithCopilot/
├── backend/
│   ├── app/
│   │   ├── api/            # Auth, Chat, Vision, Transactions, Lending, Reports, Settings
│   │   ├── models/         # Pydantic user & token schemas
│   │   ├── services/       # OpenAI chat, vision recognition, chat history
│   │   ├── utils/          # JWT/bcrypt auth, data loaders, logging
│   │   └── main.py         # FastAPI application entrypoint
│   ├── data/               # Store CSV/JSON ledgers & settings
│   ├── requirements.txt
│   └── run_server.sh
├── frontend/
│   ├── public/             # HTML shell, fonts & Tailwind config
│   └── src/
│       ├── components/     # Sidebar, RevenueCard, RevenueChart, SaleEntryForm, Khata, Scanner, ChatBox
│       ├── context/        # AuthContext & ThemeContext
│       ├── pages/          # LandingPage, Login/Signup Portal, Dashboard
│       ├── services/       # Axios API client
│       └── styles/         # Zenith 3.0 Obsidian & theme stylesheets
└── docs/assets/            # Banner, UI screenshots & 3D architecture visuals
```

---

<div align="center">

**Architected & Built by [Yug Patel](https://github.com/Yug-dev0)**  
📧 `yug.dev04@gmail.com` · 📞 `+91 93277 81825`

</div>
