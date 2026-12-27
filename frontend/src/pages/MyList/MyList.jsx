import { useRef, useState } from "react";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import useFicha from "../../components/TitleDetailModal/usarFicha";
import Aviso from "../../diseno/Aviso";
import Encabezado from "../../diseno/Encabezado";
import Segmentos from "../../diseno/Segmentos";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import aTitulo from "../../utils/aTitulo";
import { ESTADOS } from "../../utils/estados";
import { cambio } from "./cambios";
import Fila from "./Fila";
import useMiLista from "./usarMiLista";

const FILTROS = [
  { valor: "all", texto: "Todos" },
  ...ESTADOS.map((texto, valor) => ({ valor, texto })),
];

const MyList = () => {
  useDocumentTitle("Mi lista");
  const lista = useMiLista();
  const { abrirFicha, ficha } = useFicha();
  const [filtro, setFiltro] = useState("all");
  const [abierta, setAbierta] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const seccion = useRef(null);

  const guardada = (id) => lista.guardadas.find((fila) => fila.id === id);
  // Se filtra por el estado guardado: la fila no se va mientras se la edita.
  const visibles = lista.filas.filter(
    (fila) => filtro === "all" || Number(guardada(fila.id)?.status) === filtro,
  );

  const guardar = async (fila) => {
    const bien = await lista.guardar(fila);
    if (bien) setAbierta((actual) => (actual === fila.id ? null : actual));
    return bien;
  };

  const confirmarEliminar = async () => {
    const bien = await lista.eliminar(porEliminar);
    setPorEliminar(null);
    // La fila ya no está: el foco va al filtro elegido.
    if (bien) seccion.current?.querySelector('.seg [aria-pressed="true"]')?.focus();
  };

  const contenido = () => {
    if (lista.cargando) {
      return (
        <div className="its" role="status" aria-label="Cargando tu lista">
          {[0, 1, 2].map((i) => (
            <div key={i} className="it carga" />
          ))}
        </div>
      );
    }
    if (lista.error) return <Aviso texto={lista.error} onReintentar={lista.cargar} />;

    return (
      <>
        {!visibles.length && <p className="vac">No tenés títulos en esta vista.</p>}
        <div className="its">
          {visibles.map((fila) => (
            <Fila
              key={fila.id}
              fila={fila}
              abierta={abierta === fila.id}
              hayCambios={cambio(fila, guardada(fila.id))}
              guardando={Boolean(lista.guardando[fila.id])}
              eliminando={Boolean(lista.eliminando[fila.id])}
              onAbrirFicha={(origen) => abrirFicha(aTitulo(fila), origen)}
              onAlternar={() => setAbierta(abierta === fila.id ? null : fila.id)}
              onCambiar={(campo, valor) => lista.cambiar(fila.id, campo, valor)}
              onGuardar={() => guardar(fila)}
              onEliminar={() => setPorEliminar(fila.id)}
            />
          ))}
        </div>
        <div className="btns recargar">
          <button type="button" className="btn gl" onClick={lista.cargar}>
            Recargar
          </button>
        </div>
      </>
    );
  };

  return (
    <>
      <main className="yt">
        <Encabezado
          kanji="記"
          titulo="Mi lista"
          texto="Gestioná tus animes y mangas guardados."
          personaje="thorfinn"
        />
        <section ref={seccion} className="w ml">
          <Segmentos
            etiqueta="Filtrar por estado"
            opciones={FILTROS}
            valor={filtro}
            onCambiar={setFiltro}
          />
          {contenido()}
        </section>
      </main>

      <ConfirmModal
        isOpen={porEliminar !== null}
        title="Eliminar título"
        message="¿Seguro que querés eliminar este título de tu lista?"
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={confirmarEliminar}
        onCancel={() => setPorEliminar(null)}
        isLoading={Boolean(lista.eliminando[porEliminar])}
      />
      <TitleDetailModal {...ficha} />
    </>
  );
};

export default MyList;
