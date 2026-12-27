import { Link } from "react-router-dom";
import { formatRelativeTime } from "../../utils/formatRelativeTime";

const TYPE_LABEL = { review: "Reseña", comment: "Comentario", user: "Usuario" };
const REASON_LABEL = {
  spam: "Spam",
  acoso: "Acoso",
  inapropiado: "Inapropiado",
  spoilers: "Spoilers",
  otro: "Otro",
};

const Denuncia = ({ report, onActuar }) => (
  <li className="us den">
    <p className="est2">
      <b className="activa">{TYPE_LABEL[report.targetType] ?? report.targetType}</b>
      <b>{REASON_LABEL[report.reason] ?? report.reason}</b>
      {report.reportsOnSameTarget > 1 && (
        <b className="varias">{report.reportsOnSameTarget} denuncias</b>
      )}
      <small>
        {formatRelativeTime(report.createdAt)} · por {report.reporterName}
      </small>
    </p>

    <p>
      Autor:{" "}
      {report.ownerName ? (
        <Link to={`/profile/${report.ownerName}`}>{report.ownerName}</Link>
      ) : (
        "el contenido ya no existe"
      )}
    </p>

    {report.preview && <p className="cita">{report.preview}</p>}
    {report.details && <p>Detalle: {report.details}</p>}

    <div className="btns">
      <button type="button" className="btn gl" onClick={() => onActuar(report, "dismiss")}>
        Descartar
      </button>
      {report.targetType !== "user" && report.contentExists && (
        <button type="button" className="btn red" onClick={() => onActuar(report, "remove")}>
          Eliminar contenido
        </button>
      )}
    </div>
  </li>
);

export default Denuncia;
