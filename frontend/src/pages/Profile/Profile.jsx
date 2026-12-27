import { useState } from "react";
import { Link } from "react-router-dom";
import AvatarPicker from "../../components/AvatarPicker/AvatarPicker";
import CabeceraPerfil from "../../components/Perfil/CabeceraPerfil";
import CargandoPerfil from "../../components/Perfil/CargandoPerfil";
import ProfileStats from "../../components/ProfileStats/ProfileStats";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import useFicha from "../../components/TitleDetailModal/usarFicha";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Aviso from "../../diseno/Aviso";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { updateMyProfileRequest } from "../../services/userService";
import miembroDesde from "../../utils/miembroDesde";
import PanelSeguidos from "./PanelSeguidos";
import Pestanas from "./Pestanas";
import usePerfil from "./usarPerfil";
import useSeguidos from "./usarSeguidos";

const Profile = () => {
  useDocumentTitle("Mi perfil");
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const { titulos, perfil, setPerfil, cargando, error, cargar } = usePerfil();
  const { abrirFicha, ficha } = useFicha();
  const seguidos = useSeguidos((delta) =>
    setPerfil((antes) => ({
      ...antes,
      followingCount: Math.max(0, (antes.followingCount || 0) + delta),
    })),
  );
  const [eligiendo, setEligiendo] = useState(false);
  const [guardandoFoto, setGuardandoFoto] = useState(false);

  if (cargando) {
    return (
      <main className="yt">
        <CargandoPerfil />
      </main>
    );
  }
  if (error) {
    return (
      <main className="yt">
        <div className="lde w">
          <Aviso texto={error} onReintentar={cargar} />
        </div>
      </main>
    );
  }

  const nombre = perfil?.userName || user?.userName || "Usuario";
  const avatarUrl = perfil?.avatarUrl ?? null;

  const elegirFoto = async (nueva) => {
    try {
      setGuardandoFoto(true);
      // Se manda la bio ya guardada: lo que se está tipeando sin guardar no se toca.
      const respuesta = await updateMyProfileRequest({
        bio: perfil.bio?.trim() || null,
        avatarUrl: nueva,
      });
      const guardada = respuesta?.avatarUrl ?? null;
      setPerfil((antes) => ({ ...antes, avatarUrl: guardada }));
      updateUser({ avatarUrl: guardada });
      setEligiendo(false);
      toast("Foto de perfil actualizada.");
    } catch (fallo) {
      toast(fallo.message || "No se pudo actualizar la foto.", "error");
    } finally {
      setGuardandoFoto(false);
    }
  };

  const datos = [
    { valor: titulos.length, nombre: "Títulos" },
    { valor: titulos.filter((t) => t.isFavorite).length, nombre: "Favoritos" },
    {
      valor: perfil?.followersCount || 0,
      nombre: "Seguidores",
      onAbrir: () => seguidos.abrir("seguidores"),
    },
    {
      valor: perfil?.followingCount || 0,
      nombre: "Siguiendo",
      onAbrir: () => seguidos.abrir("siguiendo"),
    },
  ];

  return (
    <>
      <main className="yt">
        <CabeceraPerfil
          nombre={nombre}
          desde={miembroDesde(perfil?.createdAt, perfil?.email || user?.email || "Perfil de YumeTrack")}
          avatarUrl={avatarUrl}
          datos={datos}
        >
          <Link to="/my-list" className="btn wh">
            Ir a mi lista
          </Link>
          <button type="button" className="btn bk" onClick={() => setEligiendo(true)}>
            Cambiar foto
          </button>
          {/* Sin `verPropio`, el perfil público de uno mismo vuelve acá. */}
          <Link to={`/profile/${nombre}`} state={{ verPropio: true }} className="btn bk">
            Ver perfil público
          </Link>
        </CabeceraPerfil>

        <ProfileStats username={nombre} />

        <Pestanas
          titulos={titulos}
          perfil={{ ...perfil, userName: nombre }}
          avatarUrl={avatarUrl}
          onAbrir={abrirFicha}
          onBio={(bio) => setPerfil((antes) => ({ ...antes, bio }))}
        />
      </main>

      <PanelSeguidos seguidos={seguidos} propio={user?.userName} />
      <AvatarPicker
        isOpen={eligiendo}
        currentAvatar={avatarUrl}
        isSaving={guardandoFoto}
        onSelect={elegirFoto}
        onClose={() => setEligiendo(false)}
      />
      <TitleDetailModal {...ficha} />
    </>
  );
};

export default Profile;
