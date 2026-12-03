import React from "react";
import { createRoot } from "react-dom/client";
import "zmp-ui/zaui.css";
import "./styles.css";
import appConfig from "../app-config.json";
import { App } from "./App";

if (!window.APP_CONFIG) {
  window.APP_CONFIG = appConfig;
}

createRoot(document.getElementById("app")!).render(<App />);
