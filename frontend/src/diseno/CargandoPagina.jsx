// Mientras llega el código de la página o se lee la sesión.
const CargandoPagina = () => (
  <main className="yt">
    <div className="w lde cargas" role="status" aria-label="Cargando">
      <div className="carga" />
      <div className="carga" />
      <div className="carga" />
    </div>
  </main>
);

export default CargandoPagina;
