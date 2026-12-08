import govbrLogo from "../assets/govbr.webp";
import contrastIcon from "@fortawesome/fontawesome-free/svgs/solid/adjust.svg";

export default function SiteHeader() {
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
            <button className="br-button circle small catalog-contrast" type="button" disabled
              aria-label="Alto contraste" title="Alto contraste">
              <span aria-hidden="true" style={{ maskImage: `url("${contrastIcon}")` }} />
            </button>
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
