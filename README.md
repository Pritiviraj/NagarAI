# NagarAI 🏙️
### *Your complaint, automatically escalated. No more ignored issues.*

> **Vibe2Ship Hackathon — Coding Ninjas x Google for Developers**  
> Problem Statement: Community Hero - Hyperlocal Problem Solver

---

## 🌐 Live Demo
**[https://nagarai-171503033303.asia-southeast1.run.app](https://nagarai-171503033303.asia-southeast1.run.app)**

---

## 🚨 The Problem

Every day, citizens across India face broken roads, water leakages, damaged streetlights, and crumbling infrastructure. They report issues — and nothing happens. Complaints get lost in bureaucratic pipelines, ignored by departments, and forgotten by systems that were never designed to follow through.

**NagarAI changes that.**

---

## 💡 What is NagarAI?

NagarAI is an AI-powered civic issue reporting platform built for Indian communities. It doesn't just let you report a problem — it **fights for you**. The moment you submit a high-severity issue, NagarAI's AI engine automatically drafts and dispatches a formal escalation notice to the responsible government department, making your complaint impossible to ignore.

---

## ✨ Key Features

### 📸 Gemini Vision-Powered Issue Detection
Upload a photo of any civic issue — pothole, broken streetlight, water leakage — and Gemini Vision automatically:
- Detects the issue type and category
- Assigns a severity level (High / Medium / Low)
- Identifies the responsible government department
- Estimates the repair timeline
- Generates a detailed hazard description

### 🗺️ Interactive Hyderabad Map
- Click anywhere on the map to pin your exact location
- Issues appear as color-coded markers based on severity + status
- Red = High + Reported, Orange = In Progress, Green = Resolved
- Built-in map legend for instant visual scanning

### 🔔 Automated AI Escalation System
NagarAI's most powerful feature — when a High severity issue is reported, Gemini automatically generates a **formal administrative escalation notice** addressed to the relevant department (GHMC, Department of Public Works, Traffic and Streets Council, etc.) demanding immediate action. No human intervention required.

### 🎙️ Voice Report Submission
Can't type? Just speak. Click "Dictate by Voice" and NagarAI transcribes your complaint using the Web Speech API, auto-filling the report form instantly.

### 👥 Community Issue Clustering
When multiple citizens report the same issue within 100 meters, NagarAI clusters them into a single report showing "X citizens reported this issue" with all photos — building a stronger case for municipal action.

### 📊 AI Analytics & Urban Insights
- Real-time categorized issue volume dashboard
- Gemini-generated **Urban Action Plan** that analyzes all reports and recommends which areas and departments need priority intervention
- Re-scan on demand for live insights

### 🔄 Issue Lifecycle Tracking
Every report moves through a transparent status pipeline:
`Reported → Under Review → In Progress → Resolved`

Map markers update color in real-time as status changes.

### 💬 Citizen Discussion Feed
Citizens can comment on any reported issue, share structural details, and collaborate with city crews — building true community participation.

### 🏆 Civic Points Gamification
Earn **10 Civic Points** for every report submitted and **5 points** per upvote received — rewarding active citizens and encouraging community engagement.

---

## 🛠️ Technologies Used

| Technology | Usage |
|---|---|
| **Google AI Studio** | App development and deployment platform |
| **Gemini 2.5 Flash** | Vision analysis, issue categorization, escalation notice generation, urban insights |
| **Google Cloud Run** | Serverless deployment via AI Studio Starter Tier |
| **Leaflet.js + OpenStreetMap** | Interactive map with geo-pinning |
| **Web Speech API** | Voice-to-text report submission |
| **React + TypeScript** | Frontend framework |
| **Node.js + Express** | Backend API server |

---

## 🎯 Evaluation Criteria Coverage

| Criteria | How NagarAI Addresses It |
|---|---|
| **Problem Solving & Impact** | Directly addresses ignored civic complaints with automated escalation |
| **Agentic Depth** | AI autonomously analyzes images, categorizes issues, generates formal notices, clusters reports, and produces urban action plans |
| **Innovation & Creativity** | First platform to auto-escalate civic complaints to government departments using Gemini |
| **Usage of Google Technologies** | Gemini Vision, Gemini text generation, Google AI Studio, Google Cloud Run |
| **Product Experience & Design** | Clean 3-panel layout, color-coded map, onboarding instructions, empty state messaging |
| **Technical Implementation** | Full-stack React + Express, real-time state management, reverse geocoding |
| **Completeness & Usability** | End-to-end flow from photo upload to escalation notice, voice input, gamification |

---

## 🚀 Run Locally

**Prerequisites:** Node.js

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/nagarai.git
   cd nagarai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set your Gemini API key in `.env.local`:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

4. Run the app:
   ```bash
   npm run dev
   ```

---

## 🔮 Future Scope

- **Video-based reporting** using Gemini Video API
- **WhatsApp integration** for reporting without opening a browser
- **Predictive hotspot mapping** using historical issue data
- **Direct municipal API integration** for real department routing
- **Multi-city support** beyond Hyderabad

---

## 👨‍💻 Built By ~ Pritiviraj Murthy Pechetty

Built solo in 7 days for the Vibe2Ship Hackathon by Coding Ninjas x Google for Developers.

*NagarAI — Because your city deserves better, and your complaint deserves to be heard.*
