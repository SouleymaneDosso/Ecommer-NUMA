import styled, { keyframes } from "styled-components";
import { FiArrowUpRight } from "react-icons/fi";
import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback, useContext } from "react";
import { useNavigate, useLocation, useNavigationType } from "react-router-dom";
import { ThemeContext} from "../../Utils/Context";
/* =====================================================
   CONFIGURATION
===================================================== */

const API_URL = import.meta.env.VITE_API_URL || "";

const getMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  if (/^https?:\/\//i.test(url)) return url;

  return `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .trim();

const VALID_GENRES = ["tout", "homme", "femme"];

const VALID_CATEGORIES = ["tout", "haut", "bas", "robe", "chaussure"];

const VALID_COLLECTIONS = ["all", "new", "promo"];

const VALID_SORTS = ["default", "asc", "desc"];

/* =====================================================
   ANIMATIONS
===================================================== */

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const reveal = keyframes`
  from {
    opacity: 0;
    transform: scale(1.015);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const shimmer = keyframes`
  from { background-position: -500px 0; }
  to { background-position: 500px 0; }
`;

/* =====================================================
   PAGE
===================================================== */


const Page = styled.main`
  --bg: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#ffffff")};
  --ink: ${({ $isdark }) => ($isdark ? "#f5f5f5" : "#080808")};
  --muted: ${({ $isdark }) => ($isdark ? "#999999" : "#777777")};
  --line: ${({ $isdark }) => ($isdark ? "#292929" : "#dedede")};
  --surface: ${({ $isdark }) => ($isdark ? "#141414" : "#ffffff")};
  --hover: ${({ $isdark }) => ($isdark ? "#252525" : "#f2f2f2")};

  width: 100%;
  min-height: 100vh;
  overflow: hidden;
  background: var(--bg);
  color: var(--ink);
  transition: background 0.3s ease, color 0.3s ease;

  * {
    box-sizing: border-box;
  }

  img,
  video {
    max-width: 100%;
  }

  input,
  select,
  button {
    font-family: inherit;
  }
`;


const Container = styled.div`
  width: 100%;
  margin: 0 auto;
`;

/* =====================================================
   CAMPAIGN HERO
===================================================== */

const Hero = styled.section`
  position: relative;
  width: 100%;
  overflow: hidden;
  background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#fff")};
`;

const HeroTrack = styled.div`
  display: flex;
  width: 100%;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  scroll-behavior: smooth;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const HeroSlide = styled.div`
  flex: 0 0 100%;
  width: 100%;
  scroll-snap-align: start;
  overflow: hidden;
`;

const HeroImage = styled.img`
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
  animation: ${reveal} 1s ease both;
`;

const HeroSignature = styled.div`
  position: absolute;
  left: 5%;
  bottom: 35px;
  z-index: 2;
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#080808")};
  font-size: 9px;
  letter-spacing: 3px;
  text-transform: uppercase;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.3);

  @media (max-width: 700px) {
    bottom: 25px;
    font-size: 8px;
    letter-spacing: 2px;
  }
`;

const HeroProgress = styled.div`
  position: relative;
  width: 100%;
  height: 2px;
  overflow: hidden;
  background: var(--line);
`;

const HeroProgressThumb = styled.div`
  position: absolute;
  top: 0;
  left: ${({ $progress }) => `${$progress}%`};
  width: 22%;
  height: 2px;
  background: var(--ink);
  transition: left 0.12s linear;
`;

/* =====================================================
   INTRO
===================================================== */

const GalleryTop = styled.div`
  padding: 35px 3% 25px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  animation: ${fadeUp} 0.8s ease both;

  @media (max-width: 700px) {
    padding: 25px 3% 18px;
    flex-wrap: wrap;
  }
`;

const GalleryLabel = styled.span`
  color: var(--ink);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 2.5px;
  text-transform: uppercase;
`;

/* =====================================================
   FILTERS
===================================================== */

const Filters = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  padding: 0 3% 25px;

  @media (max-width: 700px) {
    justify-content: flex-start;
    gap: 8px;
    padding: 0 3% 20px;
  }
`;


const FilterSelect = styled.select`
  min-width: 130px;
  max-width: 190px;
  padding: 10px 28px 10px 10px;
  border: 1px solid var(--line);
  border-radius: 0;
  outline: none;
  background: var(--surface);
  color: var(--ink);
  font-size: 9px;
  letter-spacing: 0.7px;
  text-transform: uppercase;
  cursor: pointer;
  color-scheme: ${({ $isdark }) => ($isdark ? "dark" : "light")};

  &:focus {
    border-color: var(--ink);
  }

  option {
    background: var(--surface);
    color: var(--ink);
  }

  @media (max-width: 600px) {
    min-width: 0;
    flex: 1 1 calc(50% - 8px);
    max-width: none;
    font-size: 8px;
  }
`;



const SearchInput = styled.input`
  min-width: 150px;
  max-width: 210px;
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 0;
  outline: none;
  background: var(--surface);
  color: var(--ink);
  font-size: 16px;
  color-scheme: ${({ $isdark }) => ($isdark ? "dark" : "light")};

  &::placeholder {
    color: var(--muted);
  }

  &:focus {
    border-color: var(--ink);
  }

  @media (max-width: 600px) {
    min-width: 100%;
    max-width: none;
    order: 2;
  }
`;



const ResetButton = styled.button`
  padding: 10px 12px;
  border: 1px solid var(--ink);
  background: var(--ink);
  color: var(--bg);
  font-size: 8px;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition: 0.2s;

  &:hover {
    background: var(--bg);
    color: var(--ink);
  }

  @media (max-width: 600px) {
    flex: 1;
  }
`;


const ResultCount = styled.div`
  padding: 0 3% 20px;
  color: #777;
  font-size: 9px;
  letter-spacing: 1px;
  text-transform: uppercase;
`;

/* =====================================================
   PRODUCT GRID
===================================================== */

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: 0;
  row-gap: 0;
  align-items: start;
  width: 100%;
  padding: 0 3% 70px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 0 2% 55px;
  }

  @media (max-width: 600px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 0;
  }
`;

/* =====================================================
   PRODUCT CARD
===================================================== */

const ProductCard = styled.article`
  display: flex;
  flex-direction: column;
  min-width: 0;
  width: 100%;
  cursor: pointer;
  animation: ${fadeUp} 0.7s ease both;

  &:hover .product-image {
    opacity: 0.94;
  }

  &:hover .product-arrow {
    opacity: 1;
    transform: translateY(0);
  }
`;

const ImageArea = styled.div`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
  min-height: 0;
  overflow: hidden;
  background: var(--surface); 
`;

const ProductCarousel = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  scroll-behavior: smooth;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const ProductSlide = styled.div`
  flex: 0 0 100%;
  width: 100%;
  min-width: 100%;
  height: 100%;
  min-height: 0;
  scroll-snap-align: start;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const ProductImage = styled.img`
  display: block;
  flex: 0 0 auto;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  object-position: center;
  transition: opacity 0.4s ease;
  animation: ${reveal} 0.7s ease both;
`;

const Badge = styled.span`
  position: absolute;
  z-index: 3;
  top: 13px;
  left: 13px;
  color: var(--ink);
background: var(--surface);
  font-size: 7px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;

  @media (max-width: 600px) {
    top: 9px;
    left: 8px;
    font-size: 6px;
  }
`;

const ProductArrow = styled.div`
  position: absolute;
  z-index: 4;
  right: 12px;
  top: 12px;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--surface);
  color: var(--ink);
  opacity: 0;
  transform: translateY(6px);
  transition: 0.3s;

  @media (max-width: 700px) {
    display: none;
  }
`;

/* =====================================================
   PRODUCT INFORMATION
===================================================== */

const ProductInfo = styled.div`
  width: 100%;
  padding: 13px 10px 0;

  @media (max-width: 600px) {
    padding: 10px 8px 0;
  }
`;

const ProductTitle = styled.h3`
  color: var(--ink);
  margin: 0 0 10px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(14px, 1.3vw, 19px);
  font-weight: 400;
  line-height: 1.3;

  @media (max-width: 600px) {
    font-size: 13px;
  }
`;

const ProductBottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 9px 0 13px;
`;

const ProductPrice = styled.span`
  color: var(--ink);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.5px;

  @media (max-width: 600px) {
    font-size: 9px;
  }
`;

const Discover = styled.span`
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--muted);
  font-size: 8px;
  letter-spacing: 1.2px;
  text-transform: uppercase;

  @media (max-width: 600px) {
    display: none;
  }
`;

/* =====================================================
   PRODUCT PROGRESS
===================================================== */

const ProductProgress = styled.div`
  position: relative;
  width: 100%;
  height: 2px;
  flex-shrink: 0;
  overflow: hidden;
  background: ${({ $isdark }) => ($isdark ? "#202020" : "#dedede")};
`;


const ProductProgressThumb = styled.div`
  position: absolute;
  top: 0;
  left: ${({ $progress }) => `${$progress}%`};
  width: 25%;
  height: 2px;
  background: var(--ink);
  transition: left 0.12s linear;
`;


/* =====================================================
   EDITORIAL IMAGE
===================================================== */

const EditorialImage = styled.section`
  width: 100%;
  grid-column: 1 / -1;
  overflow: hidden;
 background: var(--bg);
  margin: 0;
`;

const EditorialImageContent = styled.img`
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
`;

/* =====================================================
   VIDEO EDITORIAL
===================================================== */

const VideoSection = styled.section`
  width: 100%;
  grid-column: 1 / -1;
  position: relative;
  overflow: hidden;
  background: var(--bg);
  margin: 0;
`;

const CampaignVideo = styled.video`
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
  object-position: center;
`;

const VideoOverlay = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.05),
    transparent 45%,
    rgba(0, 0, 0, 0.12)
  );
`;

const VideoSignature = styled.div`
  position: absolute;
  left: 4%;
  bottom: 22px;
  z-index: 2;
  color: rgba(255, 255, 255, 0.9);
  font-size: 8px;
  letter-spacing: 2.5px;
  text-transform: uppercase;

  @media (max-width: 600px) {
    bottom: 14px;
    font-size: 7px;
  }
`;

const VideoProgress = styled.div`
  position: relative;
  grid-column: 1 / -1;
  width: 100%;
  height: 3px;
  overflow: hidden;
  background: ${({ $isdark }) => ($isdark ? "#202020" : "#dedede")};
`;

const VideoProgressFill = styled.div`
  width: ${({ $progress }) => `${$progress}%`};
  height: 100%;
  background: ${({ $isdark }) => ($isdark ? "#fff" : "#080808")}; 
  transition: width 0.1s linear;
`;

/* =====================================================
   EMPTY / LOADING
===================================================== */

const EmptyState = styled.div`
  padding: 110px 20px;
  text-align: center;
  border-top: 1px solid ${({ $isdark }) => ($isdark ? "#202020" : "#dedede")};
  border-bottom: 1px solid ${({ $isdark }) => ($isdark ? "#202020" : "#dedede")};

  h2 {
    font-family: Georgia, serif;
    font-size: 34px;
    font-weight: 400;
  }

  p {
    color: var(--muted);
    font-size: 12px;
  }
`;

const SkeletonGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  padding: 0 3%;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 0 2%;
  }

  @media (max-width: 600px) {
    padding: 0;
  }
`;


const Skeleton = styled.div`
  aspect-ratio: 3 / 4;
  background: ${({ $isdark }) =>
    $isdark
      ? "linear-gradient(90deg, #141414, #252525, #141414)"
      : "linear-gradient(90deg, #eee, #fff, #eee)"};
  background-size: 500px 100%;
  animation: ${shimmer} 1.4s infinite linear;
`;


/* =====================================================
   MAIN COMPONENT
===================================================== */

export default function Collection() {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
const themeContext = useContext(ThemeContext);
const theme = themeContext?.theme;
 const $isdark = theme === "light";

  const [products, setProducts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtres
  const [genre, setGenre] = useState("tout");
  const [category, setCategory] = useState("tout");
  const [collection, setCollection] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const [heroProgress, setHeroProgress] = useState(0);
  const [productProgress, setProductProgress] = useState({});

  const [videoIndex, setVideoIndex] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);

  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const carouselRefs = useRef({});

 
useLayoutEffect(() => {
  if (!loading && navigationType !== "POP") {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
}, [loading]); 

  /* =====================================================
     SYNCHRONISATION URL -> FILTRES
  ===================================================== */

  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const requestedGenre = normalize(params.get("genre"));
    const requestedCategory = normalize(params.get("categorie"));
    const requestedCollection = normalize(params.get("collection"));
    const requestedSearch = params.get("recherche") || "";
    const requestedSort = normalize(params.get("tri"));

    setGenre(VALID_GENRES.includes(requestedGenre) ? requestedGenre : "tout");

    setCategory(
      VALID_CATEGORIES.includes(requestedCategory) ? requestedCategory : "tout",
    );

    setCollection(
      VALID_COLLECTIONS.includes(requestedCollection)
        ? requestedCollection
        : "all",
    );

    setSearch(requestedSearch);

    setSort(VALID_SORTS.includes(requestedSort) ? requestedSort : "default");
  }, [location.search]);

  /* =====================================================
     SYNCHRONISATION FILTRES -> URL
  ===================================================== */

  const updateUrlFilters = useCallback(
    (nextFilters) => {
      const params = new URLSearchParams(location.search);

      params.set("section", "collection");

      if (nextFilters.genre && nextFilters.genre !== "tout") {
        params.set("genre", nextFilters.genre);
      } else {
        params.delete("genre");
      }

      if (nextFilters.category && nextFilters.category !== "tout") {
        params.set("categorie", nextFilters.category);
      } else {
        params.delete("categorie");
      }

      if (nextFilters.collection && nextFilters.collection !== "all") {
        params.set("collection", nextFilters.collection);
      } else {
        params.delete("collection");
      }

      if (nextFilters.search?.trim()) {
        params.set("recherche", nextFilters.search.trim());
      } else {
        params.delete("recherche");
      }

      if (nextFilters.sort && nextFilters.sort !== "default") {
        params.set("tri", nextFilters.sort);
      } else {
        params.delete("tri");
      }

      const query = params.toString();

      navigate(
        {
          pathname: location.pathname,
          search: query ? `?${query}` : "",
        },
       { replace: true, state: { keepScroll: true } },
      );
    },
    [location.pathname, location.search, navigate],
  );

  const changeGenre = (value) => {
    const next = VALID_GENRES.includes(value) ? value : "tout";

    setGenre(next);

    updateUrlFilters({
      genre: next,
      category,
      collection,
      search,
      sort,
    });
  };

  const changeCategory = (value) => {
    const next = VALID_CATEGORIES.includes(value) ? value : "tout";

    setCategory(next);

    updateUrlFilters({
      genre,
      category: next,
      collection,
      search,
      sort,
    });
  };

  const changeCollection = (value) => {
    const next = VALID_COLLECTIONS.includes(value) ? value : "all";

    setCollection(next);

    updateUrlFilters({
      genre,
      category,
      collection: next,
      search,
      sort,
    });
  };

  const changeSearch = (value) => {
    setSearch(value);

    updateUrlFilters({
      genre,
      category,
      collection,
      search: value,
      sort,
    });
  };

  const changeSort = (value) => {
    const next = VALID_SORTS.includes(value) ? value : "default";

    setSort(next);

    updateUrlFilters({
      genre,
      category,
      collection,
      search,
      sort: next,
    });
  };

  const resetFilters = () => {
    setGenre("tout");
    setCategory("tout");
    setCollection("all");
    setSearch("");
    setSort("default");

    updateUrlFilters({
      genre: "tout",
      category: "tout",
      collection: "all",
      search: "",
      sort: "default",
    });
  };

  /* =====================================================
     MEDIA URL
  ===================================================== */

  const getImageUrl = useCallback((url) => {
    return getMediaUrl(url);
  }, []);

  /* =====================================================
     FETCH PRODUCTS + VIDEOS
  ===================================================== */

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      try {
        const requests = await Promise.allSettled([
          fetch(`${API_URL}/api/produits`).then((response) => {
            if (!response.ok) {
              throw new Error("Erreur chargement produits");
            }
            return response.json();
          }),

          fetch(`${API_URL}/api/videos/produits`).then((response) => {
            if (!response.ok) {
              throw new Error("Erreur chargement vidéos");
            }
            return response.json();
          }),
        ]);

        const [productsResponse, videosResponse] = requests;

        let validProducts = [];
        let receivedVideos = [];

        if (productsResponse.status === "fulfilled") {
          const data = Array.isArray(productsResponse.value)
            ? productsResponse.value
            : [];

          validProducts = data.filter(
            (product) =>
              product.images?.length &&
              !(product.precommande === true && product.disponible === false),
          );
        } else {
          console.error(
            "Erreur chargement produits :",
            productsResponse.reason,
          );
        }

        if (videosResponse.status === "fulfilled") {
          receivedVideos = Array.isArray(videosResponse.value?.videos)
            ? videosResponse.value.videos.filter(
                (video) => video?.url && video?.produitId,
              )
            : [];
        } else {
          console.error("Erreur chargement vidéos :", videosResponse.reason);
        }

        if (!mounted) return;

        setProducts(validProducts);
        setVideos(receivedVideos);
      } catch (error) {
        console.error("Erreur chargement collection :", error);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchData();

    return () => {
      mounted = false;
    };
  }, []);

  /* =====================================================
     CAMPAIGN IMAGES
  ===================================================== */

  const campaignImages = useMemo(() => {
    const source = products.find((product) => product.images?.length);

    return source?.images || [];
  }, [products]);

  const editorialImage = useMemo(() => {
    if (campaignImages.length > 1) {
      return campaignImages[1];
    }

    return campaignImages[0] || null;
  }, [campaignImages]);

  /* =====================================================
     FILTRAGE DES PRODUITS
  ===================================================== */

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Genre
    if (genre !== "tout") {
      result = result.filter((product) => normalize(product.genre) === genre);
    }

    // Catégorie
    if (category !== "tout") {
      result = result.filter(
        (product) => normalize(product.categorie) === category,
      );
    }

    // Collection
    if (collection === "new") {
      result = result.filter((product) => normalize(product.badge) === "new");
    }

    if (collection === "promo") {
      result = result.filter((product) => normalize(product.badge) === "promo");
    }

    // Recherche
    if (search.trim()) {
      const query = normalize(search);

      result = result.filter((product) =>
        normalize(product.title).includes(query),
      );
    }

    // Tri
    if (sort === "asc") {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }

    if (sort === "desc") {
      result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }

    return result;
  }, [products, genre, category, collection, search, sort]);

  /* =====================================================
     VIDEOS ASSOCIATED WITH PRODUCTS
  ===================================================== */

  const videosByProduct = useMemo(() => {
    return videos
      .map((video) => {
        const id =
          typeof video.produitId === "object"
            ? String(video.produitId?._id || video.produitId?.id || "")
            : String(video.produitId || "");

        const product = products.find((item) => String(item._id) === id);

        if (!product) return null;

        return {
          ...video,
          produit: product,
          videoUrl: getImageUrl(video.url),
        };
      })
      .filter((video) => video?.videoUrl);
  }, [videos, products, getImageUrl]);

  const activeVideo =
    videosByProduct.length > 0
      ? videosByProduct[videoIndex % videosByProduct.length]
      : null;

  const nextVideo = useCallback(() => {
    setVideoProgress(0);

    if (videosByProduct.length > 1) {
      setVideoIndex((previous) => (previous + 1) % videosByProduct.length);
    }
  }, [videosByProduct.length]);

  useEffect(() => {
    setVideoIndex(0);
    setVideoProgress(0);
  }, [videosByProduct.length]);

  /* =====================================================
     VIDEO PROGRESS
  ===================================================== */

  const handleVideoTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const duration = video.duration;
    const currentTime = video.currentTime;

    if (
      !Number.isFinite(duration) ||
      duration <= 0 ||
      !Number.isFinite(currentTime)
    ) {
      return;
    }

    const progress = Math.min(100, Math.max(0, (currentTime / duration) * 100));

    setVideoProgress(progress);
  }, []);

  const handleVideoLoaded = useCallback(() => {
    setVideoProgress(0);

    const video = videoRef.current;
    if (!video) return;

    video.play().catch((error) => {
      console.warn("Lecture vidéo impossible :", error);
    });
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeVideo) return;

    setVideoError(false);
    setVideoProgress(0);

    video.load();

    video.play().catch((error) => {
      console.warn("Lecture vidéo impossible :", error);
    });
  }, [activeVideo?._id, activeVideo?.videoUrl]);

  /* =====================================================
     HERO SCROLL
  ===================================================== */

  const handleHeroScroll = useCallback(() => {
    const element = heroRef.current;
    if (!element) return;

    const maxScroll = element.scrollWidth - element.clientWidth;

    setHeroProgress(maxScroll > 0 ? (element.scrollLeft / maxScroll) * 100 : 0);
  }, []);

  /* =====================================================
     HERO AUTOPLAY
  ===================================================== */

  useEffect(() => {
    if (!heroRef.current || campaignImages.length <= 1) {
      return;
    }

    const interval = setInterval(() => {
      const element = heroRef.current;
      if (!element) return;

      const slideWidth = element.clientWidth;
      if (!slideWidth) return;

      const maxIndex = campaignImages.length - 1;

      const currentIndex = Math.round(element.scrollLeft / slideWidth);

      const nextIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;

      element.scrollTo({
        left: nextIndex * slideWidth,
        behavior: "smooth",
      });
    }, 5500);

    return () => clearInterval(interval);
  }, [campaignImages.length]);

  /* =====================================================
     PRODUCT IMAGE SCROLL
  ===================================================== */

  const handleProductScroll = useCallback((id) => {
    const element = carouselRefs.current[id];
    if (!element) return;

    const maxScroll = element.scrollWidth - element.clientWidth;

    const progress = maxScroll > 0 ? (element.scrollLeft / maxScroll) * 75 : 0;

    setProductProgress((previous) => ({
      ...previous,
      [id]: Math.min(75, Math.max(0, progress)),
    }));
  }, []);

  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {
    return (
      <Page $isdark={$isdark} data-scroll-ready="false">
        <Container>
          <SkeletonGrid>
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} $isdark={$isdark} />
            ))}
          </SkeletonGrid>
        </Container>
      </Page>
    );
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <Page $isdark={$isdark} data-scroll-ready="true">
      <Container>
        {/* CAMPAIGN HERO */}

        {campaignImages.length > 0 && (
          <Hero $isdark={$isdark}>
            <HeroTrack ref={heroRef} onScroll={handleHeroScroll}>
              {campaignImages.map((image, index) => (
                <HeroSlide key={`${image.url}-${index}`}>
                  <HeroImage
                    src={getImageUrl(image.url)}
                    alt={`Maison NUMA — campagne ${index + 1}`}
                    fetchPriority={index === 0 ? "high" : "auto"}
                  />
                </HeroSlide>
              ))}
            </HeroTrack>

            {campaignImages.length > 1 && (
              <HeroProgress>
                <HeroProgressThumb $progress={heroProgress * 0.78} />
              </HeroProgress>
            )}

            <HeroSignature>Maison NUMA — Collection</HeroSignature>
          </Hero>
        )}

        {/* GALLERY INTRO */}

        <GalleryTop>
          <GalleryLabel>Maison NUMA</GalleryLabel>
        </GalleryTop>

        {/* FILTERS */}

        <Filters>
          <FilterSelect $isdark={$isdark}
            aria-label="Filtrer par genre"
            value={genre}
            onChange={(event) => changeGenre(event.target.value)}
          >
            <option value="tout">Tous les genres</option>
            <option value="homme">Homme</option>
            <option value="femme">Femme</option>
          </FilterSelect>

          <FilterSelect $isdark={$isdark}
            aria-label="Filtrer par catégorie"
            value={category}
            onChange={(event) => changeCategory(event.target.value)}
          >
            <option value="tout">Toutes les catégories</option>
            <option value="haut">Hauts</option>
            <option value="bas">Bas</option>
            <option value="robe">Robes</option>
            <option value="chaussure">Chaussures</option>
          </FilterSelect>

          <FilterSelect
            aria-label="Filtrer par collection"
            value={collection}
            onChange={(event) => changeCollection(event.target.value)}
          >
            <option value="all">Toutes les pièces</option>
            <option value="new">Nouveautés</option>
            <option value="promo">Promotions</option>
          </FilterSelect>

          <FilterSelect
            aria-label="Trier les produits"
            value={sort}
            onChange={(event) => changeSort(event.target.value)}
          >
            <option value="default">Ordre par défaut</option>
            <option value="asc">Prix croissant</option>
            <option value="desc">Prix décroissant</option>
          </FilterSelect>

          <SearchInput $isdark={$isdark}
            type="search"
            placeholder="Rechercher une pièce..."
            aria-label="Rechercher un produit"
            value={search}
            onChange={(event) => changeSearch(event.target.value)}
          />

          <ResetButton onClick={resetFilters}>Tout effacer</ResetButton>
        </Filters>

        {products.length > 0 && (
          <ResultCount>
            {filteredProducts.length} pièce
            {filteredProducts.length > 1 ? "s" : ""} disponible
            {filteredProducts.length > 1 ? "s" : ""}
          </ResultCount>
        )}

        {products.length === 0 ? (
          <EmptyState>
            <h2>Aucune pièce disponible.</h2>
            <p>La collection sera bientôt disponible.</p>
          </EmptyState>
        ) : filteredProducts.length === 0 ? (
          <EmptyState>
            <h2>Aucun résultat.</h2>
            <p>
              Aucune pièce ne correspond à ces filtres. Essayez de modifier
              votre sélection.
            </p>
            <ResetButton onClick={resetFilters}>
              Réinitialiser les filtres
            </ResetButton>
          </EmptyState>
        ) : (
          <>
            {/* PRODUITS */}

            <Grid>
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  onClick={() => navigate(`/produit/${product._id}`)}
                >
                  <ImageArea $isdark={$isdark}>
                    {product.bestSeller === true && <Badge>Best seller</Badge>}

                    <ProductArrow className="product-arrow">
                      <FiArrowUpRight size={18} />
                    </ProductArrow>

                    <ProductCarousel
                      ref={(element) => {
                        carouselRefs.current[product._id] = element;
                      }}
                      onScroll={() => handleProductScroll(product._id)}
                    >
                      {product.images?.map((image, imageIndex) => (
                        <ProductSlide key={imageIndex}>
                          <ProductImage
                            className="product-image"
                            src={getImageUrl(image.url)}
                            alt={product.title || "Maison NUMA"}
                            loading="lazy"
                          />
                        </ProductSlide>
                      ))}
                    </ProductCarousel>
                  </ImageArea>

                  <ProductInfo>
                    <ProductTitle>{product.title}</ProductTitle>

                    <ProductBottom>
                      <ProductPrice>
                        {Number(product.price || 0).toLocaleString("fr-FR")}{" "}
                        FCFA
                      </ProductPrice>

                      <Discover>
                        Découvrir <FiArrowUpRight />
                      </Discover>
                    </ProductBottom>
                  </ProductInfo>

                  {product.images?.length > 1 && (
                    <ProductProgress $isdark={$isdark}>
                      <ProductProgressThumb 
                        $progress={productProgress[product._id] || 0}
                      />
                    </ProductProgress>
                  )}
                </ProductCard>
              ))}

             
            </Grid>

            {/* VIDEO */}

            {activeVideo && !videoError && (
              <VideoSection $isdark={$isdark}>
                <CampaignVideo
                  ref={videoRef}
                  key={activeVideo._id || activeVideo.videoUrl}
                  src={activeVideo.videoUrl}
                  autoPlay
                  muted
                  playsInline
                  loop={videosByProduct.length === 1}
                  preload="auto"
                  onLoadedMetadata={handleVideoLoaded}
                  onTimeUpdate={handleVideoTimeUpdate}
                  onEnded={nextVideo}
                  onError={(event) => {
                    console.error(
                      "Erreur de lecture vidéo :",
                      event.currentTarget.error,
                      activeVideo.videoUrl,
                    );

                    setVideoError(true);
                    setVideoProgress(0);
                  }}
                />

                <VideoOverlay />

                <VideoSignature>NUMA — Visual expression</VideoSignature>
              </VideoSection>
            )}

            {activeVideo && !videoError && (
              <VideoProgress $isdark={$isdark}>
                <VideoProgressFill $progress={videoProgress} />
              </VideoProgress>
            )}
          </>
        )}
      </Container>
    </Page>
  );
}
