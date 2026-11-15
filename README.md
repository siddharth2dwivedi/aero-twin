# AeroTwin AI 🛰️🛸
> **Single-Pass Drone Video to Georeferenced 3D Digital Twin Platform**

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r174-black.svg)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

AeroTwin AI transforms continuous, single-pass 4K drone video and sensor telemetry (RTK-Fixed GNSS + 6-DOF IMU) into centimeter-accurate, photogrammetric 3D digital twins. It provides an interactive inspection cockpit featuring a procedural 3D quadcopter drone, synchronized trajectory playback, an 8-stage computer vision pipeline monitor, and layer-exploded 3D depth analysis.

---

## 🌟 Key Highlights

### 1. Procedural 3D Drone & Dynamic Flight Physics
- **Original Quadcopter Architecture**: Built procedurally in Three.js with an aerodynamic chassis, four carbon arms, alternating CW/CCW rotors with motion-blur discs, and a 2-axis gimbal camera with an accent ring.
- **Flight Dynamics**: Natural hover bobbing, turn banking (roll dampening), forward pitch acceleration, and dynamic soft contact ground shadows that scale and blur inversely with altitude.
- **Real-Time Camera Frustum**: Translucent projected vision pyramid illustrating the optical ground footprint in real time.

### 2. Georeferenced Playback & Synchronized HUD
- **Synchronous Trajectory Scrubbing**: Control playback speeds (0.5x, 1x, 2x) or scrub along the flight timeline with frame-perfect synchronization between:
  - 3D Drone spatial pose
  - Camera optical frustum cone
  - 2D Orthographic / Topographic trajectory map
  - Synchronized raw 4K video frame thumbnails
  - Monospace tabular telemetry HUD (Altitude, Ground Speed, Heading, RTK Fix, Satellites, IMU 6-DOF).

### 3. Interactive 8-Stage Computer Vision Pipeline
Visualizes each mathematical phase of Structure-from-Motion (SfM) and Multi-View Stereo (MVS):
1. **Input Collection & Sync**: Temporal alignment of 4K AVC/H.264 video, RTK-Fixed GNSS (10 Hz), and 6-DOF IMU.
2. **Video Ingestion & Prep**: OpenCV/FFmpeg decoding, lens radial distortion calibration ($k_1$), and radiometric normalization.
3. **Adaptive Keyframe Selection**: Left-to-right laser scan filtering motion blur (Laplacian variance), redundant overlap ($>90\%$), and excessive yaw rates ($>20^\circ/\text{s}$).
4. **Feature Detection & Matching**: SuperPoint/LightGlue animated vector stroke correlation between overlapping keyframe pairs.
5. **Structure-from-Motion (SfM)**: Camera pose triangulation and sparse point cloud generation.
6. **Sensor Fusion & Bundle Adjustment**: Levenberg-Marquardt non-linear joint optimization with Before/After pose comparison and reprojection error reduction ($1.84\text{ px} \to 0.62\text{ px}$).
7. **Dense Multi-View Reconstruction**: Interactive 4-stage build-up scrub (Sparse Cloud $\to$ Dense Cloud $\to$ Poisson Mesh $\to$ Textured Twin).
8. **Quality & Georeference Verification**: Volumetric confidence sweep with single-pulse alerts for specular glare and shadow zones.

### 4. Advanced 3D Depth & Inspection Tooling
- **Layer Separation ("Explode Layers")**: Vertically decouples the reconstructed site layers (Terrain Base $\to$ Dense Point Cloud $\to$ Surface Mesh $\to$ Flight Path & Cameras).
- **AI Inspection Hotspots**: Click-to-Fly-to transitions ($750\text{ms}$ cubic ease-in-out) that navigate the camera to flagged structural defects (e.g., *Containment Wall Shear Fracture*).
- **Orientation Cube**: Synchronized 3D corner navigation gizmo showing axis coordinates and a magnetic North arrow.
- **Accessible Motion System**: Strictly adheres to GPU-accelerated motion tokens, auto-throttles when the tab is hidden, and includes a global **"Reduce Motion"** switch.

---

## 🛠️ Tech Stack

- **Framework**: React 19, TypeScript
- **3D Graphics Engine**: Three.js, React Three Fiber (R3F), React Three Drei
- **Styling & Design System**: Tailwind CSS v4, Custom Motion Tokens (`duration-fast`, `duration-base`, `duration-scene`)
- **Icons & Assets**: Lucide React
- **Build Tool**: Vite 8 (with dynamic code-splitting)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or pnpm

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/aero-twin.git
   cd aero-twin
   ```

2. **Install dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Start the local development server**:
   ```bash
   # Windows PowerShell:
   npm.cmd run dev

   # Linux / macOS / Git Bash:
   npm run dev
   ```

4. **Open in your browser**:
   Navigate to [http://localhost:5173/](http://localhost:5173/)

5. **Build for production**:
   ```bash
   npm run build
   ```

---

## 📊 Performance & Hardware Optimization

- **Target Framerate**: Steady 60 FPS on mid-range laptops.
- **Rendering Architecture**: Instanced buffer geometry for 42,000+ points and optimized shader materials.
- **Pixel Ratio Clamping**: Capped at `DPR = 2.0` to prevent GPU thermal throttling on high-DPI displays.
- **Tab Inactivity Detection**: Automatic render loop suspension when the canvas is hidden or backgrounded.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
