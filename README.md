# CALC — Modern Calculator

A beautiful, production-grade calculator built with vanilla HTML, CSS, and JavaScript.

## 🚀 Getting Started

No dependencies. No build step.

1. Open `index.html` in your browser — **done!**
2. Or use VS Code's **Live Server** extension for hot-reload dev experience.

## 📁 Project Structure

```
calculator/
├── index.html          # Main entry point
├── css/
│   └── style.css       # All styles (CSS variables, animations, layout)
├── js/
│   └── calculator.js   # Full calculator logic
└── README.md
```

## ✨ Features

- **Full arithmetic** — add, subtract, multiply, divide
- **Chained operations** — e.g. `3 + 4 × 2` chains naturally
- **Operator precedence display** — expression shown above result
- **History strip** — last 8 calculations, click any to recall
- **Keyboard support** — full numpad + keyboard input
- **Toggle sign** (+/−), **percentage** (%), **decimal** (.)
- **Error handling** — divide by zero shows friendly error
- **Ripple animations** on button press
- **Blinking cursor** on display
- **Responsive** — works down to 320px wide

## ⌨️ Keyboard Shortcuts

| Key               | Action        |
|-------------------|---------------|
| `0–9`             | Number input  |
| `.` or `,`        | Decimal point |
| `+` `-` `*` `/`  | Operators     |
| `Enter` or `=`   | Equals        |
| `Escape` / `Del` | Clear all     |
| `Backspace`       | Delete digit  |
| `%`               | Percent       |

## 🎨 Design

- **Dark theme** with glowing accent orbs
- **DM Mono** font for numbers, **Syne** for UI labels
- **Orange → Pink** gradient accent palette
- Micro-interactions on every button
- Smooth entrance animation

## 🛠️ VS Code Tips

- Install **Live Server** extension → right-click `index.html` → *Open with Live Server*
- Install **Prettier** for code formatting
- Use `Alt+Shift+F` to auto-format