import { createRoot } from "react-dom/client";
import { BrowserRouter, useRoutes } from "react-router";
import "@govbr-ds/core/dist/core.min.css";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import { routes } from "./routes.jsx";
import "./styles.css";

function CatalogRoutes() {
  return useRoutes(routes);
}

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <SiteHeader />
    <CatalogRoutes />
    <SiteFooter />
  </BrowserRouter>,
);
