import { useCallback, useEffect, useState } from "react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { useToast } from "../../context/ToastContext";
import {
  dismissReportRequest,
  getAdminReportsRequest,
  removeReportedContentRequest,
} from "../../services/communityService";
import Denuncia from "./Denuncia";

const AdminReports = () => {
  useDocumentTitle("Denuncias");
  const { toast } = useToast();
  const [reports, setReports] = useState(null);
  const [error, setError] = useState("");

  const [sinPermiso, setSinPermiso] = useState(false);

  const cargar = useCallback(() => {
    setReports(null);
    setError("");
    getAdminReportsRequest()
      .then(setReports)
      .catch((err) => {
        const prohibido = err.response?.status === 403;
        setSinPermiso(prohibido);
        setReports([]);
        setError(
          prohibido
            ? "Tu cuenta no tiene permisos de administración."
            : err.message || "No se pudieron cargar las denuncias.",
        );
      });
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const act = async (report, action) => {
    try {
      if (action === "dismiss") await dismissReportRequest(report.id);
      else await removeReportedContentRequest(report.id);

      // Se cierran todas las denuncias sobre el mismo contenido.
      setReports((list) =>
        list.filter(
          (item) =>
            !(
              item.targetType === report.targetType &&
              item.targetId === report.targetId
            ),
        ),
      );
      toast(
        action === "dismiss" ? "Denuncia descartada" : "Contenido eliminado",
      );
    } catch (err) {
      toast(err.message || "No se pudo completar la acción", "error");
    }
  };

  return (
    <main className="yt">
      <section className="w lde">
        <h1>Denuncias</h1>
        <p className="desc">
          Contenido que la comunidad marcó para revisar, de la más antigua a la
          más nueva.
        </p>

        {error ? (
          <div className="vac" role="alert">
            <p>{error}</p>
            {!sinPermiso && (
              <button type="button" className="btn gl" onClick={cargar}>
                Reintentar
              </button>
            )}
          </div>
        ) : reports === null ? (
          <div className="cargas" role="status" aria-label="Cargando">
            <div className="carga" />
            <div className="carga" />
            <div className="carga" />
          </div>
        ) : reports.length === 0 ? (
          <p className="vac">No hay denuncias pendientes. Todo tranquilo.</p>
        ) : (
          <ul className="usl">
            {reports.map((report) => (
              <Denuncia key={report.id} report={report} onActuar={act} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
};

export default AdminReports;
