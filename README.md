<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/b882ab1e-2f60-4302-a1de-e76c1461ea0e

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
# ♻️ EcoRedistribute – Smart Waste Redistribution Platform

![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Firebase](https://img.shields.io/badge/Firebase-Backend-yellow)
![Vite](https://img.shields.io/badge/Vite-Build-purple)
![License](https://img.shields.io/badge/License-MIT-green)

---

# 📖 Overview

EcoRedistribute is a smart waste redistribution platform designed to minimize waste and maximize resource utilization by connecting individuals, businesses, NGOs, recycling centers, and waste collectors through a centralized digital platform.

The system encourages sustainable waste management by enabling users to donate reusable materials, request resources, schedule pickups, and monitor redistribution activities in real time.

This project supports environmental sustainability while promoting the circular economy through digital transformation.


# Features

- User Registration & Authentication
- Secure Login System
- Waste Donation Module
- Resource Request Module
- NGO Management
- Waste Collection Scheduling
- Real-time Dashboard
- Admin Panel
- User Profile Management
- Firebase Database Integration
- Responsive UI
- Sustainable Waste Tracking

---

# Technology Stack

## Frontend

- React
- TypeScript
- Vite
- HTML5
- CSS3

## Backend

- Firebase
- Node.js (if applicable)

## Database

- Firebase Firestore

## Tools

- Git
- GitHub
- VS Code

---

# Project Architecture

```
                    Users
                       │
       ┌───────────────┼───────────────┐
       │               │               │
 Individuals       NGOs          Recyclers
       │               │               │
       └───────────────┼───────────────┘
                       │
               React Frontend
                       │
                  Firebase Auth
                       │
                Firestore Database
                       │
            Waste Redistribution Engine
                       │
                 Admin Dashboard
```

---

# Project Workflow

```
User Registration

↓

Login

↓

Add Waste Item

↓

NGO / Recycler Views Request

↓

Pickup Scheduled

↓

Waste Redistributed

↓

Status Updated

↓

Analytics Dashboard
```

---

# Folder Structure

```
EcoRedistribute/

│── src/
│    ├── components/
│    ├── pages/
│    ├── hooks/
│    ├── services/
│
│── public/
│── firebase/
│── package.json
│── vite.config.ts
│── README.md
│── screenshots/
```

# Installation

## Clone Repository

```bash
git clone https://github.com/vadlaadhithya82-dev/ecoredistribute-smart-waste-redistribution-platform.git
```

## Navigate

```bash
cd ecoredistribute-smart-waste-redistribution-platform
```

## Install Dependencies

```bash
npm install
```

## Run

```bash
npm run dev
```
# Usage

1. Register an account
2. Login securely
3. Add reusable waste items
4. Browse available resources
5. Request or donate items
6. Schedule waste pickup
7. Track redistribution status

# Applications

- Smart Cities
- Municipal Corporations
- NGOs
- Educational Institutions
- Recycling Organizations
- Environmental Sustainability Programs

# Future Enhancements

- AI-based waste classification
- Barcode & QR code scanning
- Mobile Application
- Google Maps integration
- Pickup route optimization
- Carbon footprint analytics
- Reward points for donors
- Multi-language support
- IoT-enabled smart bins
- AI chatbot for user support


# Skills Demonstrated

- Full Stack Development
- React
- TypeScript
- Firebase
- Database Design
- Authentication
- Responsive Web Design
- Sustainable Technology
- Problem Solving

# License

MIT License

# Author

**Vadla Adithya**

B.Tech – Computer Science (Data Science)

KGR College of Engineering and Technology

LinkedIn: *(https://www.linkedin.com/in/vadla-adhithya-296022348/)*

GitHub: *(https://github.com/vadlaadhithya82-dev)*

# APP LINK: 
*(https://ai.studio/apps/b882ab1e-2f60-4302-a1de-e76c1461ea0e?fullscreenApplet=true)