import "./Pagination.css";
import { Link } from "react-router";
import previousIcon from "@fortawesome/fontawesome-free/svgs/solid/angle-left.svg";
import nextIcon from "@fortawesome/fontawesome-free/svgs/solid/angle-right.svg";

export default function Pagination({ page, pageSize, total, query }) {
  const pageCount = Math.ceil(total / pageSize);
  if (pageCount <= 1) return null;

  function pageLink(number) {
    const params = new URLSearchParams(query);
    params.set("pagina", String(number));
    return `?${params.toString()}`;
  }

  const visiblePages = [...new Set([1, pageCount, page - 1, page, page + 1])]
    .filter((number) => number >= 1 && number <= pageCount)
    .sort((a, b) => a - b);

  return (
    <nav className="br-pagination catalog-pagination" aria-label="Paginação de recursos">
      <ul>
        <li>
          {page > 1 ? (
            <Link className="br-button circle" to={pageLink(page - 1)} state={{ focusCatalog: true }} aria-label="Página anterior">
              <img src={previousIcon} alt="" />
            </Link>
          ) : (
            <button className="br-button circle" type="button" disabled aria-label="Página anterior">
              <img src={previousIcon} alt="" />
            </button>
          )}
        </li>
        {visiblePages.map((number, index) => (
          <li key={number}>
            {index > 0 && number - visiblePages[index - 1] > 1 && <span className="pagination-ellipsis" aria-hidden="true">…</span>}
            {number === page ? (
              <span className="page active" aria-current="page" aria-label={`Página ${number}`}>{number}</span>
            ) : (
              <Link className="page" to={pageLink(number)} state={{ focusCatalog: true }} aria-label={`Página ${number}`}>{number}</Link>
            )}
          </li>
        ))}
        <li>
          {page < pageCount ? (
            <Link className="br-button circle" to={pageLink(page + 1)} state={{ focusCatalog: true }} aria-label="Próxima página">
              <img src={nextIcon} alt="" />
            </Link>
          ) : (
            <button className="br-button circle" type="button" disabled aria-label="Próxima página">
              <img src={nextIcon} alt="" />
            </button>
          )}
        </li>
      </ul>
      <span className="pagination-information">Página {page} de {pageCount}</span>
    </nav>
  );
}
