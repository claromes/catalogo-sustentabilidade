import "./CatalogPage.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import Breadcrumb from "../components/Breadcrumb.jsx";
import LoadingIndicator from "../components/LoadingIndicator.jsx";
import Pagination from "../components/Pagination.jsx";
import TopicTag from "../components/TopicTag.jsx";
import { fetchResources } from "../api/resources.js";

import { formatLabels, topicLabels } from "../resourceLabels.js";

export default function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("q") ?? "";
  const topic = params.get("tema") ?? "";
  const format = params.get("formato") ?? "";
  const currentPage = params.get("pagina") ?? "1";
  const previousPage = useRef(currentPage);
  const [draft, setDraft] = useState({ keyword, topic, format });

  useLayoutEffect(() => {
    if (previousPage.current !== currentPage) {
      window.scrollTo({ top: 0, behavior: "instant" });
      previousPage.current = currentPage;
    }
  }, [currentPage]);

  useEffect(() => {
    setDraft({ keyword, topic, format });
  }, [keyword, topic, format]);

  function applyFilters(event) {
    event.preventDefault();
    const next = new URLSearchParams(params);
    for (const [name, value] of [["q", draft.keyword.trim()], ["tema", draft.topic], ["formato", draft.format]]) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    next.delete("pagina");
    setParams(next);
  }

  function clearFilters() {
    const next = new URLSearchParams(params);
    for (const name of ["q", "tema", "formato", "pagina"]) next.delete(name);
    setDraft({ keyword: "", topic: "", format: "" });
    setParams(next);
  }

  return (
    <main className="container-lg catalog">
      <Breadcrumb />
      <div className="catalog-intro">
        <h1>Catálogo de recursos educacionais sobre sustentabilidade</h1>
        <p>Encontre recursos educacionais sobre sustentabilidade, pesquise por palavra-chave e explore conteúdos por tema e formato.</p>
      </div>
      <form className="catalog-filters" role="search" onSubmit={applyFilters}>
        <div className="br-input">
          <label htmlFor="keyword"></label>
          <input placeholder="Palavra-chave" id="keyword" type="search" value={draft.keyword}
            onChange={(event) => setDraft({ ...draft, keyword: event.target.value })} />
        </div>
        <div>
          <label htmlFor="topic"></label>
          <select id="topic" value={draft.topic}
            onChange={(event) => setDraft({ ...draft, topic: event.target.value })}>
            <option value="">Selecione o tema</option>
            {Object.entries(topicLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="format"></label>
          <select id="format" value={draft.format}
            onChange={(event) => setDraft({ ...draft, format: event.target.value })}>
            <option value="">Selecione o formato</option>
            {Object.entries(formatLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="filter-actions">
          <button className="br-button primary" type="submit"><span>Aplicar filtros</span></button>
          <button className="br-button secondary" type="button" onClick={clearFilters}><span>Limpar filtros</span></button>
        </div>
      </form>
      <CatalogResults key={params.toString()} query={params.toString()} />
    </main>
  );
}

function CatalogResults({ query }) {
  const [page, setPage] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetchResources(query, controller.signal)
      .then(setPage)
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });

    return () => controller.abort();
  }, [query]);

  function pageLink(number) {
    const next = new URLSearchParams(query);
    next.set("pagina", String(number));
    return "?" + next.toString();
  }

  return (
    <>
      {hasError ? (
        <div className="br-message danger" role="alert">
          <div className="content">Não foi possível carregar o catálogo. Tente recarregar a página.</div>
        </div>
      ) : !page ? (
        <LoadingIndicator />
      ) : page.itens.length === 0 ? (
        page.total > 0 ? (
          <p>Esta página não contém recursos. <Link to={pageLink(1)}>Voltar à primeira página</Link></p>
        ) : <p role="status">Nenhum recurso encontrado.</p>
      ) : (
        <>
          <p className="catalog-result-count" role="status">Exibindo {page.itens.length} de {page.total} recursos</p>
          <ul className="br-list catalog-list">
            {page.itens.map((resource) => (
              <li key={resource.id} className="br-item">
                <h2>
                  <Link to={{ pathname: `/recursos/${resource.id}`, search: query }}>
                    {resource.titulo}
                  </Link>
                </h2>
                <p>{resource.descricao}</p>
                <p className="resource-metadata">
                  <TopicTag topic={resource.tema} /> · {formatLabels[resource.formato] ?? resource.formato} · {resource.idade_min} a {resource.idade_max} anos
                </p>
              </li>
            ))}
          </ul>
          <Pagination page={page.pagina} pageSize={page.por_pagina} total={page.total} query={query} />
        </>
      )}
    </>
  );
}
