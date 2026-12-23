import { currentSeasonLabel } from "../../utils/currentSeason";
import { useEffect, useRef, useState } from "react";
import Clouds from "../../components/Clouds/Clouds";
import { useNavigate } from "react-router-dom";
import SectionHeader from "../../components/SectionHeader/SectionHeader";
import Rail from "../../components/Rail/Rail";
import Spotlight from "../../components/Spotlight/Spotlight";
import TitleCard from "../../components/TitleCard/TitleCard";
import TitleDetailModal from "../../components/TitleDetailModal/TitleDetailModal";
import {
  getTrendingMangaRequest,
  getTrendingTitlesRequest,
  getTitleDetailRequest,
} from "../../services/titleService";
import {
  createUserTitleRequest,
  USER_TITLE_STATUS,
} from "../../services/userTitleService";
import TitleGridSkeleton from "../../components/TitleGridSkeleton/TitleGridSkeleton";
import { useAuth } from "../../context/AuthContext";
import { getGlobalFeedRequest } from "../../services/feedService";
import FeedCard from "../../components/FeedCard/FeedCard";

const TAPE = ["アニメ", "マンガ", "夢", "レビュー", "推し", "今期"];

const Home = () => {
  const animeRef = useRef(null);
  const mangaRef = useRef(null);

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [trendingAnime, setTrendingAnime] = useState([]);
  const [trendingManga, setTrendingManga] = useState([]);

  const [isLoadingAnime, setIsLoadingAnime] = useState(true);
  const [isLoadingManga, setIsLoadingManga] = useState(true);

  const [animeError, setAnimeError] = useState("");
  const [mangaError, setMangaError] = useState("");

  const [selectedTitle, setSelectedTitle] = useState(null);
  const [titleDetail, setTitleDetail] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [feedPreview, setFeedPreview] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(true);

  useEffect(() => {
    const fetchTrendingAnime = async () => {
      try {
        setIsLoadingAnime(true);
        setAnimeError("");

        const data = await getTrendingTitlesRequest(16);
        setTrendingAnime(data);
      } catch (error) {
        console.error("Error cargando trending anime:", error);
        setAnimeError("No se pudieron cargar los animes.");
      } finally {
        setIsLoadingAnime(false);
      }
    };

    const fetchTrendingManga = async () => {
      try {
        setIsLoadingManga(true);
        setMangaError("");

        const data = await getTrendingMangaRequest(10);
        setTrendingManga(data);
      } catch (error) {
        console.error("Error cargando trending manga:", error);
        setMangaError("No se pudieron cargar los mangas.");
      } finally {
        setIsLoadingManga(false);
      }
    };

    fetchTrendingAnime();
    fetchTrendingManga();
  }, []);

  useEffect(() => {
    const loadFeed = async () => {
      try {
        const res = await getGlobalFeedRequest({ page: 1, pageSize: 3 });
        const payload = res?.data;

        const items = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.items)
            ? payload.items
            : [];

        setFeedPreview(items.slice(0, 3));
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingFeed(false);
      }
    };

    loadFeed();

    const intervalId = setInterval(() => {
      if (!document.hidden) loadFeed();
    }, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const handleSelectTitle = async (title) => {
    try {
      setSelectedTitle(title);
      setTitleDetail(null);
      setIsLoadingDetail(true);

      const detail = await getTitleDetailRequest(title.id, title.mediaType);
      setTitleDetail(detail);
    } catch (error) {
      console.error("Error cargando detalle:", error);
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

  // Parallax del hero: solo con mouse y sin "reducir movimiento".
  const handleHeroMove = (event) => {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    if (animeRef.current)
      animeRef.current.style.transform = `translate3d(${x * -26}px, ${y * -14}px, 0)`;
    if (mangaRef.current)
      mangaRef.current.style.transform = `translate3d(${x * 36}px, ${y * -18}px, 0)`;
  };

  const resetHero = () => {
    if (animeRef.current) animeRef.current.style.transform = "";
    if (mangaRef.current) mangaRef.current.style.transform = "";
  };

  return (
    <main className="min-h-dvh overflow-x-clip">
      <h1
        onPointerMove={handleHeroMove}
        onPointerLeave={resetHero}
        className="relative overflow-hidden bg-ink lg:h-[43rem]"
      >
        <span className="cut-left anime-sky relative block h-[23rem] overflow-hidden lg:absolute lg:inset-0 lg:h-auto">
          <Clouds className="absolute bottom-0 left-0 h-[45%] w-full lg:w-[60%]" />
          <span className="anime-title absolute left-5 top-6 z-10 text-6xl leading-tight sm:text-7xl lg:left-[max(2rem,calc(50%-38.75rem))] lg:top-10 lg:text-[clamp(4rem,7.2vw,6.5rem)]">
            Tu anime
          </span>
          <span ref={animeRef} className="parallax absolute inset-0 block">
            <img
              src="/characters/mecanica.webp"
              alt=""
              decoding="async"
              className="absolute -bottom-16 left-[max(1rem,calc(50%-43rem))] hidden w-80 -rotate-6 xl:block"
            />
            <img
              src="/characters/bruja.webp"
              alt=""
              decoding="async"
              fetchPriority="high"
              className="float absolute -right-3 bottom-4 w-80 sm:w-96 lg:bottom-14 lg:left-[calc(50%-28rem)] lg:right-auto lg:w-[29rem]"
            />
          </span>
        </span>{" "}
        <span className="cut-right relative mt-2 block h-[25rem] overflow-hidden bg-white lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
          <span aria-hidden="true" className="focus-lines absolute inset-0" />
          <span ref={mangaRef} className="parallax absolute inset-0 block">
            <img
              src="/characters/corre.webp"
              alt=""
              decoding="async"
              className="absolute -bottom-10 right-0 w-96 max-w-none lg:-bottom-16 lg:left-1/2 lg:right-auto lg:w-[40rem]"
            />
          </span>
          <span className="manga absolute left-5 top-6 bg-white px-2 text-5xl leading-tight sm:text-6xl lg:left-auto lg:right-[max(2rem,calc(50%-38.75rem))] lg:top-10 lg:px-4 lg:text-[clamp(3.5rem,5.7vw,5.25rem)]">
            y tu manga
          </span>
        </span>
      </h1>

      <div className="border-y-8 border-ink bg-sun">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-4 py-6 sm:px-6 lg:px-8">
          <p className="max-w-xl flex-[1_1_20rem] text-lg font-extrabold leading-snug sm:text-xl">
            Descubrí títulos, llevá tu progreso al día y compartí reseñas con
            otros fans.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/catalog")}
              className="min-h-14 bg-ink px-6 text-lg font-extrabold text-white hover:bg-accent"
            >
              Explorar catálogo
            </button>
            <button
              type="button"
              onClick={() => navigate("/search")}
              className="min-h-14 border-4 border-ink bg-white px-5 text-lg font-extrabold hover:bg-mist"
            >
              Buscar títulos
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="overflow-hidden border-b-8 border-ink bg-white py-3"
      >
        <div className="marquee-track flex whitespace-nowrap">
          {Array.from({ length: 6 }).flatMap((_, round) =>
            TAPE.map((word) => (
              <span
                key={`${round}-${word}`}
                className="manga flex items-center gap-8 pr-8 text-2xl"
              >
                {word}
                <span className="h-3 w-3 rotate-45 bg-accent" />
              </span>
            )),
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {!isLoadingAnime && !animeError && (
          <Spotlight titles={trendingAnime} onOpen={handleSelectTitle} />
        )}

        <section className="mt-14 space-y-4">
          <SectionHeader
            title={`Más en emisión, ${currentSeasonLabel()}`}
            kanji="動"
            subtitle="Los animes de la temporada que se están emitiendo ahora, los más vistos primero."
            actionLabel="Ver catálogo"
            onAction={() => navigate("/catalog")}
          />

          {isLoadingAnime ? (
            <TitleGridSkeleton count={10} />
          ) : animeError ? (
            <div className="rounded-2xl bg-red-100 p-4 text-sm text-red-800">
              {animeError}
            </div>
          ) : (
            <Rail>
              {trendingAnime.slice(6).map((title, index) => (
                <div
                  key={`${title.mediaType}-${title.id}`}
                  className="w-36 shrink-0 snap-start sm:w-44"
                >
                  <TitleCard
                    showType={false}
                    title={title}
                    index={index}
                    onClick={() => handleSelectTitle(title)}
                  />
                </div>
              ))}
            </Rail>
          )}
        </section>

        <section className="mt-14 space-y-4">
          <SectionHeader
            title="Manga en publicación"
            manga
            kanji="漫"
            subtitle="Los mangas que siguen publicando capítulos nuevos."
            actionLabel="Ver catálogo"
            onAction={() => navigate("/catalog")}
          />

          {isLoadingManga ? (
            <TitleGridSkeleton count={10} />
          ) : mangaError ? (
            <div className="rounded-2xl bg-red-100 p-4 text-sm text-red-800">
              {mangaError}
            </div>
          ) : (
            <Rail>
              {trendingManga.map((title, index) => (
                <div
                  key={`${title.mediaType}-${title.id}`}
                  className="w-36 shrink-0 snap-start sm:w-44"
                >
                  <TitleCard
                    showType={false}
                    title={title}
                    index={index}
                    onClick={() => handleSelectTitle(title)}
                  />
                </div>
              ))}
            </Rail>
          )}
        </section>
      </div>

      <section className="mt-14 border-y-8 border-ink bg-sakura py-12">
        <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Actividad de la comunidad"
            live
            kanji="声"
            subtitle="Últimas reseñas de usuarios, se actualiza sola"
            actionLabel="Ver feed"
            onAction={() => navigate("/feed")}
          />

          {loadingFeed ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl bg-mist p-4"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-ink/10" />
                    <div className="space-y-2">
                      <div className="h-4 w-24 rounded bg-ink/10" />
                      <div className="h-3 w-16 rounded bg-ink/10" />
                    </div>
                  </div>
                  <div className="h-20 w-full rounded bg-ink/10" />
                </div>
              ))}
            </div>
          ) : feedPreview.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {feedPreview.map((item, index) => (
                <FeedCard key={item.userTitleId} item={item} index={index} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-5 text-sm text-ink-soft border-[3px] border-ink">
              Todavía no hay actividad para mostrar.
            </div>
          )}
        </div>
      </section>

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

export default Home;
