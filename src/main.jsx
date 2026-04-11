import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { StatusBar, Style } from "@capacitor/status-bar";
import { Capacitor } from "@capacitor/core";

// Initialize status bar for native platforms
if (Capacitor.isNativePlatform()) {
  StatusBar.setOverlaysWebView({ overlay: false });
  StatusBar.setStyle({ style: Style.Light });
  StatusBar.setBackgroundColor({ color: "#ffffff" });

  // Inject real status bar height as CSS variable
  StatusBar.getInfo().then((info) => {
    const height = info?.statusBarHeight ?? 0;
    if (height > 0) {
      document.documentElement.style.setProperty('--status-bar-height', `${height}px`);
    }
  }).catch(() => {});
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
