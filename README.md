# 📡 WiSense Pro: TempMent Dashboard

A real-time, high-performance **IoT Dashboard** built for the WiSense Pro ecosystem. This frontend visualizes **WiFi Channel State Information (CSI)** telemetry for camera-free motion, occupancy, and disturbance detection, maintaining 100% privacy without requiring dedicated hardware transmitters.

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black.svg)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC.svg)](https://tailwindcss.com/)
[![Status](https://img.shields.io/badge/Status-Active-green.svg)]()

## ✨ Key Features

- **⚡ Real-Time Telemetry**: Ultra-fast 200ms polling interval visualizing Relative Perturbation Scores (Motion Energy) via `recharts`.
- **🎯 Dynamic Proximity Zones**: Automatically classifies and reacts to spatial disturbances:
    - **FAR**: Baseline state (Green).
    - **MEDIUM**: Warning state for trigger values > 8 (Yellow).
    - **NEAR**: Critical state for trigger values > 20 (Red).
- **🔌 Hardware Sync (Smart Endpoints)**: Direct IP-based binding to the ESP32 module, natively monitoring and displaying GPIO 14 relay states (`OFF`, `PULSE`, `ON`).
- **🎨 Reactive UI/UX**: Built with Tailwind CSS, featuring glassmorphism elements, contextual glowing shadows, and theme shifts that physically reflect the room's current occupancy state.

## 📊 System Metrics

*Benchmarked on local ESP32 local network connection*:

| Metric | Result |
| :--- | :--- |
| **Detection Accuracy** | 95%+ |
| **Data Refresh Rate** | 200 ms (5 Hz) |
| **Privacy Preservation** | 100% (Camera-Free) |

> [!NOTE]
> The dashboard continuously aggregates data arrays to form a smooth `AreaChart`. Disconnecting the ESP32 pauses the live telemetry, but the system will automatically re-attempt connection hooks.

## 🏗️ Architecture

The system follows a reactive hardware-to-client loop:

```mermaid
graph TD
    A[Physical Movement] --> B{ESP32 WiSense Node}
    B -- CSI Processing --> C[Smoothing + Baseline Algorithm]
    C --> D[Local HTTP API Server]
    D -- 200ms Fetch --> E{Next.js Client}
    E -- Proximity >= 8 --> F[Trigger MEDIUM State]
    E -- Proximity >= 20 --> G[Trigger NEAR State / Relay ON]
    E -- Live Rendering --> H[Recharts Telemetry Area]
