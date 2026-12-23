import { useEffect, useMemo, useState } from "react";
import PageBanner from "../../components/PageBanner/PageBanner";
import SectionHeader from "../../components/SectionHeader/SectionHeader";
import TitleGrid from "../../components/TitleGrid/TitleGrid";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import {
  getCatalogTitlesRequest,
  getCatalogMangaRequest,
  getTitleDetailRequest,
} from "../../services/titleService";
import {
  createUserTitleRequest,
  USER_TITLE_STATUS,
} from "../../services/userTitleService";
import {
  getGlobalFeedRequest,
  getFollowingFeedRequest,
} from "../../services/feedService";
import TitleGridSkeleton from "../../components/TitleGridSkeleton/TitleGridSkeleton";
import FeedCard from "../../components/FeedCard/FeedCard";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const PAGE_SIZE = 20;

const TAB_CONFIG = {
  anime: {
    heroSubtitle: "Explorá títulos populares de anime y descubrí algo nuevo.",
    sectionTitle: "Catálogo Anime",
    sectionSubtitle: "Los títulos más populares de Kitsu, de a 20.",
    emptyMessage: "No hay títulos de anime para mostrar.",
    loadError: "No se pudo cargar el catálogo de anime.",
  },
  manga: {
    heroSubtitle: "Explorá mangas populares y agregalos a tu lista.",
    sectionTitle: "Catálogo Manga",
    sectionSubtitle: "Los títulos más populares de Kitsu, de a 20.",
    emptyMessage: "No hay mangas para mostrar.",
    loadError: "No se pudo cargar el catálogo de manga.",
  },
  global: {
    heroSubtitle: "Reseñas recientes de toda la comunidad.",
    sectionTitle: "Feed global",
    sectionSubtitle:
      "Opiniones, scores y reviews públicas de todos los usuarios.",
    emptyMessage: "Todavía no hay reseñas públicas para mostrar.",
    loadError: "No se pudo cargar el feed global.",
  },
  following: {
    heroSubtitle: "Lo último de la gente que seguís.",
    sectionTitle: "Siguiendo",
    sectionSubtitle: "Reseñas recientes de usuarios que seguís.",
    emptyMessage: "Todavía no hay reseñas de usuarios que seguís.",
    loadError: "No se pudo cargar el feed de seguidos.",
  },
};

const Catalog = () => {
  useDocumentTitle("Catálogo");
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("anime");

  const [titles, setTitles] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [feedItems, setFeedItems] = useState([]);

  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [selectedTitle, setSelectedTitle] = useState(null);
  const [titleDetail, setTitleDetail] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const isCatalogTab = activeTab === "anime" || activeTab === "manga";
  const isFeedTab = activeTab === "global" || activeTab === "following";

  const currentTabConfig = useMemo(() => {
    return TAB_CONFIG[activeTab];
  }, [activeTab]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoadingInitial(true);
        setError("");

        if (isCatalogTab) {
          setTitles([]);
          setOffset(0);
          setHasMore(true);
          setFeedItems([]);

          const data =
            activeTab === "manga"
              ? await getCatalogMangaRequest(PAGE_SIZE, 0)
              : await getCatalogTitlesRequest(PAGE_SIZE, 0);

          setTitles(data);
          setOffset(data.length);
          setHasMore(data.length >= PAGE_SIZE);
          return;
        }

        if (isFeedTab) {
          setFeedItems([]);
          setTitles([]);
          setOffset(0);
          setHasMore(false);

          if (activeTab === "following" && !isAuthenticated) {
            setFeedItems([]);
            return;
          }

          const response =
            activeTab === "global"
              ? await getGlobalFeedRequest()
              : await getFollowingFeedRequest();

          // El backend pagina: { items, hasMore }. Se acepta también un array plano.
          const payload = response?.data;
          const data = Array.isArray(payload)
            ? payload
            : (payload?.items ?? []);
          setFeedItems(data);
        }
      } catch (err) {
        console.error("Error cargando vista de catálogo/feed:", err);
        setError(currentTabConfig.loadError);
      } finally {
        setIsLoadingInitial(false);
      }
    };

    fetchInitialData();
  }, [
    activeTab,
    isAuthenticated,
    isCatalogTab,
    isFeedTab,
    currentTabConfig.loadError,
  ]);

  const handleLoadMore = async () => {
    if (!isCatalogTab) return;

    try {
      setIsLoadingMore(true);
      setError("");

      const data =
        activeTab === "manga"
          ? await getCatalogMangaRequest(PAGE_SIZE, offset)
          : await getCatalogTitlesRequest(PAGE_SIZE, offset);

      setTitles((prev) => [...prev, ...data]);
      setOffset((prev) => prev + data.length);

      if (data.length < PAGE_SIZE) {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Error cargando más títulos:", err);
      setError("No se pudieron cargar más títulos.");
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSelectTitle = async (title) => {
    try {
      setSelectedTitle(title);
      setTitleDetail(null);
      setIsLoadingDetail(true);

      const detail = await getTitleDetailRequest(title.id, title.mediaType);
      setTitleDetail(detail);
    } catch (err) {
      console.error("Error cargando detalle:", err);
      setTitleDetail(null);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedTitle(null);
    setTitleDetail(null);
  };

  const handleAddToList = async (title, options = {}) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    await createUserTitleRequest({
      kitsuId: title.id,
      mediaType: title.mediaType?.toLowerCase() || "anime",
      status: options.status ?? USER_TITLE_STATUS.PLANNED,
      isFavorite: options.isFavorite ?? false,
    });
  };

  const renderTabButton = (tabKey, label) => {
    const isActive = activeTab === tabKey;

    return (
      <button
        type="button"
        onClick={() => setActiveTab(tabKey)}
        className={`min-h-11 border-[3px] border-ink px-4 font-extrabold ${
          isActive ? "bg-ink text-white" : "bg-white hover:bg-sun"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <main className="min-h-dvh text-ink">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageBanner
          image="/art/great-wave.jpg"
          kanji="図"
          title="Anime, manga y comunidad"
          subtitle={currentTabConfig.heroSubtitle}
        />

        <section className="space-y-4">
          <SectionHeader
            title={currentTabConfig.sectionTitle}
            subtitle={currentTabConfig.sectionSubtitle}
          />

          <div className="flex flex-wrap gap-3">
            {renderTabButton("anime", "Anime")}
            {renderTabButton("manga", "Manga")}
            {renderTabButton("global", "Feed global")}
            {renderTabButton("following", "Siguiendo")}
          </div>

          {isLoadingInitial ? (
            isCatalogTab ? (
              <TitleGridSkeleton count={10} />
            ) : (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-2xl bg-mist p-4"
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-ink/10" />
                      <div className="space-y-2">
                        <div className="h-4 w-32 rounded bg-ink/10" />
                        <div className="h-3 w-20 rounded bg-ink/10" />
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="h-24 w-16 rounded bg-ink/10" />
                      <div className="flex-1 space-y-3">
                        <div className="h-4 w-40 rounded bg-ink/10" />
                        <div className="h-3 w-16 rounded bg-ink/10" />
                        <div className="h-3 w-full rounded bg-ink/10" />
                        <div className="h-3 w-11/12 rounded bg-ink/10" />
                        <div className="h-3 w-8/12 rounded bg-ink/10" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : error ? (
            <div className="rounded-2xl bg-red-100 p-4 text-sm text-red-800">
              {error}
            </div>
          ) : isCatalogTab ? (
            <>
              {titles.length > 0 ? (
                <TitleGrid titles={titles} onSelectTitle={handleSelectTitle} />
              ) : (
                <div className="rounded-2xl bg-white p-6 text-sm text-ink-soft border-[3px] border-ink">
                  {currentTabConfig.emptyMessage}
                </div>
              )}

              {hasMore && titles.length > 0 ? (
                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isLoadingMore ? "Cargando..." : "Cargar más"}
                  </button>
                </div>
              ) : titles.length > 0 ? (
                <p className="pt-4 text-center text-sm text-ink-soft">
                  No hay más títulos para cargar.
                </p>
              ) : null}
            </>
          ) : activeTab === "following" && !isAuthenticated ? (
            <div className="rounded-2xl bg-white p-6 text-center border-[3px] border-ink">
              <p className="text-sm text-ink-soft">
                Iniciá sesión para ver el feed de usuarios que seguís.
              </p>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="mt-4 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white transition hover:bg-accent-hover"
              >
                Ir a login
              </button>
            </div>
          ) : feedItems.length > 0 ? (
            <div className="mx-auto flex max-w-3xl flex-col gap-4">
              {feedItems.map((item) => (
                <FeedCard key={item.userTitleId} item={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-6 text-sm text-ink-soft border-[3px] border-ink">
              {currentTabConfig.emptyMessage}
            </div>
          )}
        </section>
      </div>

      <TitleDetailModal
        isOpen={!!selectedTitle}
        onClose={handleCloseModal}
        title={titleDetail || selectedTitle}
        isLoading={isLoadingDetail}
        onAdd={handleAddToList}
      />
    </main>
  );
};

export default Catalog;
