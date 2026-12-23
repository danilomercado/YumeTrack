import React, { useEffect, useMemo, useState } from "react";
import PageBanner from "../../components/PageBanner/PageBanner";
import { Link, useNavigate } from "react-router-dom";
import SearchBar from "../../components/SearchBar/SearchBar";
import TitleGrid from "../../components/TitleGrid/TitleGrid";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import { searchTitlesRequest } from "../../services/searchService";
import { getTitleDetailRequest } from "../../services/titleService";
import {
  createUserTitleRequest,
  USER_TITLE_STATUS,
} from "../../services/userTitleService";
import { useAuth } from "../../context/AuthContext";
import { searchUsersRequest } from "../../services/publicService";
import useDocumentTitle from "../../hooks/useDocumentTitle";
const Search = () => {
  useDocumentTitle("Buscar");
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [titles, setTitles] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedTitle, setSelectedTitle] = useState(null);
  const [titleDetail, setTitleDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [addingMap, setAddingMap] = useState({});

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setTitles([]);
      setUsers([]);
      setErrorMessage("");
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const [titlesData, usersData] = await Promise.all([
          searchTitlesRequest(trimmedQuery, { signal: controller.signal }),
          searchUsersRequest(trimmedQuery, { signal: controller.signal }),
        ]);

        setTitles(Array.isArray(titlesData) ? titlesData : []);
        setUsers(Array.isArray(usersData) ? usersData : []);
      } catch (error) {
        if (controller.signal.aborted) return;

        const backendMessage =
          error.message || "No se pudo realizar la búsqueda.";

        setErrorMessage(
          typeof backendMessage === "string"
            ? backendMessage
            : "No se pudo realizar la búsqueda.",
        );

        setTitles([]);
        setUsers([]);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 500);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    if (!successMessage && !errorMessage) return;

    const timeoutId = setTimeout(() => {
      setSuccessMessage("");
      setErrorMessage("");
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [successMessage, errorMessage]);

  const filteredUsers = useMemo(() => {
    const loggedUserName = user?.userName?.trim().toLowerCase();

    if (!loggedUserName) return users;

    return users.filter(
      (searchedUser) =>
        searchedUser.userName?.trim().toLowerCase() !== loggedUserName,
    );
  }, [users, user]);

  const handleOpenDetail = async (item) => {
    try {
      setSelectedTitle(item);
      setTitleDetail(null);
      setIsDetailLoading(true);
      setErrorMessage("");

      const detail = await getTitleDetailRequest(item.id, item.mediaType);
      setTitleDetail(detail);
    } catch (error) {
      console.error("Error al obtener detalle:", error);
      setErrorMessage("No se pudo cargar el detalle del título.");
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setSelectedTitle(null);
    setTitleDetail(null);
  };

  const handleAddToList = async (item, options = {}) => {
    const kitsuId = Number(item?.id);

    if (!kitsuId) {
      throw new Error("No se pudo obtener el id del título.");
    }

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setErrorMessage("");
      setSuccessMessage("");

      setAddingMap((prev) => ({
        ...prev,
        [kitsuId]: true,
      }));

      const response = await createUserTitleRequest({
        kitsuId,
        mediaType: item.mediaType?.toLowerCase() || "anime",
        status: options.status ?? USER_TITLE_STATUS.PLANNED,
        isFavorite: options.isFavorite ?? false,
      });

      setSuccessMessage(response?.message || "Título agregado correctamente.");
      return response;
    } catch (error) {
      const message =
        error.message || "No se pudo agregar el título a tu lista.";

      if (
        message.toLowerCase().includes("already") ||
        message.toLowerCase().includes("existe") ||
        message.toLowerCase().includes("duplic")
      ) {
        setErrorMessage("Ese título ya está en tu lista.");
        throw new Error("Ese título ya está en tu lista.");
      } else {
        setErrorMessage(message);
        throw new Error(message);
      }
    } finally {
      setAddingMap((prev) => ({
        ...prev,
        [kitsuId]: false,
      }));
    }
  };

  const showEmptyState =
    !isLoading &&
    !errorMessage &&
    query.trim() &&
    titles.length === 0 &&
    filteredUsers.length === 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <PageBanner
        image="/art/red-fuji.jpg"
        kanji="探"
        title="Buscar anime, manga o usuarios"
        subtitle="Encontrá personas y títulos para descubrir más dentro de YumeTrack."
      />

      <SearchBar
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      {successMessage && (
        <div className="mt-6 rounded-xl bg-green-100 px-4 py-3 text-sm text-green-800">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mt-6 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800">
          {errorMessage}
        </div>
      )}

      {isLoading && (
        <div className="mt-6 rounded-xl bg-mist px-4 py-3 text-sm text-ink-soft">
          Buscando usuarios y títulos...
        </div>
      )}

      {showEmptyState && (
        <div className="mt-6 rounded-xl bg-mist px-4 py-3 text-sm text-ink-soft">
          No se encontraron resultados.
        </div>
      )}

      {!query.trim() && (
        <div className="mt-6 rounded-xl bg-mist px-4 py-3 text-sm text-ink-soft">
          Escribí el nombre de un anime, manga o usuario para buscar.
        </div>
      )}

      {filteredUsers.length > 0 && (
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl text-ink">Usuarios</h2>
            <span className="text-sm text-ink-soft">
              {filteredUsers.length} resultados
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredUsers.map((searchedUser) => (
              <Link
                key={searchedUser.userName}
                to={`/profile/${searchedUser.userName}`}
                className="rounded-2xl bg-white p-4 transition hover:-translate-y-1 border-[3px] border-ink"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-lg font-bold text-white">
                    {searchedUser.userName?.charAt(0)?.toUpperCase() || "U"}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">
                      {searchedUser.userName}
                    </p>
                    <p className="text-sm text-ink-soft">
                      {searchedUser.totalTitles} títulos en su lista
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {titles.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl text-ink">Anime y manga</h2>
            <span className="text-sm text-ink-soft">
              {titles.length} resultados
            </span>
          </div>

          <TitleGrid titles={titles} onSelectTitle={handleOpenDetail} />
        </section>
      )}

      <TitleDetailModal
        isOpen={!!selectedTitle}
        title={titleDetail || selectedTitle}
        isLoading={isDetailLoading}
        onClose={handleCloseDetail}
        onAdd={handleAddToList}
        isAdding={!!addingMap[Number((titleDetail || selectedTitle)?.id)]}
      />
    </main>
  );
};

export default Search;
