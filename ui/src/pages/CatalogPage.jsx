import "./CatalogPage.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import Breadcrumb from "../components/Breadcrumb.jsx";
import LoadingIndicator from "../components/LoadingIndicator.jsx";
import Pagination from "../components/Pagination.jsx";
import TopicTag from "../components/TopicTag.jsx";
import { fetchResources } from "../api/resources.js";

import { formatLabels, topicLabels } from "../resourceLabels.js";

export default function CatalogPage() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const keyword = params.get("q") ?? "";
  const topic = params.get("tema") ?? "";
  const format = params.get("formato") ?? "";
  const currentPage = params.get("pagina") ?? "1";
  const previousPage = useRef(currentPage);
  const headingRef = useRef(null);
  const [draft, setDraft] = useState({ keyword, topic, format });

  useLayoutEffect(() => {
    if (location.state?.focusCatalog) {
      headingRef.current?.focus({ preventScroll: true });
    }
    if (location.state?.focusCatalog || previousPage.current !== currentPage) {
      window.scrollTo({ top: 0, behavior: "instant" });
      previousPage.current = currentPage;
    }
  }, [currentPage, location.key, location.state]);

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
        <h1 ref={headingRef} tabIndex={-1}>Catálogo de recursos educacionais sobre sustentabilidade</h1>
        <p>Encontre recursos educacionais sobre sustentabilidade, pesquise por palavra-chave e explore conteúdos por tema e formato.</p>
      </div>
      <form className="catalog-filters" role="search" onSubmit={applyFilters}>
        <div className="br-input">
          <label htmlFor="keyword">Palavra-chave</label>
          <input id="keyword" type="search" value={draft.keyword}
            onChange={(event) => setDraft({ ...draft, keyword: event.target.value })} />
        </div>
        <div>
          <label htmlFor="topic">Tema</label>
          <select id="topic" value={draft.topic}
            onChange={(event) => setDraft({ ...draft, topic: event.target.value })}>
            <option value="">Selecione o tema</option>
            {Object.entries(topicLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="format">Formato</label>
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
      <CatalogResults query={params.toString()} navigationKey={location.key} />
    </main>
  );
}

function CatalogResults({ query, navigationKey }) {
  const [result, setResult] = useState(null);
  const currentResult = result?.navigationKey === navigationKey ? result : null;
  const page = currentResult?.page;
  const hasError = currentResult?.hasError;

  useEffect(() => {
    const controller = new AbortController();

    fetchResources(query, controller.signal)
      .then((page) => {
        if (!controller.signal.aborted) setResult({ navigationKey, page });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ navigationKey, hasError: true });
      });

    return () => controller.abort();
  }, [query, navigationKey]);

  function pageLink(number) {
    const next = new URLSearchParams(query);
    next.set("pagina", String(number));
    return "?" + next.toString();
  }

  return (
    <>
      <div role="status" aria-atomic="true">
        {page && (
          <p className="catalog-result-count">
            {page.total === 0 ? "Nenhum recurso encontrado." : `Exibindo ${page.itens.length} de ${page.total} recursos (A-Z)`}
          </p>
        )}
      </div>
      {hasError ? (
        <div className="br-message danger" role="alert">
          <div className="content">Não foi possível carregar o catálogo. Tente recarregar a página.</div>
        </div>
      ) : !page ? (
        <LoadingIndicator />
      ) : page.itens.length === 0 ? (
        page.total > 0 ? (
          <p>Esta página não contém recursos. <Link to={pageLink(1)} state={{ focusCatalog: true }}>Voltar à primeira página</Link></p>
        ) : null
      ) : (
        <>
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
