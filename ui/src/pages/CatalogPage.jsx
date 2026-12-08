import { useEffect, useState } from "react";
import { fetchResources } from "../api/resources.js";

const topicLabels = {
  agua: "Água",
  biodiversidade: "Biodiversidade",
  clima: "Clima",
  energia: "Energia",
  residuos: "Resíduos",
};
const formatLabels = { diagrama: "Diagrama", texto: "Texto", video: "Vídeo" };

export default function CatalogPage() {
  const [page, setPage] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetchResources(controller.signal)
      .then(setPage)
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="container-lg catalog">
      <h1>Catálogo de recursos educacionais sobre sustentabilidade</h1>

      {hasError ? (
        <div className="br-message danger" role="alert">
          <div className="content">Não foi possível carregar o catálogo. Tente recarregar a página.</div>
        </div>
      ) : !page ? (
        <p role="status"><span className="br-loading small" aria-hidden="true" /> Carregando recursos…</p>
      ) : page.itens.length === 0 ? (
        <p role="status">Nenhum recurso encontrado.</p>
      ) : (
        <>
          <p role="status">Exibindo {page.itens.length} de {page.total} recursos.</p>
          <ul className="br-list catalog-list">
            {page.itens.map((resource) => (
              <li key={resource.id} className="br-item">
                <h2><a href={resource.link}>{resource.titulo}</a></h2>
                <p>{resource.descricao}</p>
                <p className="resource-metadata">
                  {topicLabels[resource.tema] ?? resource.tema} · {formatLabels[resource.formato] ?? resource.formato} · {resource.idade_min} a {resource.idade_max} anos
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
