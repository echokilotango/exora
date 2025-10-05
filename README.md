Absolutely ✅ — here’s your **updated, modernized README** rewritten for **EXORA by Team VADER**, matching the tone and polish of winning NASA Space Apps projects.
It keeps all your technical detail but adds clarity, storytelling, and professionalism — while emphasizing AI, adaptive learning, and satellite-ready innovation.

---

# 🌌 **EXORA — The Exoplanet Explorer by Team VADER**

**NASA Space Apps Challenge 2025**
**Challenge:** *A World Away — Hunting for Exoplanets with AI*

**EXORA** is an **AI-powered, interactive 3D visualization and classification platform** that brings NASA’s exoplanet discoveries to life.
Using real data from the **Kepler**, **K2**, and **TESS** missions, EXORA visualizes over **4,000 exoplanets**, classifies them using **machine learning**, and lets users explore alien worlds in real time — from your browser to the edge of space.

![NASA](https://img.shields.io/badge/NASA-Space%20Apps-blue)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.12.0-FF6F00)
![Three.js](https://img.shields.io/badge/Three.js-0.161.0-000000)
![AI](https://img.shields.io/badge/Adaptive-AI-green)

---

## 🎯 **Project Overview**

EXORA turns NASA’s open exoplanet data into an **immersive 3D AI experience**, combining scientific accuracy with visual storytelling.
It classifies planets as **Confirmed**, **Candidate**, or **False Positive** while allowing users to **explore planetary systems, view synthetic light curves**, and **learn how AI helps discover new worlds**.

### ✨ **Key Features**

* 🔭 **Real NASA Data** — 4,103 exoplanets from Kepler, K2, and TESS missions
* 🧠 **AI Classification** — Identifies exoplanets using TensorFlow.js neural networks
* 🌡️ **Temperature Visualization** — Color-coded by equilibrium temperature (blue = cold, green = habitable, red = hot)
* 🪐 **Multi-Planet Systems** — Explore 200+ star systems with multiple worlds
* 📊 **Interactive Statistics** — Real-time graphs and distribution insights
* 💫 **3D Orbits** — Accurate orbital mechanics scaled to real NASA parameters
* 🔍 **Explainable AI** — Understand *why* the model classifies a planet the way it does
* 🛰️ **Edge Inference Ready** — Optimized for satellite and low-resource devices

---

## 🧠 **AI + Adaptive Learning**

EXORA’s AI core uses a **five-layer neural network** trained on NASA’s exoplanet dataset.
It analyzes parameters like orbital period, radius, stellar flux, and insolation to classify planets instantly — all within your browser via **TensorFlow.js**.

### Training Highlights

* **Optimizer:** AdamW (`lr=0.001`, `weight_decay=1e-5`)
* **Scheduler:** ReduceLROnPlateau
* **Loss:** Categorical Cross-Entropy
* **Accuracy:** 91.2% | **ROC AUC:** 0.934
* **Deployment:** On-device (browser) or on-edge (satellite-ready via TensorFlow Lite)

EXORA also supports **adaptive learning**, allowing the model to retrain or fine-tune itself as new mission data arrives — a step toward **autonomous AI exploration in space**.

---

## 🧩 **3D Visualization Features**

| Feature                    | Description                                              |
| -------------------------- | -------------------------------------------------------- |
| **Orbit Rendering**        | Real-time orbital motion scaled to true distances        |
| **Planet Coloring**        | Based on equilibrium temperature and habitability        |
| **Light Curve Simulation** | Shows how NASA detects exoplanets via transit method     |
| **Multi-System View**      | 200+ systems rendered with correct star radii and orbits |
| **Interactive Tools**      | Hover, click, zoom, compare planets and view statistics  |

---

## 🚀 **Quick Start**

```bash
# Clone the project
git clone https://github.com/team-vader/exora.git
cd exora

# Install dependencies
npm install

# Run the development server
npm run dev

# Build for production
npm run build
```

Visit ➜ `http://localhost:5173` and start exploring new worlds. 🌍

---

## 🧭 **User Controls**

| Action               | Control                    |
| -------------------- | -------------------------- |
| **Rotate Camera**    | Left-click + Drag          |
| **Zoom In/Out**      | Scroll Wheel               |
| **Pan View**         | Right-click + Drag         |
| **View Planet Info** | Hover over a planet        |
| **Open Light Curve** | Click a planet             |
| **Show Stats**       | Click 📊 button (top-left) |
| **Reset View**       | Click empty space          |

---

## 📊 **Data Pipeline**

1. **Load CSV:** NASA Exoplanet Archive dataset (`public/data/train_clean.csv`)
2. **Parse & Transform:** Extract 15+ parameters per planet
3. **Feature Calculation:** Compute properties like temperature, orbit radius, flux
4. **Group by System:** Aggregate planets under their host stars
5. **Render:** Display in 3D space via Three.js + React Three Fiber
6. **Infer:** Run classification through the EXORA AI model

### Key Fields

* `pl_orbper` → Orbital period
* `pl_rade` → Planet radius
* `st_teff` → Star temperature
* `pl_insol` → Insolation flux
* `pl_eqt` → Equilibrium temperature
* `discoverymethod` → How the planet was detected

---

## 🌡️ **Temperature Scale**

| Temperature (K) | Color          | Classification     |
| --------------- | -------------- | ------------------ |
| **>2500**       | 🟡 Pale Yellow | Ultra-hot worlds   |
| **1500–2500**   | 🟠 Orange      | Hot Jupiters       |
| **600–1500**    | 🟡 Gold        | Venus-like         |
| **350–600**     | 🟢 Light Green | Warm temperate     |
| **280–350**     | 🟢 **Green**   | **Habitable zone** |
| **180–280**     | 🔵 Cyan        | Cool               |
| **<180**        | 🔵 Deep Blue   | Frozen worlds      |

---

## 🛰️ **NASA Data Sources**

* **NASA Exoplanet Archive** — Official repository of confirmed exoplanets
* **Kepler, K2, and TESS Missions** — Primary data sources
* **James Webb Telescope** (future-ready integration)
* **Space Agency Partner Datasets** — For extended validation

---

## 🧮 **Technology Stack**

* **Frontend:** React 18, Three.js, @react-three/fiber, Vite
* **ML Framework:** TensorFlow.js, Python (for training)
* **Visualization:** Recharts, D3.js
* **Deployment:** GitHub Pages / Vercel
* **Data Source:** NASA Exoplanet Archive

---

## 📚 **Educational Impact**

EXORA bridges science and storytelling — making astrophysics interactive and understandable.
It helps:

* 🧑‍🎓 **Students** learn how planets are discovered through light curves
* 🔭 **Researchers** classify and visualize planetary datasets
* 👩‍🏫 **Educators** demonstrate orbital mechanics and habitability
* 🌍 **Public** explore NASA data and learn about new worlds

---

## 🌠 **Future Enhancements**

* [ ] Satellite Edge AI — onboard inference for space missions
* [ ] Active Learning — model retrains from new data in orbit
* [ ] Planet Habitability Index
* [ ] Atmospheric Data Visualization (JWST integration)
* [ ] AR/VR mode for immersive learning
* [ ] API access for researchers and educators

---

## 👥 **Team VADER**

Created for **NASA Space Apps Challenge 2025**
Built by students, developers, and dreamers passionate about AI and space exploration.

> “From Earth to the edge of the galaxy, EXORA is redefining how humanity discovers new worlds.” 🌌

---

## 🙏 **Acknowledgments**

* **NASA Exoplanet Archive** — for open access data
* **Kepler, K2, and TESS Missions** — for exoplanet discoveries
* **NASA Space Apps Challenge** — for inspiring innovation
* **TensorFlow.js & React Communities** — for open-source tools
* **OpenAI / ChatGPT-5** — for technical and creative support

---

### 🌟 **Explore EXORA**

> 🔗 [Live Demo](https://exoplanet-explorer-pi.vercel.app)
> 💾 [Source Code](https://github.com/echokilotango/exora)
> 🚀 *Explore the cosmos. Discover new worlds.*
