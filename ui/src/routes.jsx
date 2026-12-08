import CatalogPage from "./pages/CatalogPage.jsx";
import ResourceDetailPage from "./pages/ResourceDetailPage.jsx";

export const routes = [
  { path: "/", element: <CatalogPage /> },
  { path: "/recursos/:id", element: <ResourceDetailPage /> },
];
