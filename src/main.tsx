import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/rubik/hebrew-400.css";
import "@fontsource/rubik/hebrew-500.css";
import "@fontsource/rubik/hebrew-600.css";
import "@fontsource/rubik/hebrew-700.css";
import "@fontsource/rubik/latin-400.css";
import "@fontsource/rubik/latin-500.css";
import "@fontsource/rubik/latin-600.css";
import "@fontsource/rubik/latin-700.css";
import "./index.css";
import { App } from "./App";

declare global {
  interface Window {
    __onionFallback?: (message?: string) => void;
  }
}

/** If the app crashes while drawing, show boot.js's retry message with the error instead of a blank page */
class Guard extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    setTimeout(() => window.__onionFallback?.(error.message), 0);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Guard>
      <App />
    </Guard>
  </React.StrictMode>,
);
