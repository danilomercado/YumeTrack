import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Cara from "../../diseno/Cara";
import esPropio from "../../utils/esPropio";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import MenuOpciones from "../ReportMenu/MenuOpciones";
import Reacciones from "./Reacciones";

// Un comentario. Lo propio se puede eliminar; lo ajeno, denunciar o bloquear.
// `children` (la caja de respuesta y las respuestas) va debajo.
const Comentario = ({ comentario, onReaccionar, onResponder, onBorrar, onBloqueado, children }) => {
  const { user } = useAuth();
  const [confirmando, setConfirmando] = useState(false);
  const propio = esPropio(user, comentario);

  return (
    <li className="cmt">
      <Cara nombre={comentario.userName} src={comentario.avatarUrl} />
      <div>
        <p>
          <Link to={`/profile/${comentario.userName}`}>
            <b>{comentario.userName}</b>
          </Link>
          <small>{formatRelativeTime(comentario.createdAt)}</small>
        </p>
        <p className="texto">{comentario.content}</p>
        <div className="acc">
          <Reacciones comentario={comentario} onReaccionar={onReaccionar} />
          <button type="button" className="enlace" onClick={onResponder}>
            Responder
          </button>
          {propio && !confirmando && (
            <button type="button" className="enlace" onClick={() => setConfirmando(true)}>
              Eliminar
            </button>
          )}
          {propio && confirmando && (
            <>
              <button type="button" className="enlace" autoFocus onClick={onBorrar}>
                Confirmar
              </button>
              <button type="button" className="enlace" onClick={() => setConfirmando(false)}>
                Cancelar
              </button>
            </>
          )}
          {!propio && (
            <MenuOpciones
              targetType="comment"
              targetId={comentario.id}
              userId={comentario.userId}
              userName={comentario.userName}
              onBloqueado={onBloqueado}
            />
          )}
        </div>
        {children}
      </div>
    </li>
  );
};

export default Comentario;
