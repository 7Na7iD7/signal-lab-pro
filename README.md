<div align="center">

```text
      ╭─╮         ╭─╮         ╭─╮         ╭─╮
     ╱   ╲       ╱   ╲       ╱   ╲       ╱   ╲
────╱─────╲─────╱─────╲─────╱─────╲─────╱─────╲────
           ╲   ╱       ╲   ╱       ╲   ╱       ╲
            ╰─╯         ╰─╯         ╰─╯         ╰─
```

# `S I G N A L · L A B · P R O`

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=18&duration=2800&pause=900&color=14B8A6&center=true&vCenter=true&width=620&lines=y(t)+%3D+x(t)+*+h(t);Slide+it.+Transform+it.+Hear+it.;Signals+and+Systems%2C+live+in+your+browser" alt="Typing animation"/>

![React](https://img.shields.io/badge/REACT_18-0F172A?style=for-the-badge&logo=react&logoColor=14B8A6)
![Three.js](https://img.shields.io/badge/THREE.JS-0F172A?style=for-the-badge&logo=threedotjs&logoColor=14B8A6)
![Pyodide](https://img.shields.io/badge/PYODIDE-0F172A?style=for-the-badge&logo=python&logoColor=14B8A6)
![Vite](https://img.shields.io/badge/VITE_5-0F172A?style=for-the-badge&logo=vite&logoColor=14B8A6)

**A Persian, right-to-left laboratory for Signals and Systems**

</div>

> [!TIP]
> Press `Ctrl + K` inside the app and describe what you want to see in plain Persian.

## ◆ Signal Flow

```mermaid
%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#0F172A", "primaryTextColor": "#5EEAD4", "primaryBorderColor": "#14B8A6", "lineColor": "#F59E0B"}}}%%
flowchart LR
    X([x of t]) --> S[Signals] --> Y[Systems] --> C[Convolution] --> F[Fourier] --> O([y of t])
```

## ◆ The Bench

| CH | Domain | Lab | What you can do |
|:---:|---|---|---|
| `01` | Time | **Signals** | Build, shift, scale and measure signals |
| `02` | Time | **Convolution** | Flip and slide step by step, with a 3D surface |
| `03` | Time | **Convolution Properties** | Verify commutativity and distributivity |
| `04` | Frequency | **Fourier Series** | Harmonics, Gibbs, Parseval, filters and audio |
| `05` | Frequency | **Fourier Transform** | Spectra, sampling, aliasing, ADC and Euler |
| `06` | System | **System Properties** | Linearity, time invariance, causality and stability |
| `07` | System | **Block Diagrams** | Series, parallel, feedback and poles |
| `08` | System | **Physical Systems** | RC circuits, resistor and spring |
| `09` | Code | **Python** | NumPy, SciPy and MATLAB-like plots |

## ◆ Power On

```bash
npm install
npm run dev
```

| Command | Output |
|---|---|
| `npm run build` | Production build in `dist` |
| `npm run preview` | Local preview of the build |
| `npm run single` | Standalone HTML in `dist-single` |
| `npm run pyodide` | Local Pyodide copy for the next build |
| `npm test` | 96 unit tests |
| `npm run e2e` | Browser tests |

Requires **Node.js 18+**. Before the first browser test run `npx playwright install chromium`.

> [!NOTE]
> Without a local Pyodide copy, the Python lab downloads about 30 MB from a CDN on first use.

## ◆ Inside the Box

<details>
<summary><b>Project map</b></summary>
<br>

```text
src/
├── app/         shell, navigation, home, store, guide
├── features/    one folder per lab
├── components/  plots, phasors, block graphs, UI
├── scene3d/     Three.js stage and 3D scenes
├── engine/      math core, parser, assistant
└── styles/      tokens and stylesheets
```

Details are in [ARCHITECTURE.md](ARCHITECTURE.md).

</details>

<details>
<summary><b>Deploy to Vercel</b></summary>
<br>

Import the repository in Vercel and press **Deploy**. The settings are already in `vercel.json`.

</details>

---

<div align="center">

```text
──────────────────────┤ END OF SIGNAL ├──────────────────────
```

[![GitHub](https://img.shields.io/badge/GitHub-7Na7iD7-14B8A6?style=for-the-badge&logo=github&logoColor=white&labelColor=0F172A)](https://github.com/7Na7iD7)

</div>
