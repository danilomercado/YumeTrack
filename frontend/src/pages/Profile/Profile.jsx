import { useEffect, useMemo, useState } from "react";
import AvatarPicker from "../../components/AvatarPicker/AvatarPicker";
import UserAvatar from "../../components/UserAvatar/UserAvatar";
import ProfileStats from "../../components/ProfileStats/ProfileStats";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getUserTitlesRequest } from "../../services/userTitleService";
import {
  getFollowersRequest,
  getFollowingRequest,
  getMyProfileRequest,
  updateMyProfileRequest,
} from "../../services/userService";
import {
  followUserRequest,
  unfollowUserRequest,
} from "../../services/followService";
import FeedCard from "../../components/FeedCard/FeedCard";
import useDocumentTitle from "../../hooks/useDocumentTitle";
const STATUS_LABELS = {
  0: "Planificados",
  1: "En progreso",
  2: "Completados",
  3: "En pausa",
  4: "Abandonados",
};

const Profile = () => {
  useDocumentTitle("Mi perfil");
  const { user, updateUser } = useAuth();

  const [titles, setTitles] = useState([]);
  const [profile, setProfile] = useState(null);
  const [bio, setBio] = useState("");
  const [originalBio, setOriginalBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingBio, setIsSavingBio] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [followModalOpen, setFollowModalOpen] = useState(false);
  const [followModalTitle, setFollowModalTitle] = useState("");
  const [followUsers, setFollowUsers] = useState([]);
  const [followModalLoading, setFollowModalLoading] = useState(false);
  const [followActionLoadingId, setFollowActionLoadingId] = useState(null);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const [titlesData, profileData] = await Promise.all([
          getUserTitlesRequest(),
          getMyProfileRequest(),
        ]);

        setTitles(Array.isArray(titlesData) ? titlesData : []);
        setProfile(profileData);
        setBio(profileData?.bio ?? "");
        setOriginalBio(profileData?.bio ?? "");
        setAvatarUrl(profileData?.avatarUrl ?? null);
      } catch (error) {
        setErrorMessage(error.message || "No se pudo cargar el perfil.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  useEffect(() => {
    if (!successMessage && !errorMessage) return;

    const timeoutId = setTimeout(() => {
      setSuccessMessage("");
      setErrorMessage("");
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [successMessage, errorMessage]);

  const total = titles.length;
  const favorites = titles.filter((t) => t.isFavorite).length;

  const statusCount = titles.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});

  const favoriteTitles = titles.filter((t) => t.isFavorite).slice(0, 6);

  const reviewItems = titles
    .filter((t) => t.notes && t.notes.trim() !== "")
    .slice(0, 6)
    .map((t) => ({
      userTitleId: t.id,
      userName: profile?.userName || user?.userName,
      canonicalTitle: t.canonicalTitle,
      mediaType: t.mediaType,
      review: t.notes,
      posterImageUrl: t.posterImageUrl,
      score: t.score,
      reviewUpdatedAt: null, // no lo tenés en DTO aún
      likesCount: 0,
      isLikedByCurrentUser: false,
    }));

  const safeCreatedAt = useMemo(() => {
    if (!profile?.createdAt) return null;
    const date = new Date(profile.createdAt);
    return Number.isNaN(date.getTime()) ? null : date;
  }, [profile]);

  const hasBioChanges = bio.trim() !== originalBio.trim();

  const handleSaveBio = async () => {
    try {
      setIsSavingBio(true);
      setErrorMessage("");
      setSuccessMessage("");

      const payload = {
        bio: bio.trim().length > 0 ? bio.trim() : null,
        avatarUrl,
      };

      const response = await updateMyProfileRequest(payload);

      const updatedBio = response?.bio ?? "";
      setBio(updatedBio);
      setOriginalBio(updatedBio);
      setSuccessMessage("Biografía actualizada correctamente.");
    } catch (error) {
      setErrorMessage(error.message || "No se pudo actualizar la biografía.");
    } finally {
      setIsSavingBio(false);
    }
  };
  const handleSelectAvatar = async (nextAvatarUrl) => {
    try {
      setIsSavingAvatar(true);
      setErrorMessage("");
      setSuccessMessage("");

      // Se manda la bio ya guardada: lo que se está tipeando sin guardar no se toca.
      const response = await updateMyProfileRequest({
        bio: originalBio.trim().length > 0 ? originalBio.trim() : null,
        avatarUrl: nextAvatarUrl,
      });

      setAvatarUrl(response?.avatarUrl ?? null);
      updateUser({ avatarUrl: response?.avatarUrl ?? null });
      setAvatarPickerOpen(false);
      setSuccessMessage("Foto de perfil actualizada.");
    } catch (error) {
      setErrorMessage(error.message || "No se pudo actualizar la foto.");
    } finally {
      setIsSavingAvatar(false);
    }
  };

  const loadFollowers = async () => {
    try {
      setFollowModalTitle("Seguidores");
      setFollowModalOpen(true);
      setFollowModalLoading(true);

      const data = await getFollowersRequest();
      setFollowUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      setErrorMessage(error.message || "No se pudieron cargar los seguidores.");
      setFollowUsers([]);
    } finally {
      setFollowModalLoading(false);
    }
  };

  const loadFollowing = async () => {
    try {
      setFollowModalTitle("Siguiendo");
      setFollowModalOpen(true);
      setFollowModalLoading(true);

      const data = await getFollowingRequest();
      setFollowUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      setErrorMessage(
        error.message || "No se pudieron cargar los usuarios seguidos.",
      );
      setFollowUsers([]);
    } finally {
      setFollowModalLoading(false);
    }
  };

  const handleToggleFollowUser = async (targetUserId) => {
    if (!targetUserId || followActionLoadingId) return;

    const targetUser = followUsers.find((u) => u.id === targetUserId);
    if (!targetUser) return;

    try {
      setFollowActionLoadingId(targetUserId);
      setErrorMessage("");

      if (targetUser.isFollowing) {
        await unfollowUserRequest(targetUserId);

        setFollowUsers((prev) =>
          prev.map((u) =>
            u.id === targetUserId ? { ...u, isFollowing: false } : u,
          ),
        );

        setProfile((prev) =>
          prev
            ? {
                ...prev,
                followingCount: Math.max(0, (prev.followingCount || 0) - 1),
              }
            : prev,
        );
      } else {
        await followUserRequest(targetUserId);

        setFollowUsers((prev) =>
          prev.map((u) =>
            u.id === targetUserId ? { ...u, isFollowing: true } : u,
          ),
        );

        setProfile((prev) =>
          prev
            ? {
                ...prev,
                followingCount: (prev.followingCount || 0) + 1,
              }
            : prev,
        );
      }
    } catch (error) {
      const message = error.message || "No se pudo actualizar el follow.";

      // Si el backend dice que ya lo seguís, corregimos el estado local
      if (message.toLowerCase().includes("ya estás siguiendo")) {
        setFollowUsers((prev) =>
          prev.map((u) =>
            u.id === targetUserId ? { ...u, isFollowing: true } : u,
          ),
        );

        setErrorMessage("");
      }
      // Si el backend dice que no existe el follow al dejar de seguir,
      // también corregimos el estado local
      else if (
        message.toLowerCase().includes("no encontrado") ||
        message.toLowerCase().includes("no existe")
      ) {
        setFollowUsers((prev) =>
          prev.map((u) =>
            u.id === targetUserId ? { ...u, isFollowing: false } : u,
          ),
        );

        setErrorMessage("");
      } else {
        setErrorMessage(message);
      }
    } finally {
      setFollowActionLoadingId(null);
    }
  };

  if (isLoading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 text-ink">
        <div className="animate-pulse rounded-2xl bg-mist p-8">
          <div className="mb-3 h-4 w-36 rounded bg-ink/10" />
          <div className="h-3 w-24 rounded bg-ink/10" />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 text-ink">
      {successMessage && (
        <div className="mb-6 rounded-xl bg-green-100 px-4 py-3 text-sm text-green-800">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800">
          {errorMessage}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl bg-white border-[3px] border-ink">
        <div className="h-28 bg-accent/25" />
        <div className="relative px-6 pb-8">
          <div className="-mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setAvatarPickerOpen(true)}
                aria-label="Cambiar foto de perfil"
                className="group relative shrink-0 rounded-full"
              >
                <UserAvatar
                  name={profile?.userName || user?.userName || "U"}
                  src={avatarUrl}
                  size="h-20 w-20"
                  text="text-3xl"
                />
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-white/80 text-[12px] font-bold text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  Cambiar
                </span>
              </button>

              <div>
                <h1 className="mt-1 text-3xl md:text-4xl">
                  {profile?.userName || user?.userName || "Usuario"}
                </h1>

                <p className="mt-1 text-sm text-ink-soft">
                  {safeCreatedAt
                    ? `Miembro desde ${safeCreatedAt.toLocaleDateString()}`
                    : profile?.email || user?.email || "Perfil de YumeTrack"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <ProfileStat label="Títulos" value={total} />
              <ProfileStat label="Favoritos" value={favorites} />
              <ProfileStat
                label="Seguidores"
                value={profile?.followersCount || 0}
                onClick={loadFollowers}
              />
              <ProfileStat
                label="Siguiendo"
                value={profile?.followingCount || 0}
                onClick={loadFollowing}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {/* <Link
              to={`/profile/${profile?.userName || user?.userName}`}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Ver perfil público
            </Link> */}

            <Link
              to="/my-list"
              className="rounded-xl bg-mist px-4 py-2 text-sm font-medium text-ink transition hover:bg-sun"
            >
              Ir a mi lista
            </Link>
          </div>

          <div className="mt-6 rounded-2xl bg-mist p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="mt-1 text-sm text-ink-soft">
                  Esta bio se muestra en tu perfil público.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSaveBio}
                disabled={isSavingBio || !hasBioChanges}
                className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingBio
                  ? "Guardando..."
                  : hasBioChanges
                    ? "Guardar bio"
                    : "Sin cambios"}
              </button>
            </div>

            <textarea
              rows={4}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              maxLength={300}
              placeholder="Contá algo de vos, tus gustos o qué tipo de anime/manga te gusta..."
              className="w-full rounded-2xl bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-soft"
            />

            <div className="mt-2 flex items-center justify-between text-[13px] text-ink-soft">
              <span>Máximo 300 caracteres</span>
              <span>{bio.length}/300</span>
            </div>
          </div>
        </div>
      </section>

      <ProfileStats username={profile?.userName || user?.userName} />

      <section className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-4 border-[3px] border-ink">
            <div className="mt-4 grid grid-cols-2 gap-3">
              <SmallStat label="Total" value={total} />
              <SmallStat label="Favoritos" value={favorites} />

              {Object.entries(STATUS_LABELS).map(([key, label]) => (
                <SmallStat
                  key={key}
                  label={label}
                  value={statusCount[key] || 0}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 border-[3px] border-ink">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[13px] text-ink-soft">
                {favoriteTitles.length}
              </span>
            </div>

            {favoriteTitles.length === 0 ? (
              <p className="text-sm text-ink-soft">
                Todavía no tenés favoritos.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {favoriteTitles.map((title) => (
                  <div
                    key={title.id}
                    className="overflow-hidden rounded-xl bg-mist"
                  >
                    <img
                      src={title.posterImageUrl}
                      alt={title.canonicalTitle}
                      className="h-32 w-full object-cover"
                    />
                    <div className="p-2">
                      <p className="line-clamp-2 text-sm font-medium">
                        {title.canonicalTitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 border-[3px] border-ink">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="mt-1 text-2xl">Lo que otros ven</h2>
            </div>
            <span className="text-sm text-ink-soft">
              {titles.length} títulos
            </span>
          </div>

          {titles.length === 0 ? (
            <div className="rounded-xl bg-mist p-4 text-ink-soft">
              Todavía no tenés títulos en tu lista.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {titles.slice(0, 6).map((title) => (
                <article
                  key={title.id}
                  className="overflow-hidden rounded-2xl bg-mist"
                >
                  <img
                    src={title.posterImageUrl}
                    alt={title.canonicalTitle}
                    className="h-52 w-full object-cover"
                  />

                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="line-clamp-2 text-sm font-bold">
                        {title.canonicalTitle}
                      </h3>

                      {title.score !== null && title.score !== undefined && (
                        <div className="rounded-xl bg-sun px-2.5 py-1 text-[13px] font-bold text-ink">
                          ★ {title.score}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 text-[13px]">
                      <Badge>{title.mediaType}</Badge>
                      <Badge>
                        {STATUS_LABELS[title.status] || "Sin estado"}
                      </Badge>
                      {title.isFavorite && <Badge strong>Favorito</Badge>}
                    </div>

                    {title.notes && (
                      <p className="line-clamp-3 text-sm text-ink-soft">
                        {title.notes}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="mt-8 rounded-2xl bg-white p-4 border-[3px] border-ink">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="mt-1 text-2xl">Últimas reseñas</h2>
          </div>
        </div>

        {reviewItems.length === 0 ? (
          <div className="rounded-xl bg-mist p-4 text-ink-soft">
            Todavía no escribiste ninguna reseña.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {reviewItems.map((item) => (
              <FeedCard key={item.userTitleId} item={item} />
            ))}
          </div>
        )}
      </section>
      {followModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 px-4">
          <div className="max-h-[80vh] w-full max-w-md overflow-hidden rounded-2xl bg-white border-[3px] border-ink">
            <div className="flex items-center justify-between   px-5 py-4">
              <h3 className="text-lg font-bold text-ink">{followModalTitle}</h3>
              <button
                onClick={() => setFollowModalOpen(false)}
                className="text-ink-soft hover:text-ink"
              >
                ✕
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto p-4">
              {followModalLoading ? (
                <p className="text-ink-soft text-sm">Cargando...</p>
              ) : followUsers.length === 0 ? (
                <p className="text-ink-soft text-sm">No hay usuarios.</p>
              ) : (
                <div className="space-y-3">
                  {followUsers.map((followUser) => {
                    const isOwnUser =
                      followUser.userName?.trim().toLowerCase() ===
                      user?.userName?.trim().toLowerCase();

                    const isLoadingButton =
                      followActionLoadingId === followUser.id;

                    return (
                      <div
                        key={followUser.id}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-mist p-4"
                      >
                        <Link
                          to={`/profile/${followUser.userName}`}
                          onClick={() => setFollowModalOpen(false)}
                          className="min-w-0 flex-1"
                        >
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={followUser.userName}
                              src={followUser.avatarUrl}
                              size="h-10 w-10"
                              text="text-sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink">
                                {followUser.userName}
                              </p>
                              <p className="mt-0.5 truncate text-sm text-ink-soft">
                                {followUser.bio || "Sin biografía"}
                              </p>
                            </div>
                          </div>
                        </Link>

                        {!isOwnUser && (
                          <button
                            onClick={() =>
                              handleToggleFollowUser(followUser.id)
                            }
                            disabled={isLoadingButton}
                            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold ${
                              followUser.isFollowing
                                ? "  bg-mist text-ink"
                                : "bg-accent   text-white"
                            }`}
                          >
                            {isLoadingButton
                              ? "..."
                              : followUser.isFollowing
                                ? "Siguiendo"
                                : "Seguir"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <AvatarPicker
        isOpen={avatarPickerOpen}
        currentAvatar={avatarUrl}
        isSaving={isSavingAvatar}
        onSelect={handleSelectAvatar}
        onClose={() => setAvatarPickerOpen(false)}
      />
    </main>
  );
};

const ProfileStat = ({ label, value, onClick }) => {
  const isClickable = typeof onClick === "function";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!isClickable}
      className={`min-w-[120px] rounded-2xl   bg-white px-4 py-3 text-left  transition ${
        isClickable ? "cursor-pointer  hover:bg-sun" : "cursor-default"
      }`}
    >
      <p className="text-2xl font-black text-ink">{value}</p>
      <p className="text-[13px] text-ink-soft">{label}</p>
    </button>
  );
};

const SmallStat = ({ label, value }) => (
  <div className="rounded-xl bg-mist p-3">
    <p className="text-lg font-bold text-ink">{value}</p>
    <p className="text-[13px] text-ink-soft">{label}</p>
  </div>
);

const Badge = ({ children, strong = false }) => (
  <span
    className={`rounded-full px-2.5 py-1 ${
      strong ? "bg-accent/20 text-accent" : "bg-mist text-ink-soft"
    }`}
  >
    {children}
  </span>
);

export default Profile;
