import Escenario from "./Escenario";

// Escena a pantalla completa, sin personajes, con un texto y su acción.
const PantallaTorii = ({ titulo, texto, children }) => (
  <main className="yt">
    <section className="sola">
      <Escenario />
      <div className="w">
        <h1>{titulo}</h1>
        <p>{texto}</p>
        {children}
      </div>
    </section>
  </main>
);

export default PantallaTorii;
