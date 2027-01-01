import {
  useState,
  useEffect,
  useMemo,
  useContext,
  useRef,
  Fragment,
  useLayoutEffect,
} from "react";

import styled, { keyframes } from "styled-components";

import {
  FiHeart,
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiSearch,
  FiShoppingBag,
  FiX,
  FiCheck,
} from "react-icons/fi";

import { useNavigate, useLocation, useNavigationType } from "react-router-dom";
import { ThemeContext } from "../../Utils/Context";
import Boutonsfavoris from "../../components/Boutonsfavoris";

/* =========================================================
   CONFIGURATION
========================================================= */

const API_URL = import.meta.env.VITE_API_URL || "";

const media = (url) => {
  if (!url || typeof url !== "string") return "";
  if (/^https?:\/\//i.test(url)) return url;

  return `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const genreOf = (genre) =>
  String(genre || "")
    .toLowerCase()
    .trim();

const VALID_CATEGORIES = ["tout", "haut", "bas", "robe", "chaussure"];

const VALID_COLLECTIONS = ["all", "new", "promo"];

/* =========================================================
   ANIMATIONS
========================================================= */

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

const shimmer = keyframes`
  0% { background-position: -500px 0; }
  100% { background-position: 500px 0; }
`;

/* =========================================================
   PAGE
========================================================= */

const PageWrapper = styled.main`
  min-height: 100vh;
  background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#fff")};
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
  overflow-x: hidden;
`;

/* =========================================================
   HEADER COLLECTION
========================================================= */

const CollectionHeader = styled.header`
  position: sticky;
  z-index: 90;
  width: 100%;
  min-height: 58px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 0 5%;
  background: ${({ $isdark }) =>
    $isdark ? "rgba(10,10,10,.96)" : "rgba(255,255,255,.96)"};
  backdrop-filter: blur(16px);
  border-bottom: 1px solid
    ${({ $isdark }) => ($isdark ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.07)")};

  @media (max-width: 600px) {
    min-height: 48px;
    padding: 0 13px;
    gap: 8px;
  }
`;

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 27px;

  button {
    padding: 5px 0;
    border: none;
    background: transparent;
    color: inherit;
    font-size: 0.66rem;
    font-weight: 400;
    letter-spacing: 0.5px;
    text-underline-offset: 5px;
    white-space: nowrap;
    cursor: pointer;
    transition: opacity 0.2s ease;

    &:hover {
      text-decoration: underline;
      opacity: 0.65;
    }

    &[aria-pressed="true"] {
      text-decoration: underline;
      text-underline-offset: 5px;
    }
  }

  @media (max-width: 600px) {
    gap: 13px;

    button {
      font-size: 0.56rem;
      letter-spacing: 0;
    }
  }

  @media (max-width: 360px) {
    gap: 9px;

    button {
      font-size: 0.51rem;
    }
  }
`;

const FilterTrigger = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 0;
  border: none;
  background: transparent;
  color: inherit;
  font-size: 0.67rem;
  font-weight: 400;
  letter-spacing: 0.5px;
  text-decoration: underline;
  text-underline-offset: 5px;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    opacity: 0.55;
  }

  @media (max-width: 600px) {
    font-size: 0.57rem;
  }
`;

/* =========================================================
   GRANDE VIDÉO
========================================================= */

const VideoHero = styled.section`
  position: relative;
  width: 100%;
  height: min(78vh, 780px);
  min-height: 360px;
  overflow: hidden;
  background: #111;

  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  @media (max-width: 600px) {
    height: 66vh;
    min-height: 420px;
  }
`;

const VideoFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $isdark }) => ($isdark ? "#171717" : "#eee")};
  color: ${({ $isdark }) => ($isdark ? "#aaa" : "#777")};
  font-size: 0.7rem;
  letter-spacing: 1px;
  text-transform: uppercase;
`;

/* =========================================================
   BARRE DE COLLECTION
========================================================= */

const CollectionInfo = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 22px 4% 16px;
  border-bottom: 1px solid
    ${({ $isdark }) => ($isdark ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.08)")};

  @media (max-width: 600px) {
    padding: 16px 13px 12px;
  }
`;

const CollectionTitle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  strong {
    font-size: 0.78rem;
    font-weight: 500;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  span {
    font-size: 0.59rem;
    opacity: 0.48;
    letter-spacing: 0.3px;
  }
`;

const ResultCount = styled.span`
  font-size: 0.6rem;
  opacity: 0.55;
`;

/* =========================================================
   GRILLE PRODUITS
========================================================= */

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: 1px;
  row-gap: 0;
  background: ${({ $isdark }) =>
    $isdark ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.08)"};
  animation: ${fadeIn} 0.5s ease;

  @media (max-width: 1000px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 700px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const ProductCard = styled.article`
  min-width: 0;
  padding: 0 0 13px;
  cursor: pointer;
  background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#fff")};
  animation: ${fadeUp} 0.45s ease both;

  &:hover .product-image {
    transform: scale(1.035);
  }
`;

const ImageWrapper = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: ${({ $isdark }) => ($isdark ? "#171717" : "#f4f4f2")};
`;

const ProductImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: ${({ $active }) => ($active ? 1 : 0)};
  transition:
    opacity 0.4s ease,
    transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
`;

const Badge = styled.div`
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 5;
  color: #111;
  font-size: 0.54rem;
  font-weight: 500;
  letter-spacing: 1px;
  text-transform: uppercase;
  writing-mode: vertical-rl;

  @media (max-width: 480px) {
    top: 7px;
    left: 7px;
    font-size: 0.46rem;
  }
`;

const DiscountBadge = styled.div`
  position: absolute;
  left: 9px;
  bottom: 9px;
  z-index: 3;
  padding: 4px 6px;
  background: #a43b32;
  color: white;
  font-size: 0.53rem;
  font-weight: 500;
`;

const CardContent = styled.div`
  padding: 10px 9px 0;

  @media (max-width: 480px) {
    padding: 8px 7px 0;
  }
`;

const ProductTop = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 6px;
`;

const ProductTitle = styled.h2`
  margin: 0;
  font-size: 0.72rem;
  line-height: 1.4;
  font-weight: 400;
  letter-spacing: 0.1px;

  @media (max-width: 480px) {
    font-size: 0.64rem;
  }
`;

const Gadget = styled.span`
  flex-shrink: 0;
  font-size: 0.48rem;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  opacity: 0.6;

  @media (max-width: 480px) {
    display: none;
  }
`;

const PriceRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 5px;
`;

const ProductPrice = styled.span`
  font-size: 0.68rem;
  font-weight: 500;

  @media (max-width: 480px) {
    font-size: 0.63rem;
  }
`;

const OldPrice = styled.span`
  font-size: 0.59rem;
  text-decoration: line-through;
  opacity: 0.42;
`;

const Validation = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 5px;
  font-size: 0.53rem;
  font-weight: 400;
  color: ${({ $disponible }) => ($disponible ? "#39815b" : "#b04439")};

  svg {
    width: 10px;
    height: 10px;
  }
`;

/* =========================================================
   GRANDE IMAGE ÉDITORIALE
========================================================= */

const EditorialImage = styled.section`
  position: relative;
  width: 100%;
  overflow: hidden;
  background: ${({ $isdark }) => ($isdark ? "#171717" : "#eee")};

  img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
  }
`;

const EditorialCaption = styled.div`
  position: absolute;
  left: 5%;
  bottom: 7%;
  color: white;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);

  span {
    display: block;
    margin-bottom: 8px;
    font-size: 0.58rem;
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  strong {
    display: block;
    font-size: clamp(1.3rem, 4vw, 3rem);
    font-weight: 400;
    letter-spacing: -1px;
    text-transform: uppercase;
  }
`;

/* =========================================================
   FILTRES
========================================================= */

const FilterBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  justify-content: flex-end;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
`;

const FilterPanel = styled.div`
  width: min(420px, 100%);
  height: 100%;
  display: flex;
  padding: 60px;
  flex-direction: column;
  background: ${({ $isdark }) => ($isdark ? "#141414" : "#fff")};
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
  animation: ${fadeIn} 0.25s ease;

  @media (max-width: 600px) {
    width: 100%;
  }
`;

const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 22px;
  border-bottom: 1px solid
    ${({ $isdark }) => ($isdark ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.08)")};

  span {
    display: block;
    font-size: 0.57rem;
    letter-spacing: 1.5px;
    opacity: 0.5;
    margin-bottom: 5px;
  }

  strong {
    font-size: 0.95rem;
    font-weight: 500;
  }
`;

const CloseButton = styled.button`
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 17px;
`;

const PanelBody = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 22px;

  &::-webkit-scrollbar {
    width: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #aaa;
  }
`;

const SectionLabel = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 0.62rem;
  font-weight: 500;
  letter-spacing: 0.8px;
  text-transform: uppercase;

  span:last-child {
    opacity: 0.4;
  }
`;

const SearchBox = styled.div`
  position: relative;
  margin-bottom: 28px;

  svg {
    position: absolute;
    top: 50%;
    left: 12px;
    transform: translateY(-50%);
    font-size: 14px;
    opacity: 0.45;
  }

  input {
    width: 100%;
    box-sizing: border-box;
    padding: 12px 35px;
    border: 1px solid
      ${({ $isdark }) =>
        $isdark ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.12)"};
    background: transparent;
    color: inherit;
    outline: none;
    font-size: 16px;
  }
`;

const CategoryList = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 28px;
`;

const CategoryItem = styled.button`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 0;
  border: none;
  border-bottom: 1px solid
    ${({ $isdark }) => ($isdark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.07)")};
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;

  span {
    font-size: 0.76rem;
    font-weight: ${({ $active }) => ($active ? "600" : "400")};
  }

  small {
    font-size: 0.62rem;
    opacity: 0.45;
  }
`;

const SortList = styled.div`
  display: flex;
  flex-direction: column;
`;

const SortOption = styled.button`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 0;
  border: none;
  border-bottom: 1px solid
    ${({ $isdark }) => ($isdark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.07)")};
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;

  span {
    font-size: 0.74rem;
  }

  svg {
    opacity: ${({ $active }) => ($active ? 1 : 0)};
    font-size: 14px;
  }
`;

const PanelFooter = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 10px;
  padding: 16px 22px;
  border-top: 1px solid
    ${({ $isdark }) => ($isdark ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.08)")};
`;

const FooterButton = styled.button`
  padding: 13px 8px;
  border: 1px solid
    ${({ $primary, $isdark }) =>
      $primary ? ($isdark ? "#fff" : "#111") : $isdark ? "#444" : "#ddd"};
  background: ${({ $primary, $isdark }) =>
    $primary ? ($isdark ? "#fff" : "#111") : "transparent"};
  color: ${({ $primary, $isdark }) =>
    $primary ? ($isdark ? "#111" : "#fff") : "inherit"};
  font-size: 0.65rem;
  font-weight: 500;
  letter-spacing: 0.5px;
  cursor: pointer;
`;

/* =========================================================
   FILTRES ACTIFS
========================================================= */

const ActiveFilters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 4%;
`;

const ActiveTag = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#444" : "#ddd")};
  background: transparent;
  color: inherit;
  font-size: 0.59rem;
  cursor: pointer;
`;

/* =========================================================
   EMPTY STATE / LOAD MORE
========================================================= */

const EmptyState = styled.div`
  grid-column: 1 / -1;
  padding: 75px 20px;
  text-align: center;

  svg {
    font-size: 22px;
    opacity: 0.4;
    margin-bottom: 12px;
  }

  h3 {
    font-size: 0.9rem;
    font-weight: 500;
  }

  p {
    font-size: 0.7rem;
    opacity: 0.5;
  }
`;

const LoadMoreWrapper = styled.div`
  display: flex;
  justify-content: center;
  padding: 35px 0;
`;

const LoadMore = styled.button`
  padding: 11px 20px;
  border: 1px solid currentColor;
  background: transparent;
  color: inherit;
  font-size: 0.65rem;
  letter-spacing: 0.7px;
  text-transform: uppercase;
  cursor: pointer;
`;

/* =========================================================
   SKELETON
========================================================= */

const SkeletonGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: ${({ $isdark }) => ($isdark ? "#333" : "#eee")};

  @media (max-width: 700px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const SkeletonCard = styled.div`
  aspect-ratio: 4 / 5;
  background: linear-gradient(
    90deg,
    ${({ $isdark }) => ($isdark ? "#151515" : "#eee")} 0%,
    ${({ $isdark }) => ($isdark ? "#222" : "#f8f8f8")} 50%,
    ${({ $isdark }) => ($isdark ? "#151515" : "#eee")} 100%
  );
  background-size: 500px 100%;
  animation: ${shimmer} 1.3s infinite linear;
`;

/* =========================================================
   LOGIN MODAL
========================================================= */

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: ${({ $show }) => ($show ? "flex" : "none")};
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(8px);
`;

const ModalContent = styled.div`
  position: relative;
  width: min(390px, 100%);
  padding: 35px 25px;
  background: ${({ $isdark }) => ($isdark ? "#171717" : "#fff")};
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
  text-align: center;

  h2 {
    font-size: 1rem;
    font-weight: 500;
  }

  p {
    font-size: 0.72rem;
    line-height: 1.7;
    opacity: 0.6;
  }
`;

const ModalClose = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
`;

const ModalButton = styled.button`
  width: 100%;
  margin-top: 20px;
  padding: 13px;
  border: none;
  background: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
  color: ${({ $isdark }) => ($isdark ? "#111" : "#fff")};
  font-size: 0.7rem;
  cursor: pointer;
`;

const getFemmeStorageKey = (pathname, search) =>
  `numa_femme_state:${pathname}${search}`;

const readFemmeState = (key) => {
  try {
    const saved = sessionStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const saveFemmeState = (key, state) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(state));
  } catch (error) {
    console.warn("Sauvegarde de la liste Femme impossible :", error);
  }
};

/* =========================================================
   COMPOSANT FEMME
========================================================= */

export default function Femme() {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const listStateKey = getFemmeStorageKey(location.pathname, location.search);

  const savedListState = useRef(readFemmeState(listStateKey));
  const initialSearch = useRef(location.search);


  const { theme } = useContext(ThemeContext);
  const $isdark = theme === "light";

  const token = localStorage.getItem("token");

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [imageIndexes, setImageIndexes] = useState({});

  const [filter, setFilter] = useState(
    () => savedListState.current?.filter ?? "tout",
  );

  const [sort, setSort] = useState(
    () => savedListState.current?.sort ?? "default",
  );

  const [search, setSearch] = useState(
    () => savedListState.current?.search ?? "",
  );

  const [collectionView, setCollectionView] = useState(
    () => savedListState.current?.collectionView ?? "all",
  );

  const [limit, setLimit] = useState(() => savedListState.current?.limit ?? 12);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const videoRef = useRef(null);
  const [videoIndex, setVideoIndex] = useState(0);
  const [videoError, setVideoError] = useState(false);

    // Remonte en haut une fois la page affichée (sauf au retour arrière).
  useLayoutEffect(() => {
    if (!loading && navigationType !== "POP") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [loading]);

  useEffect(() => {
    // Ne pas écraser les états restaurés au premier affichage.
    if (initialSearch.current === location.search) {
      return;
    }

    initialSearch.current = location.search;

    const params = new URLSearchParams(location.search);

    const urlCategory = (params.get("categorie") || "tout")
      .toLowerCase()
      .trim();

    const urlCollection = (params.get("collection") || "all")
      .toLowerCase()
      .trim();

    const nextCategory = VALID_CATEGORIES.includes(urlCategory)
      ? urlCategory
      : "tout";

    const nextCollection = VALID_COLLECTIONS.includes(urlCollection)
      ? urlCollection
      : "all";

    setFilter(nextCategory);
    setCollectionView(nextCollection);
    setSort("default");
    setSearch("");
    setLimit(12);
    setShowFilters(false);
  }, [location.search]);

  useEffect(() => {
    saveFemmeState(listStateKey, {
      filter,
      sort,
      search,
      collectionView,
      limit,
    });
  }, [listStateKey, filter, sort, search, collectionView, limit]);

  /* =======================================================
     MISE À JOUR DE L'URL DEPUIS LES FILTRES
  ======================================================= */

  const updateUrlFilters = (category, collection) => {
    const params = new URLSearchParams(location.search);

    params.set("section", "femme");

    if (category && category !== "tout") {
      params.set("categorie", category);
    } else {
      params.delete("categorie");
    }

    if (collection && collection !== "all") {
      params.set("collection", collection);
    } else {
      params.delete("collection");
    }

    const query = params.toString();

    const nextSearch = query ? `?${query}` : "";

// Changement fait par la page : ne pas réinitialiser les filtres.
initialSearch.current = nextSearch;

navigate(
  { pathname: location.pathname, search: nextSearch },
  { replace: true, state: { keepScroll: true } },
);
  };

  const changeCategory = (category) => {
    setFilter(category);
    setLimit(12);
    updateUrlFilters(category, collectionView);
  };

  /* =======================================================
     FETCH PRODUITS + VIDÉOS
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const requests = await Promise.allSettled([
        fetch(`${API_URL}/api/produits`).then((r) => {
          if (!r.ok) throw new Error("Erreur chargement produits");
          return r.json();
        }),

        fetch(`${API_URL}/api/videos/produits`).then((r) => {
          if (!r.ok) throw new Error("Erreur chargement vidéos");
          return r.json();
        }),
      ]);

      if (!mounted) return;

      const [p, v] = requests;

      if (p.status === "fulfilled") {
        const data = Array.isArray(p.value) ? p.value : [];

        setAllProducts(data);

        const valid = data.filter(
          (product) =>
            product.images?.length &&
            genreOf(product.genre) === "femme" &&
            !(product.precommande === true && product.disponible === false),
        );

        setProducts(valid);

        const indexes = {};

        valid.forEach((product) => {
          const mainIndex = product.images.findIndex((img) => img.isMain);
          indexes[product._id] = mainIndex >= 0 ? mainIndex : 0;
        });

        setImageIndexes(indexes);
      } else {
        console.error("Erreur chargement produits :", p.reason);
      }

      if (v.status === "fulfilled") {
        const receivedVideos = Array.isArray(v.value?.videos)
          ? v.value.videos.filter((video) => video?.url && video?.produitId)
          : [];

        setVideos(receivedVideos);
      } else {
        console.error("Erreur chargement vidéos :", v.reason);
      }

      setLoading(false);
    };

    load().catch((error) => {
      console.error("Erreur chargement Femme :", error);
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  /* =======================================================
     VIDÉOS FEMME — ASSOCIATION PAR PRODUIT
  ======================================================= */

  const videosByGenre = useMemo(() => {
    return videos
      .map((video) => {
        const id =
          typeof video.produitId === "object"
            ? String(video.produitId?._id || video.produitId?.id || "")
            : String(video.produitId || "");

        const product = allProducts.find((p) => String(p._id) === id);

        if (!product || genreOf(product.genre) !== "femme") {
          return null;
        }

        return {
          ...video,
          produit: product,
          videoUrl: media(video.url),
        };
      })
      .filter((video) => video?.videoUrl);
  }, [videos, allProducts]);

  const activeVideo =
    videosByGenre.length > 0
      ? videosByGenre[videoIndex % videosByGenre.length]
      : null;

  const nextVideo = () => {
    if (videosByGenre.length > 1) {
      setVideoIndex((previous) => (previous + 1) % videosByGenre.length);
    }
  };

  useEffect(() => {
    setVideoIndex(0);
  }, [videosByGenre.length]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !activeVideo) return;

    setVideoError(false);
    video.load();

    video.play().catch((error) => {
      console.warn("Lecture vidéo impossible :", error);
    });
  }, [activeVideo?._id, activeVideo?.videoUrl]);

  /* =======================================================
     SCROLL LOCK FILTRES
  ======================================================= */

  useEffect(() => {
    if (!showFilters) return;

    const scrollY = window.scrollY;
    const pathname = window.location.pathname;
    const body = document.body;
    const html = document.documentElement;

    const previousBodyStyle = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    const previousHtmlOverflow = html.style.overflow;

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setShowFilters(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      Object.assign(body.style, previousBodyStyle);
      html.style.overflow = previousHtmlOverflow;
      if (window.location.pathname === pathname) {
        window.scrollTo(0, scrollY);
      }
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showFilters]);

  /* =======================================================
     STOCK
  ======================================================= */

  const calculStock = (stockParVariation = {}) => {
    return Object.values(stockParVariation).reduce((total, tailles) => {
      return (
        total +
        Object.values(tailles || {}).reduce((v, n) => v + Number(n || 0), 0)
      );
    }, 0);
  };

  /* =======================================================
     FAVORIS
  ======================================================= */

  useEffect(() => {
    if (!token) return;

    fetch(`${API_URL}/api/favorites`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Impossible de charger les favoris");
        }
        return res.json();
      })
      .then((data) => {
        setFavorites(
          Array.isArray(data)
            ? data.map((f) => f.productId?._id).filter(Boolean)
            : [],
        );
      })
      .catch(console.error);
  }, [token]);

  const toggleFavorite = async (id) => {
    if (!token) {
      setShowModal(true);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/favorites/toggle`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: id,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.active) {
          setFavorites((prev) => (prev.includes(id) ? prev : [...prev, id]));
        } else {
          setFavorites((prev) => prev.filter((f) => f !== id));
        }
      }
    } catch (error) {
      console.error("Erreur favoris :", error);
    }
  };

  /* =======================================================
     IMAGE SLIDER
  ======================================================= */

  useEffect(() => {
    if (!products.length) return;

    const interval = setInterval(() => {
      setImageIndexes((prev) => {
        const updated = { ...prev };

        products.forEach((product) => {
          if (!product.images?.length) return;

          updated[product._id] =
            ((prev[product._id] || 0) + 1) % product.images.length;
        });

        return updated;
      });
    }, 3200);

    return () => clearInterval(interval);
  }, [products]);

  /* =======================================================
     COLLECTIONS
  ======================================================= */

  const collectionProducts = useMemo(() => {
    if (collectionView === "new") {
      return products.filter((p) => p.badge === "new");
    }

    if (collectionView === "promo") {
      return products.filter((p) => p.badge === "promo");
    }

    return products;
  }, [products, collectionView]);

  /* =======================================================
     CATÉGORIES FEMME
  ======================================================= */

  const categoryCounts = useMemo(
    () => ({
      tout: collectionProducts.length,

      haut: collectionProducts.filter(
        (p) => p.categorie?.toLowerCase().trim() === "haut",
      ).length,

      bas: collectionProducts.filter(
        (p) => p.categorie?.toLowerCase().trim() === "bas",
      ).length,

      robe: collectionProducts.filter(
        (p) => p.categorie?.toLowerCase().trim() === "robe",
      ).length,

      chaussure: collectionProducts.filter(
        (p) => p.categorie?.toLowerCase().trim() === "chaussure",
      ).length,
    }),
    [collectionProducts],
  );

  const categories = [
    { value: "tout", label: "Toutes les pièces" },
    { value: "haut", label: "Hauts" },
    { value: "bas", label: "Bas" },
    { value: "robe", label: "Robes" },
    { value: "chaussure", label: "Chaussures" },
  ];

  const sortOptions = [
    { value: "default", label: "Ordre par défaut" },
    { value: "asc", label: "Prix croissant" },
    { value: "desc", label: "Prix décroissant" },
  ];

  /* =======================================================
     FILTRES / RECHERCHE / TRI
  ======================================================= */

  const allFilteredProducts = useMemo(() => {
    let filtered =
      filter === "tout"
        ? [...collectionProducts]
        : collectionProducts.filter(
            (p) => p.categorie?.toLowerCase().trim() === filter,
          );

    if (search.trim()) {
      filtered = filtered.filter((p) =>
        p.title?.toLowerCase().includes(search.toLowerCase().trim()),
      );
    }

    if (sort === "asc") {
      filtered.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "desc") {
      filtered.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return filtered;
  }, [collectionProducts, filter, sort, search]);

  const filteredProducts = useMemo(
    () => allFilteredProducts.slice(0, limit),
    [allFilteredProducts, limit],
  );

  /* =======================================================
     NAVIGATION COLLECTIONS
  ======================================================= */

  const changeCollection = (view) => {
    const nextView = VALID_COLLECTIONS.includes(view) ? view : "all";

    setCollectionView(nextView);
    setFilter("tout");
    setSort("default");
    setSearch("");
    setLimit(12);

    updateUrlFilters("tout", nextView);

    setTimeout(() => {
      document.getElementById("toutes-les-pieces")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  const resetFilters = () => {
    setCollectionView("all");
    setFilter("tout");
    setSort("default");
    setSearch("");
    setLimit(12);
    updateUrlFilters("tout", "all");
  };

  /* =======================================================
     IMAGE ÉDITORIALE
  ======================================================= */

  const editorialProduct = products[4] || products[0];

  const editorialImage =
    editorialProduct?.images?.find((img) => img.isMain)?.url ||
    editorialProduct?.images?.[0]?.url;

  /* =======================================================
     HEADER COLLECTION
  ======================================================= */

  const renderCollectionHeader = () => (
    <CollectionHeader $isdark={$isdark}>
      <NavLinks>
        <button
          type="button"
          aria-pressed={collectionView === "new"}
          onClick={() => changeCollection("new")}
        >
          Nouveautés
        </button>

        <button
          type="button"
          aria-pressed={collectionView === "promo"}
          onClick={() => changeCollection("promo")}
        >
          Promotions
        </button>

        <button
          type="button"
          aria-pressed={collectionView === "all"}
          onClick={() => changeCollection("all")}
        >
          Toutes les pièces
        </button>
      </NavLinks>

      <FilterTrigger
        onClick={() => setShowFilters(true)}
        aria-expanded={showFilters}
      >
        Filtrer
      </FilterTrigger>
    </CollectionHeader>
  );

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <PageWrapper $isdark={$isdark} data-scroll-ready="false">
        {renderCollectionHeader()}

        <SkeletonGrid $isdark={$isdark}>
          {Array.from({ length: 8 }).map((_, index) => (
            <SkeletonCard key={index} $isdark={$isdark} />
          ))}
        </SkeletonGrid>
      </PageWrapper>
    );
  }

  /* =======================================================
     AFFICHAGE PRODUIT
  ======================================================= */

  const openProduct = (productId) => {
    saveFemmeState(listStateKey, {
      filter,
      sort,
      search,
      collectionView,
      limit,
    });

    navigate(`/produit/${productId}`);
  };

  const renderProduct = (p, index) => {
    const isFav = favorites.includes(p._id);
    const totalStock = calculStock(p.stockParVariation);

    const prixActuel = Number(p.price);
    const prixAvant = Number(p.prixAvant);

    const hasDiscount =
      p.prixAvant !== null &&
      p.prixAvant !== undefined &&
      Number.isFinite(prixAvant) &&
      Number.isFinite(prixActuel) &&
      prixAvant > prixActuel;

    const reduction = hasDiscount
      ? Math.round(((prixAvant - prixActuel) / prixAvant) * 100)
      : 0;

    return (
      <ProductCard
        key={p._id}
        $isdark={$isdark}
        style={{
          animationDelay: `${Math.min(index * 0.035, 0.3)}s`,
        }}
        onClick={() => openProduct(p._id)}
      >
        <ImageWrapper $isdark={$isdark}>
          {p.images.map((img, imageIndex) => (
            <ProductImage
              className="product-image"
              key={imageIndex}
              src={media(img.url)}
              alt={p.title}
              loading="lazy"
              $active={imageIndexes[p._id] === imageIndex}
            />
          ))}

          {p.badge && <Badge>{p.badge}</Badge>}

          {hasDiscount && <DiscountBadge>-{reduction}%</DiscountBadge>}

          <Boutonsfavoris
            active={isFav}
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(p._id);
            }}
          />
        </ImageWrapper>

        <CardContent>
          <ProductTop>
            <ProductTitle>{p.title}</ProductTitle>
            {p.gadget && <Gadget>{p.gadget}</Gadget>}
          </ProductTop>

          <PriceRow>
            <ProductPrice>
              {prixActuel.toLocaleString("fr-FR")} FCFA
            </ProductPrice>

            {hasDiscount && (
              <OldPrice>{prixAvant.toLocaleString("fr-FR")} FCFA</OldPrice>
            )}
          </PriceRow>

          <Validation $disponible={totalStock > 0}>
            {totalStock > 10 ? (
              <>
                <FiCheckCircle />
                En stock
              </>
            ) : totalStock > 0 ? (
              <>
                <FiAlertCircle />
                Plus que {totalStock}
              </>
            ) : (
              <>
                <FiXCircle />
                Épuisé
              </>
            )}
          </Validation>
        </CardContent>
      </ProductCard>
    );
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <PageWrapper $isdark={$isdark} data-scroll-ready="true">
      {renderCollectionHeader()}

      {/* GRANDE VIDÉO FEMME */}

      <VideoHero>
        {activeVideo && !videoError ? (
          <video
            ref={videoRef}
            key={activeVideo._id}
            src={activeVideo.videoUrl}
            autoPlay
            muted
            playsInline
            loop={videosByGenre.length === 1}
            preload="auto"
            onEnded={nextVideo}
            onCanPlay={() => {
              videoRef.current?.play().catch((error) => {
                console.warn("Lecture vidéo impossible :", error);
              });
            }}
            onError={(e) => {
              console.error(
                "Erreur de lecture vidéo :",
                e.currentTarget.error,
                activeVideo.videoUrl,
              );

              setVideoError(true);
            }}
          />
        ) : (
          <VideoFallback $isdark={$isdark}>Collection Femme</VideoFallback>
        )}
      </VideoHero>

      {/* INFORMATIONS COLLECTION */}

      <CollectionInfo id="nouveautes" $isdark={$isdark}>
        <CollectionTitle>
          <strong>
            {collectionView === "new"
              ? "Nouveautés Femme"
              : collectionView === "promo"
                ? "Promotions Femme"
                : "Collection Femme"}
          </strong>

          <span>Les essentiels de la saison</span>
        </CollectionTitle>

        <ResultCount>{allFilteredProducts.length} pièces</ResultCount>
      </CollectionInfo>

      {/* FILTRES ACTIFS */}

      {(collectionView !== "all" ||
        filter !== "tout" ||
        sort !== "default" ||
        search.trim()) && (
        <ActiveFilters>
          {collectionView !== "all" && (
            <ActiveTag
              $isdark={$isdark}
              onClick={() => changeCollection("all")}
            >
              {collectionView === "new" ? "Nouveautés" : "Promotions"}
              <FiX />
            </ActiveTag>
          )}

          {filter !== "tout" && (
            <ActiveTag $isdark={$isdark} onClick={() => changeCategory("tout")}>
              {categories.find((c) => c.value === filter)?.label}
              <FiX />
            </ActiveTag>
          )}

          {sort !== "default" && (
            <ActiveTag $isdark={$isdark} onClick={() => setSort("default")}>
              {sortOptions.find((s) => s.value === sort)?.label}
              <FiX />
            </ActiveTag>
          )}

          {search.trim() && (
            <ActiveTag $isdark={$isdark} onClick={() => setSearch("")}>
              {search}
              <FiX />
            </ActiveTag>
          )}

          <ActiveTag $isdark={$isdark} onClick={resetFilters}>
            Tout effacer
          </ActiveTag>
        </ActiveFilters>
      )}

      {/* PRODUITS */}

      <div id="toutes-les-pieces">
        <Grid $isdark={$isdark}>
          {filteredProducts.length === 0 ? (
            <EmptyState>
              <FiShoppingBag />
              <h3>Aucune pièce trouvée</h3>
              <p>Essayez une autre catégorie ou une autre recherche.</p>
            </EmptyState>
          ) : (
            filteredProducts.map((p, index) => (
              <Fragment key={p._id}>
                {renderProduct(p, index)}

                {/* GRANDE IMAGE AU MILIEU DE LA COLLECTION */}

                {index === 3 && editorialImage && (
                  <EditorialImage
                    $isdark={$isdark}
                    style={{ gridColumn: "1 / -1" }}
                    onClick={() =>
                      editorialProduct && openProduct(editorialProduct._id)
                    }
                  >
                    <img
                      src={media(editorialImage)}
                      alt={editorialProduct?.title || "Collection Femme"}
                      loading="lazy"
                    />

                    <EditorialCaption>
                      <span>NUMA — Collection Femme</span>
                      <strong>
                        {editorialProduct?.title || "L'art du détail"}
                      </strong>
                    </EditorialCaption>
                  </EditorialImage>
                )}
              </Fragment>
            ))
          )}
        </Grid>
      </div>

      {/* VOIR PLUS */}

      {allFilteredProducts.length > limit && (
        <LoadMoreWrapper>
          <LoadMore onClick={() => setLimit((prev) => prev + 12)}>
            Voir plus
          </LoadMore>
        </LoadMoreWrapper>
      )}

      {/* PANNEAU FILTRES */}

      {showFilters && (
        <FilterBackdrop
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowFilters(false);
            }
          }}
        >
          <FilterPanel
            $isdark={$isdark}
            role="dialog"
            aria-modal="true"
            aria-label="Filtres des produits femme"
          >
            <PanelHeader $isdark={$isdark}>
              <div>
                <span>NUMA / COLLECTION FEMME</span>
                <strong>Filtrer & trier</strong>
              </div>

              <CloseButton
                onClick={() => setShowFilters(false)}
                aria-label="Fermer"
              >
                <FiX />
              </CloseButton>
            </PanelHeader>

            <PanelBody $isdark={$isdark}>
              <SectionLabel>
                <span>Recherche</span>
                <span>01</span>
              </SectionLabel>

              <SearchBox $isdark={$isdark}>
                <FiSearch />

                <input
                  placeholder="Rechercher une pièce..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setLimit(12);
                  }}
                />
              </SearchBox>

              <SectionLabel>
                <span>Catégories</span>
                <span>02</span>
              </SectionLabel>

              <CategoryList>
                {categories.map((category) => (
                  <CategoryItem
                    key={category.value}
                    $active={filter === category.value}
                    $isdark={$isdark}
                    onClick={() => changeCategory(category.value)}
                  >
                    <span>{category.label}</span>
                    <small>{categoryCounts[category.value]} pièces</small>
                  </CategoryItem>
                ))}
              </CategoryList>

              <SectionLabel>
                <span>Trier les produits</span>
                <span>03</span>
              </SectionLabel>

              <SortList>
                {sortOptions.map((option) => (
                  <SortOption
                    key={option.value}
                    $active={sort === option.value}
                    $isdark={$isdark}
                    onClick={() => {
                      setSort(option.value);
                      setLimit(12);
                    }}
                  >
                    <span>{option.label}</span>
                    <FiCheck />
                  </SortOption>
                ))}
              </SortList>
            </PanelBody>

            <PanelFooter $isdark={$isdark}>
              <FooterButton $isdark={$isdark} onClick={resetFilters}>
                Réinitialiser
              </FooterButton>

              <FooterButton
                $primary
                $isdark={$isdark}
                onClick={() => setShowFilters(false)}
              >
                Voir {allFilteredProducts.length} pièces
              </FooterButton>
            </PanelFooter>
          </FilterPanel>
        </FilterBackdrop>
      )}

      {/* MODAL CONNEXION */}

      <ModalOverlay $show={showModal}>
        <ModalContent $isdark={$isdark}>
          <ModalClose onClick={() => setShowModal(false)}>
            <FiX />
          </ModalClose>

          <FiHeart size={24} />

          <h2>Connexion requise</h2>

          <p>
            Connectez-vous à votre compte pour ajouter cette pièce à vos favoris
            et retrouver votre sélection plus tard.
          </p>

          <ModalButton
            $isdark={$isdark}
            onClick={() => {
              setShowModal(false);
              navigate("/login");
            }}
          >
            Se connecter
          </ModalButton>
        </ModalContent>
      </ModalOverlay>
    </PageWrapper>
  );
}
