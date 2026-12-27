import { Navigate, useLocation, useParams } from "react-router-dom";
import CabeceraPerfil from "../../components/Perfil/CabeceraPerfil";
import CargandoPerfil from "../../components/Perfil/CargandoPerfil";
import ProfileStats from "../../components/ProfileStats/ProfileStats";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import useFicha from "../../components/TitleDetailModal/usarFicha";
import { useAuth } from "../../context/AuthContext";
import Aviso from "../../diseno/Aviso";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import esPropio from "../../utils/esPropio";
import miembroDesde from "../../utils/miembroDesde";
import Acciones from "./Acciones";
import Pestanas from "./Pestanas";
import usePerfilPublico from "./usarPerfilPublico";

const SIN_BIO = "Lista pública de anime y manga con puntuaciones, favoritos y reviews.";

const PublicProfile = () => {
  const { username } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  useDocumentTitle(username);

  const propio = esPropio(user, { userName: username });
  // Uno mismo va a su perfil, salvo que haya pedido ver cómo se ve el público.
  const redirigir = propio && !state?.verPropio;
  const { perfil, setPerfil, cargando, error, cargar } = usePerfilPublico(username, redirigir);
  const { abrirFicha, ficha } = useFicha();

  if (redirigir) return <Navigate to="/profile" replace />;

  if (cargando) {
    return (
      <main className="yt">
        <CargandoPerfil />
      </main>
    );
  }
  if (!perfil) {
    return (
      <main className="yt">
        <div className="lde w">
          <Aviso texto={error || "Usuario no encontrado."} onReintentar={error ? cargar : undefined} />
        </div>
      </main>
    );
  }

  const seguir = (isFollowing) =>
    setPerfil((antes) => ({
      ...antes,
      isFollowing,
      followersCount: Math.max(0, (antes.followersCount || 0) + (isFollowing ? 1 : -1)),
    }));

  return (
    <>
      <main className="yt">
        <CabeceraPerfil
          nombre={perfil.userName}
          desde={miembroDesde(perfil.createdAt, "Miembro de YumeTrack")}
          avatarUrl={perfil.avatarUrl}
          acerca={perfil.bio?.trim() || SIN_BIO}
          datos={[
            { valor: perfil.totalTitles, nombre: "Títulos" },
            { valor: perfil.favoritesCount, nombre: "Favoritos" },
            { valor: perfil.followersCount || 0, nombre: "Seguidores" },
            { valor: perfil.followingCount || 0, nombre: "Siguiendo" },
          ]}
        >
          {!propio && <Acciones perfil={perfil} onSeguir={seguir} />}
        </CabeceraPerfil>

        <ProfileStats username={perfil.userName} />

        <Pestanas nombre={perfil.userName} titulos={perfil.titles ?? []} onAbrir={abrirFicha} />
      </main>

      <TitleDetailModal {...ficha} />
    </>
  );
};

export default PublicProfile;
