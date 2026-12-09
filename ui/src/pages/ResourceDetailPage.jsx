import "./ResourceDetailPage.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import externalLinkIcon from "@fortawesome/fontawesome-free/svgs/solid/external-link-alt.svg";
import Breadcrumb from "../components/Breadcrumb.jsx";
import LoadingIndicator from "../components/LoadingIndicator.jsx";
import TopicTag from "../components/TopicTag.jsx";
import { fetchResource } from "../api/resources.js";
import { formatLabels } from "../resourceLabels.js";

export default function ResourceDetailPage() {
  const { id } = useParams();
  return <ResourceDetail key={id} id={id} />;
}

function ResourceDetail({ id }) {
  const [resource, setResource] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const headingRef = useRef(null);
  const heading = resource?.titulo ?? "Detalhe do recurso";

  useLayoutEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    const catalogTitle = document.title;
    document.title = `${heading} | ${catalogTitle}`;
    return () => { document.title = catalogTitle; };
  }, [heading]);

  useEffect(() => {
    const controller = new AbortController();
    fetchResource(id, controller.signal)
      .then(setResource)
      .catch((error) => {
        if (controller.signal.aborted) return;
        setErrorMessage(error instanceof TypeError
          ? "Não foi possível carregar o recurso. Verifique a conexão e tente novamente."
          : error.message);
      });
    return () => controller.abort();
  }, [id]);

  return (
    <main className="container-lg catalog">
      <Breadcrumb currentPage={heading} />
      <h1 ref={headingRef} tabIndex={-1}>{heading}</h1>
      {errorMessage ? (
        <div className="br-message danger" role="alert"><div className="content">{errorMessage}</div></div>
      ) : !resource ? (
        <LoadingIndicator />
      ) : (
        <article>
          <p>{resource.descricao}</p>
          <dl>
            <dt>Tema</dt>
            <dd><TopicTag topic={resource.tema} /></dd>
            <dt>Formato</dt>
            <dd>{formatLabels[resource.formato] ?? resource.formato}</dd>
            <dt>Faixa etária sugerida</dt>
            <dd>{resource.idade_min} a {resource.idade_max} anos</dd>
            <dt>Licença</dt>
            <dd>{resource.licenca}</dd>
          </dl>
          <a href={resource.link} target="_blank" rel="noopener noreferrer"
            aria-label="Acessar o material original (abre em nova aba)">
            Acessar o material original{" "}
            <span className="external-link-icon" aria-hidden="true"
              style={{ maskImage: `url("${externalLinkIcon}")` }} />
          </a>
        </article>
      )}
    </main>
  );
}
