import govbrLogo from "../assets/govbr.webp";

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
              Ministério do Desenvolvimento, Indústria, Comércio e Serviços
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
