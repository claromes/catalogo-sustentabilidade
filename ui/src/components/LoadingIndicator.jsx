import "./LoadingIndicator.css";
export default function LoadingIndicator() {
  return (
    <div className="catalog-loading" role="status" aria-label="Carregando">
      <span className="br-loading" aria-hidden="true" />
    </div>
  );
}
