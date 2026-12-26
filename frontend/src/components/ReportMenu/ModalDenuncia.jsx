import { useState } from "react";
import { createPortal } from "react-dom";
import { useToast } from "../../context/ToastContext";
import { reportRequest } from "../../services/socialService";

const REASONS = [
  ["spam", "Spam o publicidad"],
  ["acoso", "Acoso o insultos"],
  ["inapropiado", "Contenido inapropiado"],
  ["spoilers", "Spoilers sin aviso"],
  ["otro", "Otro motivo"],
];

// Formulario para denunciar. Se monta en `body`, afuera del diseño nuevo.
const ModalDenuncia = ({ targetType, targetId, onCerrar }) => {
  const { toast } = useToast();
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const stop = (event) => event.stopPropagation();

  const submitReport = async (event) => {
    event.preventDefault();

    try {
      setBusy(true);
      const data = await reportRequest({
        targetType,
        targetId,
        reason,
        details,
      });
      toast(data?.message || "Gracias por avisarnos");
      onCerrar();
    } catch (error) {
      toast(error.message || "No se pudo enviar la denuncia", "error");
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className="fade-in fixed inset-0 z-[110] flex items-end justify-center bg-black/75 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCerrar();
      }}
      onClick={stop}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Denunciar"
        onSubmit={submitReport}
        className="pop-in w-full max-w-md rounded-t-[2rem] bg-panel p-6 sm:rounded-[2rem]"
      >
        <h3 className="text-xl text-paper">Denunciar</h3>
        <p className="mt-1 text-sm text-zinc-400">
          Elegí el motivo. Lo revisamos y el otro usuario no se entera de
          quién avisó.
        </p>

        <div className="mt-4 space-y-1">
          {REASONS.map(([value, label]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm ${
                reason === value
                  ? "bg-accent text-paper"
                  : "bg-panel-2 text-zinc-200 hover:bg-white/10"
              }`}
            >
              <input
                type="radio"
                name="reason"
                value={value}
                checked={reason === value}
                onChange={() => setReason(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>

        <textarea
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Detalles (opcional)"
          aria-label="Detalles de la denuncia"
          className="mt-4 w-full rounded-xl bg-ground px-4 py-3 text-sm text-paper"
        />

        <div className="mt-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => onCerrar()}
            className="rounded-full bg-panel-2 px-5 py-2.5 text-sm font-bold text-paper"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-paper disabled:opacity-60"
          >
            {busy ? "Enviando..." : "Enviar denuncia"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
};

export default ModalDenuncia;
