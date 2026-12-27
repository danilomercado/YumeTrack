import Encabezado from "../../diseno/Encabezado";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import CambiarClave from "./CambiarClave";
import VerificacionDosPasos from "./VerificacionDosPasos";

const SecuritySettings = () => {
  useDocumentTitle("Seguridad");

  return (
    <main className="yt">
      <Encabezado
        kanji="守"
        titulo="Seguridad"
        texto="Protegé tu cuenta con una verificación extra y mantené tu contraseña al día."
        personaje="jotaro"
      />
      <section className="w ml dos">
        <VerificacionDosPasos />
        <CambiarClave />
      </section>
    </main>
  );
};

export default SecuritySettings;
