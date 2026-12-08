import "./SiteFooter.css";
import govbrLogo from "../assets/govbr.webp";
import accessInformationLogo from "../assets/access-information.png";
import { footerLinks } from "./footerLinks.js";

export default function SiteFooter() {
  return (
    <footer className="br-footer site-footer">
      <div className="container-lg site-footer-container">
        <div className="site-footer-logo">
          <img src={govbrLogo} alt="Portal gov.br" width="100" height="36" />
        </div>
        <nav aria-label="Mapa do site">
          <div className="site-footer-links">
            {footerLinks.map((group) => (
              <section className="site-footer-group" key={group.url} aria-label={group.label}>
                <a className="site-footer-heading" href={group.url}>{group.label}</a>
                {group.children.length > 0 && (
                  <ul>
                    {group.children.map((item) => (
                      <li key={item.url}><a href={item.url}>{item.label}</a></li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </nav>
        <div className="site-footer-access">
          <a href="https://www.gov.br/acessoainformacao">
            <img src={accessInformationLogo} alt="Acesso à informação" />
          </a>
        </div>
        <div className="site-footer-info">
          O conteúdo do portal Ibict está publicado sob a licença{" "}
          <a href="https://creativecommons.org/licenses/by-nd/3.0/deed.pt_BR">
            Creative Commons Atribuição-SemDerivações 3.0 Não Adaptada
          </a>.
        </div>
      </div>
    </footer>
  );
}
