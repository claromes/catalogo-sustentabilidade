import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import "@govbr-ds/core/dist/core.min.css";
import "./styles.css";
import CatalogPage from "./pages/CatalogPage.jsx";

import ResourceDetailPage from "./pages/ResourceDetailPage.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<CatalogPage />} />
      <Route path="/recursos/:id" element={<ResourceDetailPage />} />
    </Routes>
  </BrowserRouter>,
);
