import Panel from "../../diseno/Panel";

const nada = () => {};

const ConfirmModal = ({
  isOpen,
  title = "Confirmar acción",
  message = "¿Estás seguro?",
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  onCancel,
  isLoading = false,
}) => (
  // Con el pedido en curso no se puede salir.
  <Panel abierto={isOpen} variante="segs" titulo={title} onCerrar={isLoading ? nada : onCancel}>
    <p className="nota">{message}</p>
    <div className="btns">
      <button type="button" className="btn red" disabled={isLoading} onClick={onConfirm}>
        {isLoading ? "Eliminando..." : confirmText}
      </button>
      <button type="button" className="btn gl" disabled={isLoading} onClick={onCancel}>
        {cancelText}
      </button>
    </div>
  </Panel>
);

export default ConfirmModal;
