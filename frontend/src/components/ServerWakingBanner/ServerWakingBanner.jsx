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

  return (
    <div
      role="status"
      className="bg-sakura px-4 py-2 text-center text-[13px] font-bold text-ink"
    >
      Despertando el servidor… el hosting gratuito puede tardar hasta 30
      segundos en responder la primera vez.
    </div>
  );
};

export default ServerWakingBanner;
