import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { StudySettingsProvider } from "./contexts/StudySettingsContext";
import { MaterialsProvider } from "./contexts/MaterialsContext";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);

root.render(
  <React.StrictMode>
    <StudySettingsProvider>
      <MaterialsProvider>
        <App />
      </MaterialsProvider>
    </StudySettingsProvider>
  </React.StrictMode>
);