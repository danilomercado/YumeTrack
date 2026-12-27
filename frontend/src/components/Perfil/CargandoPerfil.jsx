// La cabecera apagada mientras llega el perfil.
const CargandoPerfil = () => (
  <section className="pf" role="status" aria-label="Cargando">
    <div className="w pfw">
      <div className="tilt">
        <div className="tcg carga" />
      </div>
    </div>
  </section>
);

export default CargandoPerfil;
