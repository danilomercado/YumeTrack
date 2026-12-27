import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useToast } from "../../context/ToastContext";
import Campo from "../../diseno/Campo";
import {
  disableMfaRequest,
  enableMfaRequest,
  getMfaStatusRequest,
  setupMfaRequest,
} from "../../services/securityService";
import CodigosRecuperacion from "./CodigosRecuperacion";

const VerificacionDosPasos = () => {
  const { toast } = useToast();
  const [status, setStatus] = useState(null);
  const [setup, setSetup] = useState(null);
  const [qr, setQr] = useState("");
  const [code, setCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState(null);
  const [disabling, setDisabling] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = async () => {
    try {
      setError("");
      setStatus(await getMfaStatusRequest());
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const run = async (action) => {
    setError("");
    setBusy(true);

    try {
      await action();
    } catch (err) {
      setError(err.message || "Algo salió mal.");
    } finally {
      setBusy(false);
    }
  };

  const startSetup = () =>
    run(async () => {
      const data = await setupMfaRequest();
      setQr(
        await QRCode.toDataURL(data.otpAuthUri, {
          width: 220,
          margin: 1,
          color: { dark: "#0b0b0c", light: "#fafafa" },
        }),
      );
      setSetup(data);
    });

  const confirmEnable = (event) => {
    event.preventDefault();
    run(async () => {
      const data = await enableMfaRequest(code);
      setRecoveryCodes(data.recoveryCodes);
      // Ya quedó activada: se muestra así aunque falle el refresco.
      setStatus({ enabled: true, recoveryCodesLeft: data.recoveryCodes.length });
      setSetup(null);
      setCode("");
      toast("Verificación en dos pasos activada");
      await refresh();
    });
  };

  const confirmDisable = (event) => {
    event.preventDefault();
    run(async () => {
      await disableMfaRequest({ password, code });
      setStatus({ enabled: false, recoveryCodesLeft: 0 });
      setDisabling(false);
      setPassword("");
      setCode("");
      toast("Verificación en dos pasos desactivada");
      await refresh();
    });
  };

  return (
    <div>
      <h2 className="h3">Verificación en dos pasos</h2>
      <p>
        Es opcional. Si la activás, además de la contraseña te pedimos un código
        de 6 dígitos de una app como Google Authenticator, Authy o 1Password.
      </p>

      {status && (
        <p className="est2">
          <b className={status.enabled ? "activa" : undefined}>
            {status.enabled ? "Activada" : "Desactivada"}
          </b>
        </p>
      )}

      {!status && !error && (
        <div className="cargas" role="status" aria-label="Cargando">
          <div className="carga" />
        </div>
      )}

      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}

      {!status && error && (
        <button type="button" className="btn gl" onClick={refresh}>
          Reintentar
        </button>
      )}

      {recoveryCodes && (
        <CodigosRecuperacion
          codigos={recoveryCodes}
          onListo={() => setRecoveryCodes(null)}
        />
      )}

      {status && !status.enabled && !setup && !recoveryCodes && (
        <button type="button" className="btn red" onClick={startSetup} disabled={busy}>
          Activar verificación en dos pasos
        </button>
      )}

      {setup && (
        <form className="pasos" onSubmit={confirmEnable}>
          <img
            src={qr}
            alt="Código QR para tu app de autenticación"
            width="220"
            height="220"
          />
          <ol>
            <li>Abrí tu app de autenticación y escaneá el código QR.</li>
            <li>Escribí acá el código de 6 dígitos que te muestra.</li>
          </ol>
          <p>
            ¿No podés escanear? Ingresá esta clave a mano:{" "}
            <code>{setup.secret}</code>
          </p>
          <Campo
            etiqueta="Código de 6 dígitos"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="123456"
          />
          <div className="btns">
            <button type="submit" className="btn red" disabled={busy}>
              Confirmar y activar
            </button>
            <button type="button" className="btn gl" onClick={() => setSetup(null)}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      {status?.enabled && !recoveryCodes && (
        <>
          <p>Te quedan {status.recoveryCodesLeft} códigos de recuperación.</p>

          {!disabling ? (
            <button type="button" className="btn gl" onClick={() => setDisabling(true)}>
              Desactivar
            </button>
          ) : (
            <form className="pasos" onSubmit={confirmDisable}>
              <Campo
                etiqueta="Tu contraseña"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <Campo
                etiqueta="Código de la app o de recuperación"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
              <div className="btns">
                <button type="submit" className="btn red" disabled={busy}>
                  Confirmar
                </button>
                <button type="button" className="btn gl" onClick={() => setDisabling(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
};

export default VerificacionDosPasos;
