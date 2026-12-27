// Nombre, descripción y visibilidad de una lista (crear y editar).
const CamposLista = ({ lista, onCambiar, textoPublica }) => (
  <>
    <label>
      Nombre de la lista
      <input
        maxLength={80}
        value={lista.title}
        placeholder="Mis 5 de acción"
        autoComplete="off"
        onChange={(event) => onCambiar({ ...lista, title: event.target.value })}
      />
    </label>
    <label>
      Descripción
      <textarea
        rows={Math.min(4, lista.description.split("\n").length)}
        maxLength={300}
        value={lista.description}
        placeholder="Opcional"
        autoComplete="off"
        onChange={(event) => onCambiar({ ...lista, description: event.target.value })}
      />
    </label>
    <label className="ck">
      <input
        type="checkbox"
        checked={lista.isPublic}
        onChange={(event) => onCambiar({ ...lista, isPublic: event.target.checked })}
      />
      <u />
      <span>{textoPublica}</span>
    </label>
  </>
);

export default CamposLista;
