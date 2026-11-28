# Snake Mobile PWA

An installable, offline-capable Progressive Web App (PWA) Snake game built with HTML5 Canvas, CSS3, and vanilla JavaScript for mobile browsers.

### Features
* **Smooth Mobile Swipes:** Touch swipe steering on the canvas with `touch-action: none` (no accidental page scroll) plus a 1-step corner input buffer.
* **Persistent High Score:** Automatically saves your best score locally in `localStorage`.
* **Offline PWA:** Includes Service Worker (`sw.js`) and standalone manifest for instant home-screen installation.

### Play & Install
1. Open **[https://robertzagar.github.io/snake-mobile/](https://robertzagar.github.io/snake-mobile/)** in Chrome on Android.
2. Tap **Install** (or Chrome menu -> **Install app**) to play offline anytime.

---

## Built with a 100% Local Multi-Agent AI Pipeline

This project was architected, implemented, tested, and verified autonomously using a self-hosted local AI software engineering pipeline running on Debian Linux with **zero cloud APIs**:

* **Orchestration:** `n8n` multi-phase state machine (Meta-Planning -> System Architecture -> Class Design -> Method-by-Method Implementation -> Automated Build/Smoke/Audit Loop -> Final UX & Logic Review).
* **Local Models (`Ollama`):**
  * `qwen3:14b` — System Architect, Class Designer, Function Splitter, and Autonomous Build Fixer.
  * `devstral-small-2:24b` — Function Coder and Final Holistic UX/Logic Reviewer.
  * `qwen2.5-coder:14b` — Module & Class Assembler.
* **Automated Verification:** Deterministic AST/link/timing audits, headless `unittest` suites, and simulated GUI smoke tests.
