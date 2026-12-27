import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import Persona from "../../diseno/Persona";
import { followUserRequest, unfollowUserRequest } from "../../services/followService";
import { getSuggestionsRequest } from "../../services/socialService";

// A quién seguir: personas con lista y seguidores que todavía no seguís.
const SuggestedUsers = () => {
  const { toast } = useToast();
  const [personas, setPersonas] = useState([]);
  const [seguidas, setSeguidas] = useState({});

  useEffect(() => {
    let cancelado = false;

    getSuggestionsRequest()
      .then((datos) => {
        if (!cancelado) setPersonas(Array.isArray(datos) ? datos : []);
      })
      .catch(() => {});

    return () => {
      cancelado = true;
    };
  }, []);

  if (!personas.length) return null;

  const alternar = async (persona) => {
    const antes = Boolean(seguidas[persona.id]);
    setSeguidas((previas) => ({ ...previas, [persona.id]: !antes }));

    try {
      if (antes) {
        await unfollowUserRequest(persona.id);
      } else {
        await followUserRequest(persona.id);
        toast(`Ahora seguís a ${persona.userName}`);
      }
    } catch (error) {
      setSeguidas((previas) => ({ ...previas, [persona.id]: antes }));
      toast(error.message || "No se pudo actualizar", "error");
    }
  };

  return (
    <>
      <h2 className="h3">A quién seguir</h2>
      <ul className="usg">
        {personas.map((persona) => (
          <Persona
            key={persona.id}
            nombre={persona.userName}
            avatarUrl={persona.avatarUrl}
            detalle={`${persona.titlesCount} títulos, ${persona.followersCount} seguidores`}
          >
            <button
              type="button"
              className={`btn fol ${seguidas[persona.id] ? "gl" : "wh"}`}
              aria-pressed={Boolean(seguidas[persona.id])}
              onClick={() => alternar(persona)}
            >
              {seguidas[persona.id] ? "Siguiendo" : "+ Seguir"}
            </button>
          </Persona>
        ))}
      </ul>
    </>
  );
};

export default SuggestedUsers;
