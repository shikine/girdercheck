import React from "react";
import { createRoot } from "react-dom/client";
import WoodJoistChecker from "../wood_joist_checker_preview.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <WoodJoistChecker />
  </React.StrictMode>,
);
