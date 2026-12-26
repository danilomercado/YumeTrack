import { useSyncExternalStore } from "react";
import {
  getServerWakingSnapshot,
  subscribeServerWaking,
} from "../../services/api";

const ServerWakingBanner = () => {
  const isWaking = useSyncExternalStore(
    subscribeServerWaking,
    getServerWakingSnapshot,
  );

  if (!isWaking) return null;

  // Aviso fijo hasta que el servidor responda.
  return (
    <div className="yt">
      <div className="toast glass espera on" role="status">
        Despertando el servidor… el hosting gratuito puede tardar hasta 30
        segundos en responder la primera vez.
      </div>
    </div>
  );
};

export default ServerWakingBanner;
