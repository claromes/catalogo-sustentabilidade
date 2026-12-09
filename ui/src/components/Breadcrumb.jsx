import "./Breadcrumb.css";
import { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import nextIcon from "@fortawesome/fontawesome-free/svgs/solid/chevron-right.svg";

export default function Breadcrumb({ currentPage }) {
  const { search } = useLocation();
  const listRef = useRef(null);
  const labels = currentPage ? ["Catálogo", currentPage] : ["Catálogo"];

  useLayoutEffect(() => {
    const list = listRef.current;
    list.scrollLeft = list.scrollWidth;
  }, [currentPage]);

  return (
    <nav className="br-breadcrumb" aria-label="Trilha de navegação">
      <ol className="crumb-list" role="list" ref={listRef}>
        <li className="crumb home">
          <a className="br-button circle" href="https://www.gov.br/ibict/pt-br" aria-label="Página inicial do Ibict">
            <span className="breadcrumb-home-icon" aria-hidden="true" />
          </a>
        </li>
        {labels.map((label, index) => {
          const isCurrent = index === labels.length - 1;
          return (
            <li key={index} className="crumb" data-active={isCurrent ? "active" : undefined}
              aria-current={isCurrent ? "page" : undefined}>
              <img className="icon" src={nextIcon} width="10" height="12" alt="" />
              {isCurrent ? <span title={label}>{label}</span> : (
                <Link to={{ pathname: "/", search }} state={{ focusCatalog: true }}>{label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
