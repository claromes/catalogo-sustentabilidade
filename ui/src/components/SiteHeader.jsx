import "./SiteHeader.css";
import { useEffect, useState } from "react";
import govbrLogo from "../assets/govbr.webp";
import githubIcon from "@fortawesome/fontawesome-free/svgs/brands/github.svg";
import contrastIcon from "@fortawesome/fontawesome-free/svgs/solid/adjust.svg";

export default function SiteHeader() {
  const [highContrast, setHighContrast] = useState(() => {
    try {
      return localStorage.getItem("highContrast") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", highContrast);
    try {
      localStorage.setItem("highContrast", String(highContrast));
    } catch {
      // The current session remains usable when storage is unavailable.
    }
  }, [highContrast]);

  return (
    <header className="br-header catalog-header">
      <div className="container-lg">
        <div className="header-top py-3">
          <div className="header-logo">
            <a href="https://www.gov.br/pt-br">
              <img src={govbrLogo} alt="gov.br" width="200" height="72" />
            </a>
            <span className="br-divider vertical" aria-hidden="true" />
            <a className="header-sign" href="https://www.gov.br/mcti/pt-br">
              Ministério da Ciência, Tecnologia e Inovação
            </a>
          </div>
          <div className="header-actions catalog-header-actions">
            <a className="catalog-accessibility" href="https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/acessibilidade-digital">
              Acessibilidade
            </a>
            <span className="br-divider vertical" aria-hidden="true" />
            <button className="br-button circle small catalog-contrast" type="button"
              onClick={() => setHighContrast((current) => !current)} aria-pressed={highContrast}
              aria-label={highContrast ? "Desativar alto contraste" : "Ativar alto contraste"}
              title={highContrast ? "Desativar alto contraste" : "Ativar alto contraste"}>
              <span className="catalog-header-icon" aria-hidden="true" style={{ maskImage: `url("${contrastIcon}")` }} />
            </button>
            <a className="br-button circle small catalog-github"
              href="https://github.com/claromes/catalogo-sustentabilidade" target="_blank" rel="noopener noreferrer"
              aria-label="Repositório no GitHub (abre em nova aba)" title="Repositório no GitHub">
              <span className="catalog-header-icon" aria-hidden="true" style={{ maskImage: `url("${githubIcon}")` }} />
            </a>
          </div>
        </div>
        <div className="header-bottom my-3">
          <div className="header-menu">
            <div className="header-info">
              <div className="header-title">Instituto Brasileiro de Informação em Ciência e Tecnologia</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
