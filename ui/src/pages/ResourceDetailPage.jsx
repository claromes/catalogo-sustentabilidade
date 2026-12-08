import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { fetchResource } from "../api/resources.js";
import { formatLabels, topicLabels } from "../resourceLabels.js";

export default function ResourceDetailPage() {
  const { id } = useParams();
  const { search } = useLocation();

  return (
    <main className="container-lg catalog">
      <p><Link to={{ pathname: "/", search }}>Voltar ao catálogo</Link></p>
      <ResourceDetail key={id} id={id} />
    </main>
  );
}

function ResourceDetail({ id }) {
  const [resource, setResource] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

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

  if (errorMessage) {
    return <div className="br-message danger" role="alert"><div className="content">{errorMessage}</div></div>;
  }
  if (!resource) {
    return <p role="status">Carregando recurso…</p>;
  }

  return (
    <article>
      <h1>{resource.titulo}</h1>
      <p>{resource.descricao}</p>
      <dl>
        <dt>Tema</dt>
        <dd>{topicLabels[resource.tema] ?? resource.tema}</dd>
        <dt>Formato</dt>
        <dd>{formatLabels[resource.formato] ?? resource.formato}</dd>
        <dt>Faixa etária sugerida</dt>
        <dd>{resource.idade_min} a {resource.idade_max} anos</dd>
        <dt>Licença</dt>
        <dd>{resource.licenca}</dd>
      </dl>
      <a href={resource.link}>Acessar o material original - {resource.titulo}</a>
    </article>
  );
}
