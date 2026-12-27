import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import Panel from "../../diseno/Panel";
import { reportRequest } from "../../services/socialService";

const REASONS = [
  ["spam", "Spam o publicidad"],
  ["acoso", "Acoso o insultos"],
  ["inapropiado", "Contenido inapropiado"],
  ["spoilers", "Spoilers sin aviso"],
  ["otro", "Otro motivo"],
];

// Formulario para denunciar, en un panel centrado.
const ModalDenuncia = ({ targetType, targetId, onCerrar }) => {
  const { toast } = useToast();
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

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

  return (
    <Panel abierto variante="segs" titulo="Denunciar" onCerrar={onCerrar}>
      <form className="motivos" onSubmit={submitReport}>
        <p className="nota">
          Elegí el motivo. Lo revisamos y el otro usuario no se entera de quién
          avisó.
        </p>

        {REASONS.map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="reason"
              value={value}
              checked={reason === value}
              onChange={() => setReason(value)}
            />
            <span>{label}</span>
          </label>
        ))}

        <textarea
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Detalles (opcional)"
          aria-label="Detalles de la denuncia"
        />

        <div className="btns">
          <button type="button" className="btn gl" onClick={onCerrar}>
            Cancelar
          </button>
          <button type="submit" className="btn red" disabled={busy}>
            {busy ? "Enviando..." : "Enviar denuncia"}
          </button>
        </div>
      </form>
    </Panel>
  );
};

export default ModalDenuncia;
