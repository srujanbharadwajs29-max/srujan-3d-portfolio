# Srujan Bharadwaj S — Futuristic 3D Personal Portfolio

An interactive, futuristic 3D personal portfolio website for **Srujan Bharadwaj S**, B.E. Computer Science and Engineering (Artificial Intelligence) student at **Maharaja Institute of Technology, Mysuru**.

## Highlights

- **Massive Mechanical 3D Vault Door Intro** (Three.js + GSAP): Choreographed 18-stage opening sequence with individually animated perimeter bolts, 10 meshing extruded gears, counter-rotating concentric degree rings, 4 retracting hydraulic pistons, 8 heavy steel locking rods, 8-spoke bank-vault wheel, hinged swinging steel door, volumetric god rays, and radiant white-light portal transition. Includes synthesized Web Audio mechanical effects (**muted by default**), Restart, and Skip Intro controls.
- **Persistent 3D Digital Universe**: Scroll-driven Three.js camera flight, receding cybernetic grid floor, interactive neural constellation, floating architectural monolith rings, custom futuristic reticle cursor, and magnetic CTA buttons.
- **Interactive 3D Section Models**: Purpose-built offscreen-paused Three.js visuals across Home (AI Processor Chip), About (Holographic Sphere), Skills (Orbital Constellation Orb), Education (Academic Crystalline Prism), and Contact (Signal Beacon Core).
- **Live GitHub Project Laboratory**: Syncs live with the public GitHub API (`https://api.github.com/users/srujanbharadwajs29-max/repos?per_page=100`) with graceful offline fallback. Every card links directly to its live demo or real GitHub repository in a new tab.
- **Downloadable PDF Resume**: Generates a formatted PDF (`Srujan_Bharadwaj_S_Resume.pdf`) client-side using `jsPDF`, plus full-screen preview and print layout.
- **Verified Information Only**: Strictly grounded in verified personal, academic, and public GitHub repository data.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Deploy to Vercel (Recommended)

This project includes a pre-configured `vercel.json` for Vite SPA routing and immutable asset caching.

### Option A — Deploy via Vercel CLI (fastest)
```bash
npx vercel --prod
```

### Option B — Deploy via GitHub + Vercel Dashboard
1. Push this project to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import that repository.
3. Vercel automatically detects **Vite** (`npm run build` → `dist/`).
4. Click **Deploy**.

## Deploy Directly on GitHub Pages

1. Push this repository to GitHub (branch: `main`).
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. The included workflow `.github/workflows/deploy.yml` builds and publishes your live portfolio automatically.
