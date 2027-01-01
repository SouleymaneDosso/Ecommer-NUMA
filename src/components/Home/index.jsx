import { useState, useEffect, useMemo, useContext, useRef } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
} from "lucide-react";
import { FaWhatsapp, FaTruck, FaShieldAlt, FaUndo } from "react-icons/fa";
import { ThemeContext } from "../../Utils/Context";
import {
  motion,
  AnimatePresence,
  useScroll,
  useReducedMotion,
} from "motion/react";

const API_URL = import.meta.env.VITE_API_URL || "";

const media = (url) => {
  if (!url) return "";
  return url.startsWith("http")
    ? url
    : `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const isPreorder = (p) => p?.precommande === true && p?.disponible === false;
const genreOf = (g) =>
  String(g || "")
    .trim()
    .toLowerCase();

const getGarmentColor = (product) => {
  const raw = String(
    product?.couleur ||
      product?.color ||
      product?.couleurs?.[0] ||
      product?.couleurPrincipale ||
      "",
  ).toLowerCase();

  const colors = [
    ["noir", "#080808"],
    ["black", "#080808"],
    ["blanc", "#e9e7e2"],
    ["white", "#e9e7e2"],
    ["bleu", "#183c70"],
    ["blue", "#183c70"],
    ["rouge", "#a8202b"],
    ["red", "#a8202b"],
    ["vert", "#315a43"],
    ["green", "#315a43"],
    ["beige", "#b9a68a"],
    ["marron", "#654333"],
    ["brown", "#654333"],
    ["gris", "#777777"],
    ["grey", "#777777"],
    ["gray", "#777777"],
    ["rose", "#c77e91"],
    ["jaune", "#c5a12e"],
    ["orange", "#c66b28"],
    ["violet", "#674779"],
  ];

  return colors.find(([name]) => raw.includes(name))?.[1] || "#242424";
};

/* ----------------------------- DESIGN SYSTEM ----------------------------- */

const Page = styled.main`
  --paper: ${({ $dark }) => ($dark ? "#000" : "#fff")};
  --surface: ${({ $dark }) => ($dark ? "#111" : "#fff")};
  --ink: ${({ $dark }) => ($dark ? "#fff" : "#000")};
  --muted: ${({ $dark }) => ($dark ? "#aaa" : "#666")};
  --line: ${({ $dark }) => ($dark ? "#333" : "#ddd")};
  --accent: ${({ $dark }) => ($dark ? "#fff" : "#000")};
  background: var(--paper);
  color: var(--ink);
  width: 100%;
  overflow-x: clip;
  transition:
    background 0.35s,
    color 0.35s;
  * {
    box-sizing: border-box;
  }
  img {
    max-width: 100%;
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      scroll-behavior: auto !important;
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

const Container = styled.div`
  width: min(1440px, 91%);
  margin: auto;
  @media (max-width: 600px) {
    width: 90%;
  }
`;

const Eyebrow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--accent);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 3px;
  text-transform: uppercase;
  &::before {
    content: "";
    width: 24px;
    height: 1px;
    background: currentColor;
  }
`;

const SectionHeading = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 25px;
  margin-bottom: 42px;
  h2 {
    font-family: Georgia, serif;
    font-size: clamp(34px, 5vw, 66px);
    font-weight: 400;
    letter-spacing: -2.5px;
    line-height: 1;
    margin: 16px 0 0;
    max-width: 700px;
  }
  p {
    max-width: 330px;
    color: var(--muted);
    font-size: 13px;
    line-height: 1.9;
    margin: 0;
  }
  @media (max-width: 700px) {
    display: block;
    margin-bottom: 28px;
    p {
      margin-top: 15px;
    }
  }
`;

const Section = styled.section`
  padding: 115px 0;
  @media (max-width: 700px) {
    padding: 75px 0;
  }
`;

const TextLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 15px;
  color: var(--ink);
  text-decoration: none;
  text-transform: uppercase;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.6px;
  border-bottom: 1px solid var(--accent);
  padding-bottom: 9px;
  transition: gap 0.3s;
  &:hover {
    gap: 23px;
  }
`;

function Reveal({ children, delay = 0, y = 65, className }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.9,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------------------- HERO ---------------------------------- */

const Hero = styled.section`
  position: relative;
  width: 100%;
  height: 90svh;
  min-height: 600px;
  max-height: 950px;
  overflow: hidden;
  background: #25231f;
  isolation: isolate;
  .hero-image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }
  .hero-overlay {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    background:
      linear-gradient(90deg, rgba(0, 0, 0, 0.45), transparent 75%),
      linear-gradient(0deg, rgba(0, 0, 0, 0.35), transparent 50%);
  }
  .hero-counter {
    position: absolute;
    right: 4.5%;
    bottom: 45px;
    z-index: 4;
    color: white;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 11px;
    letter-spacing: 2px;
  }
  .hero-counter span {
    display: block;
    width: 70px;
    height: 1px;
    background: rgba(255, 255, 255, 0.6);
  }
  .hero-progress {
    position: absolute;
    z-index: 4;
    left: 0;
    bottom: 0;
    height: 3px;
    background: white;
    transform-origin: left;
  }
  @media (max-width: 700px) {
    height: 85svh;
    min-height: 520px;
  }
`;

/* -------------------------- HOMME / FEMME -------------------------- */

const UniverseExperience = styled.section`
  position: relative;
  height: 100svh;
  background: #111;
`;

const UniverseSticky = styled.div`
  position: sticky;
  top: 0;
  height: 100svh;
  min-height: 520px;
  overflow: hidden;
  background: #111;
`;

const UniverseImageLink = styled(Link)`
  position: absolute;
  inset: 0;
  z-index: 1;
  display: block;
  cursor: pointer;
  overflow: hidden;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(0deg, rgba(0, 0, 0, 0.35), transparent 45%);
    pointer-events: none;
  }
`;

const UniverseImage = styled(motion.img)`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
`;

const UniverseNavigation = styled.div`
  position: absolute;
  z-index: 5;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 27px;
  padding-left: 25px;

  button {
    position: relative;
    border: 0;
    padding: 8px 0 8px 20px;
    background: transparent;
    color: rgba(255, 255, 255, 0.48);
    font-size: 11px;
    letter-spacing: 3px;
    font-weight: 700;
    cursor: pointer;
    text-align: left;
    transition: color 0.35s;
  }

  button.active {
    color: white;
  }

  button::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: 1px;
    background: rgba(255, 255, 255, 0.25);
  }

  button.active::before {
    width: 2px;
    background: white;
  }
`;

/* ------------------------------ COLLECTION ------------------------------ */

const CollectionExperience = styled.section`
  position: relative;
  padding: 100px 0 105px;
  overflow: hidden;
  background: ${({ $color }) => $color};
  color: white;
  transition: background 0.65s ease;
  .collection-heading {
    width: 90%;
    margin: 0 auto 45px;
  }
  .collection-heading h2 {
    font-family: Georgia, serif;
    font-weight: 400;
    font-size: clamp(42px, 7vw, 85px);
    line-height: 0.95;
    letter-spacing: -3px;
    margin: 20px 0;
  }
  .collection-rail {
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    padding: 65px 0 90px;
    cursor: grab;
    overscroll-behavior-x: contain;
  }
  .collection-rail::-webkit-scrollbar {
    display: none;
  }
  .collection-track {
    display: flex;
    align-items: center;
    width: max-content;
    gap: 18px;
    padding: 0 12vw;
  }
  .collection-item {
    flex: 0 0 clamp(220px, 29vw, 370px);
    height: clamp(350px, 48vw, 590px);
    position: relative;
    scroll-snap-align: center;
    cursor: pointer;
    transform: scale(0.78) translateY(30px);
    opacity: 0.55;
    z-index: 1;
    transition:
      transform 0.65s cubic-bezier(0.2, 0.8, 0.2, 1),
      opacity 0.5s,
      filter 0.5s;
    filter: saturate(0.8);
  }
  .collection-item.active {
    transform: scale(1.1) translateY(-24px);
    opacity: 1;
    z-index: 3;
    filter: saturate(1);
  }
  .collection-item img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    box-shadow: 0 35px 65px rgba(0, 0, 0, 0.38);
    user-select: none;
    -webkit-user-drag: none;
  }
  .collection-info {
    text-align: center;
    margin: 5px auto 0;
    padding: 0 20px;
  }
  .collection-info h3 {
    font:
      400 22px Georgia,
      serif;
    margin: 0 0 10px;
  }
  .collection-info p {
    font-size: 12px;
    letter-spacing: 1px;
    margin: 0 0 22px;
  }
  .collection-info a {
    color: white;
    border-color: rgba(255, 255, 255, 0.8);
  }
  @media (max-width: 650px) {
    padding: 75px 0;
    .collection-track {
      padding: 0 20vw;
      gap: 12px;
    }
    .collection-item {
      flex-basis: 65vw;
      height: 420px;
    }
    .collection-item.active {
      transform: scale(1.07) translateY(-15px);
    }
  }
`;

/* -------------------------------- CAMPAIGN ------------------------------- */

const Campaign = styled.section`
  min-height: 650px;
  position: relative;
  background: ${({ $color }) => $color || "#24221f"};
  color: white;
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  transition: background 0.7s ease;
  .visual {
    position: relative;
    width: 100%;
    min-height: 650px;
    overflow: hidden;
  }
  .visual img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    display: block;
    transition: transform 1.2s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  &:hover .visual img {
    transform: scale(1.05);
  }
  .copy {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 80px 12%;
  }
  .copy small {
    color: rgba(255, 255, 255, 0.75);
    letter-spacing: 3px;
    font-size: 10px;
    text-transform: uppercase;
  }
  h2 {
    font-family: Georgia, serif;
    font-size: clamp(45px, 6vw, 85px);
    line-height: 0.99;
    letter-spacing: -3px;
    font-weight: 400;
    margin: 30px 0;
  }
  p {
    color: rgba(255, 255, 255, 0.75);
    line-height: 2;
    font-size: 13px;
    max-width: 400px;
  }
  a {
    margin-top: 30px;
    display: inline-flex;
    align-items: center;
    gap: 20px;
    width: fit-content;
    padding-bottom: 12px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.8);
    color: white;
    text-decoration: none;
    text-transform: uppercase;
    letter-spacing: 2px;
    font-size: 10px;
    font-weight: 800;
  }
  @media (max-width: 750px) {
    grid-template-columns: 1fr;
    .visual {
      height: 500px;
      min-height: 500px;
    }
    .copy {
      padding: 60px 8%;
    }
  }
`;

/* --------------------------------- VIDEOS -------------------------------- */

const VideoSection = styled.section`
  width: 100%;
  padding: 0;
  margin: 0;
  overflow: hidden;
  .video-shell {
    position: relative;
    width: 100%;
    height: 100svh;
    min-height: 500px;
    overflow: hidden;
    background: #171715;
  }
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .controls {
    position: absolute;
    z-index: 2;
    left: 25px;
    right: 25px;
    bottom: 25px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .controls button {
    border: 1px solid rgba(255, 255, 255, 0.6);
    background: rgba(0, 0, 0, 0.28);
    backdrop-filter: blur(12px);
    color: white;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    cursor: pointer;
    transition: 0.3s;
  }
  .controls button:hover {
    background: white;
    color: black;
  }
  .video-title {
    color: var(--ink);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    padding: 25px 5%;
  }
  h3 {
    font-family: Georgia, serif;
    font-weight: 400;
    font-size: clamp(27px, 4vw, 45px);
    margin: 0;
  }
  .genres {
    display: flex;
    gap: 18px;
  }
  .genres button {
    width: auto;
    height: auto;
    border: none;
    border-radius: 0;
    color: var(--muted);
    background: none;
    font-size: 10px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    cursor: pointer;
  }
  .genres button.active {
    color: var(--accent);
    border-bottom: 1px solid var(--accent);
  }
  @media (max-width: 650px) {
    .video-shell {
      height: 100svh;
      min-height: 450px;
    }
    .video-title {
      align-items: flex-start;
      flex-direction: column;
    }
  }
`;

/* ------------------------------ BEST SELLERS ----------------------------- */

const BestsellerSection = styled.section`
  width: 100%;
  background: ${({ $dark }) => ($dark ? "black" : "#fff")};
  .best-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: stretch;
  }
  .best-main {
    position: relative;
    display: block;
    width: 100%;
    height: 680px;
    overflow: hidden;
  }
  .best-main img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 1s;
  }
  .best-main:hover img {
    transform: scale(1.05);
  }
  .best-copy {
    padding: 60px 8%;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .best-copy h2 {
    font-family: Georgia, serif;
    font-weight: 400;
    font-size: clamp(43px, 5vw, 75px);
    line-height: 1;
    letter-spacing: -3px;
  }
  .best-copy p {
    color: var(--muted);
    line-height: 2;
    font-size: 13px;
    max-width: 400px;
  }
  .mini-list {
    display: flex;
    flex-direction: column;
    gap: 17px;
    margin-top: 45px;
  }
  .mini {
    display: flex;
    align-items: center;
    gap: 17px;
    text-decoration: none;
    color: var(--ink);
    border-bottom: 1px solid var(--line);
    padding-bottom: 15px;
  }
  .mini img {
    width: 76px;
    height: 88px;
    object-fit: cover;
  }
  .mini strong {
    font-family: Georgia, serif;
    font-size: 17px;
    font-weight: 400;
  }
  .mini small {
    display: block;
    margin-top: 8px;
    font-size: 11px;
    color: var(--muted);
  }
  @media (max-width: 800px) {
    .best-grid {
      grid-template-columns: 1fr;
    }
    .best-main {
      height: 550px;
    }
    .best-copy {
      padding: 45px 7%;
    }
  }
`;

/* -------------------------------- SERVICES ------------------------------- */

const Benefits = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  article {
    padding: 40px 30px;
    border-right: 1px solid var(--line);
  }
  article:last-child {
    border: none;
  }
  .icon {
    color: var(--accent);
    font-size: 23px;
  }
  h3 {
    font-family: Georgia, serif;
    font-size: 22px;
    font-weight: 400;
    margin: 22px 0 10px;
  }
  p {
    color: var(--muted);
    font-size: 12px;
    line-height: 1.9;
    max-width: 270px;
  }
  @media (max-width: 750px) {
    grid-template-columns: 1fr;
    article {
      border-right: none;
      border-bottom: 1px solid var(--line);
      padding: 30px 10px;
    }
  }
`;

const WhatsApp = styled.a`
  position: fixed;
  z-index: 9999;
  right: 25px;
  bottom: 25px;
  width: 54px;
  height: 54px;
  display: grid;
  place-items: center;
  background: #20c76a;
  color: white;
  border-radius: 50%;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
  font-size: 25px;
  text-decoration: none;
  transition: transform 0.3s;
  &:hover {
    transform: translateY(-5px) scale(1.05);
  }
`;

/* ================================ COMPONENT ================================ */

export default function HomePremium() {
  const [products, setProducts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [precommandeDisponible, setPrecommandeDisponible] = useState(false);

  const [slide, setSlide] = useState(0);
  const [universe, setUniverse] = useState("homme");
  const [collectionIndex, setCollectionIndex] = useState(0);
  const [videoGenre, setVideoGenre] = useState("homme");
  const [videoIndex, setVideoIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);

  const { theme } = useContext(ThemeContext);
  const isDark = theme === "light";
  const videoRef = useRef(null);
  const universeRef = useRef(null);
  const collectionRailRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(true);

  /* Fetch des données */
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const requests = await Promise.allSettled([
        fetch(`${API_URL}/api/produits`).then((r) => {
          if (!r.ok) throw new Error("Produits");
          return r.json();
        }),
        fetch(`${API_URL}/api/videos/produits`).then((r) => {
          if (!r.ok) throw new Error("Vidéos");
          return r.json();
        }),
        fetch(`${API_URL}/api/produits/best-sellers`).then((r) => {
          if (!r.ok) throw new Error("Best sellers");
          return r.json();
        }),
        fetch(`${API_URL}/api/precommandes/modeles`).then((r) => {
          if (!r.ok) throw new Error("Précommandes");
          return r.json();
        }),
      ]);

      if (!mounted) return;
      const [p, v, b, pre] = requests;

      if (p.status === "fulfilled")
        setProducts(Array.isArray(p.value) ? p.value : []);
      if (v.status === "fulfilled") {
        setVideos(
          Array.isArray(v.value?.videos)
            ? v.value.videos.filter((x) => x?.url && x?.produitId)
            : [],
        );
      }
      if (b.status === "fulfilled") {
        setBestSellers(
          (Array.isArray(b.value) ? b.value : [])
            .filter(
              (x) =>
                x.bestSeller === true &&
                x.disponible === true &&
                !isPreorder(x) &&
                x.images?.[0]?.url,
            )
            .slice(0, 5),
        );
      }
      if (pre.status === "fulfilled") {
        const data = pre.value;
        const models = Array.isArray(data)
          ? data
          : data.modeles || data.data || [];
        setPrecommandeDisponible(models.length > 0);
      }
    };

    load()
      .catch((error) => {
        console.error("Erreur chargement accueil :", error);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  /* Données calculées */
  const heroProducts = useMemo(
    () => products.filter((p) => p.hero && p.images?.[0]?.url),
    [products],
  );
  const heroProduct = heroProducts[slide] || heroProducts[0];
  const heroImage = media(heroProduct?.images?.[0]?.url);

  const menProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          genreOf(p.genre) === "homme" && !isPreorder(p) && p.images?.[0]?.url,
      ),
    [products],
  );
  const womenProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          genreOf(p.genre) === "femme" && !isPreorder(p) && p.images?.[0]?.url,
      ),
    [products],
  );

  const focusProducts = useMemo(() => {
    const ids = new Set(bestSellers.map((p) => String(p._id)));
    return products
      .filter(
        (p) => !isPreorder(p) && p.images?.[0]?.url && !ids.has(String(p._id)),
      )
      .slice(0, 8);
  }, [products, bestSellers]);

  const universeProducts = universe === "homme" ? menProducts : womenProducts;
  const universeProduct = universeProducts[0];
  const universeImage = media(universeProduct?.images?.[0]?.url);

  const activeCollectionProduct =
    focusProducts[collectionIndex] || focusProducts[0];
  const collectionColor = getGarmentColor(activeCollectionProduct);
  const promotionProduct = products.find(
    (p) => genreOf(p.badge) === "promo" && !isPreorder(p) && p.images?.[0]?.url,
  );

  const videosByGenre = useMemo(() => {
    const result = { homme: [], femme: [] };
    videos.forEach((video) => {
      const id =
        typeof video.produitId === "object"
          ? String(video.produitId?._id || video.produitId?.id || "")
          : String(video.produitId || "");
      const product = products.find((p) => String(p._id) === id);
      const genre = genreOf(product?.genre);
      if (product && result[genre]) {
        result[genre].push({
          ...video,
          produit: product,
          videoUrl: media(video.url),
        });
      }
    });
    return result;
  }, [videos, products]);

  const activeVideos = videosByGenre[videoGenre] || [];
  const activeVideo = activeVideos[videoIndex];

  /* ---------------- SCROLL HOMME / FEMME ---------------- */

  const { scrollYProgress: universeProgress } = useScroll({
    target: universeRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    return universeProgress.on("change", (value) => {
      setUniverse(value >= 0.5 ? "femme" : "homme");
    });
  }, [universeProgress]);

  // Précharge les deux images pour un changement sans attente.
  useEffect(() => {
    [menProducts[0], womenProducts[0]].forEach((product) => {
      const url = media(product?.images?.[0]?.url);
      if (url) new Image().src = url;
    });
  }, [menProducts, womenProducts]);

  const selectUniverse = (value) => {
    const section = universeRef.current;
    if (!section) return;

    const top = window.scrollY + section.getBoundingClientRect().top;
    const distance = section.offsetHeight - window.innerHeight;

    window.scrollTo({
      top: top + distance * (value === "homme" ? 0.25 : 0.75),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  /* Slider Hero */
  useEffect(() => {
    if (heroProducts.length <= 1) return;
    const timer = setInterval(
      () => setSlide((i) => (i + 1) % heroProducts.length),
      6500,
    );
    return () => clearInterval(timer);
  }, [heroProducts.length]);

  /* Navigation collection : centre l'image sélectionnée */
  const selectCollectionProduct = (index) => {
    setCollectionIndex(index);
    const rail = collectionRailRef.current;
    const item = rail?.querySelectorAll(".collection-item")[index];
    item?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  const handleCollectionScroll = () => {
    const rail = collectionRailRef.current;
    if (!rail) return;
    const items = Array.from(rail.querySelectorAll(".collection-item"));
    const center = rail.getBoundingClientRect().left + rail.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;
    items.forEach((item, index) => {
      const rect = item.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });
    setCollectionIndex((current) =>
      current === closestIndex ? current : closestIndex,
    );
  };

  /* Vidéos */
  useEffect(() => {
    setVideoIndex(0);
    setPlaying(true);
    setMuted(true);
  }, [videoGenre]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeVideo) return;
    video.load();
    video
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, [activeVideo?._id, activeVideo?.url]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused)
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => {});
    else {
      video.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const nextVideo = () => {
    if (activeVideos.length > 1)
      setVideoIndex((i) => (i + 1) % activeVideos.length);
  };

  return (
    <Page $dark={isDark} data-scroll-ready={loading ? "false" : "true"}>
      {/* HERO */}
      <Hero>
        <AnimatePresence mode="wait">
          {heroImage && (
            <motion.img
              key={heroImage}
              className="hero-image"
              src={heroImage}
              alt="Collection NUMA"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            />
          )}
        </AnimatePresence>
        <div className="hero-overlay" />
        {heroProducts.length > 1 && (
          <div className="hero-counter">
            {String(slide + 1).padStart(2, "0")}
            <span />
            {String(heroProducts.length).padStart(2, "0")}
          </div>
        )}
        <motion.div
          className="hero-progress"
          key={slide}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 6.5, ease: "linear" }}
        />
      </Hero>

      {/* INTRODUCTION */}
      <section style={{ padding: "105px 0 115px", textAlign: "center" }}>
        <Container>
          <Reveal>
            <div style={{ fontSize: 10, letterSpacing: 3 }}>
              01 — NOTRE VISION
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <h2
              style={{
                fontFamily: "Georgia,serif",
                fontSize: "clamp(38px,6vw,78px)",
                lineHeight: 1.12,
                fontWeight: 400,
                letterSpacing: -3,
                maxWidth: 970,
                margin: "30px auto",
              }}
            >
              Le style n'est pas une tendance. C'est une <em>signature.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.3}>
            <p
              style={{
                maxWidth: 510,
                margin: "auto",
                color: "var(--muted)",
                lineHeight: 2,
                fontSize: 13,
              }}
            >
              NUMA célèbre une mode contemporaine, expressive et intemporelle.
              Des pièces sélectionnées pour celles et ceux qui savent que chaque
              détail compte.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* UNIVERS HOMME / FEMME */}

      <UniverseExperience ref={universeRef}>
        <UniverseSticky>
          <AnimatePresence mode="wait">
            {universeImage && (
              <UniverseImageLink
                key={universe}
                to={universe === "homme" ? "/homme" : "/femme"}
                aria-label={
                  universe === "homme"
                    ? "Découvrir la collection Homme"
                    : "Découvrir la collection Femme"
                }
              >
                <UniverseImage
                  src={universeImage}
                  alt={
                    universe === "homme"
                      ? "Collection Homme NUMA"
                      : "Collection Femme NUMA"
                  }
                  initial={{ opacity: 0, scale: 1.035 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                />
              </UniverseImageLink>
            )}
          </AnimatePresence>

          <UniverseNavigation>
            <button
              className={universe === "homme" ? "active" : ""}
              onClick={() => selectUniverse("homme")}
              aria-label="Afficher Homme"
            >
              HOMME
            </button>

            <button
              className={universe === "femme" ? "active" : ""}
              onClick={() => selectUniverse("femme")}
              aria-label="Afficher Femme"
            >
              FEMME
            </button>
          </UniverseNavigation>
        </UniverseSticky>
      </UniverseExperience>

      {/* COLLECTION : SNAP HORIZONTAL, IMAGE ACTIVE SURÉLEVÉE */}
      <CollectionExperience $color={collectionColor}>
        <div className="collection-heading">
          <Eyebrow>LA SÉLECTION NUMA</Eyebrow>
          <h2>
            Des pièces.
            <br />
            Du caractère.
          </h2>
        </div>

        {focusProducts.length > 0 ? (
          <div
            className="collection-rail"
            ref={collectionRailRef}
            onScroll={handleCollectionScroll}
          >
            <div className="collection-track">
              {focusProducts.map((product, index) => (
                <div
                  key={product._id}
                  className={`collection-item ${collectionIndex === index ? "active" : ""}`}
                  onClick={() => selectCollectionProduct(index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ")
                      selectCollectionProduct(index);
                  }}
                  aria-label={`Sélectionner ${product.title}`}
                >
                  <img
                    src={media(product.images?.[0]?.url)}
                    alt={product.title}
                    loading="lazy"
                    draggable="false"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Container>
            <p>Aucun produit disponible actuellement.</p>
          </Container>
        )}

        {activeCollectionProduct && (
          <div className="collection-info">
            <h3>{activeCollectionProduct.title}</h3>
            <p>
              {Number(activeCollectionProduct.price || 0).toLocaleString(
                "fr-FR",
              )}{" "}
              FCFA
            </p>
            <TextLink to={`/produit/${activeCollectionProduct._id}`}>
              Découvrir <ArrowRight size={16} />
            </TextLink>
          </div>
        )}
      </CollectionExperience>

      {/* PROMOTIONS : FOND SELON LE VÊTEMENT PROMOTIONNEL */}
      {promotionProduct && (
        <Campaign $color={getGarmentColor(promotionProduct)}>
          <motion.div
            className="visual"
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            whileInView={{ clipPath: "inset(0 0% 0 0)" }}
            viewport={{ once: true }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.img
              src={media(promotionProduct.images[0].url)}
              alt={promotionProduct.title || "Campagne NUMA"}
              loading="lazy"
              initial={{ scale: 1.15 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5 }}
            />
          </motion.div>
          <Reveal className="copy" y={45}>
            <small>03 — L'ESPRIT NUMA</small>
            <h2>Nos promotions</h2>
            <p>
              Découvrez nos offres et promotions sur une sélection de pièces.
            </p>
            <Link to="/promo">
              Explorer les promotions <ArrowRight size={17} />
            </Link>
          </Reveal>
        </Campaign>
      )}

      {/* VIDÉOS */}
      <VideoSection>
        <Container>
          <Reveal>
            <SectionHeading>
              <div>
                <Eyebrow>NUMA EN MOUVEMENT</Eyebrow>
                <h2>
                  Une autre façon
                  <br />
                  de voir la mode.
                </h2>
              </div>
              <p>
                Découvrez nos créations autrement, à travers nos vidéos et nos
                campagnes.
              </p>
            </SectionHeading>
          </Reveal>
        </Container>

        {activeVideo ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeVideo._id}
              className="video-shell"
              initial={reduceMotion ? false : { opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.7 }}
            >
              <video
                ref={videoRef}
                key={activeVideo._id}
                src={activeVideo.videoUrl}
                autoPlay
                muted={muted}
                playsInline
                preload="metadata"
                onEnded={nextVideo}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
              <div className="controls">
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={togglePlay} aria-label="Lecture ou pause">
                    {playing ? <Pause size={18} /> : <Play size={18} />}
                  </button>
                  <button onClick={toggleMute} aria-label="Son">
                    {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                </div>
                {activeVideos.length > 1 && (
                  <button onClick={nextVideo} aria-label="Vidéo suivante">
                    <ArrowRight size={19} />
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div
            style={{
              padding: 80,
              textAlign: "center",
              background: "var(--surface)",
              color: "var(--muted)",
            }}
          >
            Les vidéos de cet univers arrivent bientôt.
          </div>
        )}

        <div className="video-title">
          <div>
            <Eyebrow>COLLECTION {videoGenre.toUpperCase()}</Eyebrow>
            <h3>{activeVideo?.produit?.title || "L'univers NUMA"}</h3>
          </div>
          <div className="genres">
            {["homme", "femme"].map((genre) => (
              <button
                key={genre}
                className={videoGenre === genre ? "active" : ""}
                onClick={() => setVideoGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>
      </VideoSection>

      {/* BEST SELLERS */}
      {bestSellers.length > 0 && (
        <BestsellerSection $dark={isDark}>
          <div className="best-grid">
            <Link className="best-main" to={`/produit/${bestSellers[0]._id}`}>
              <motion.img
                src={media(bestSellers[0].images?.[0]?.url)}
                alt={bestSellers[0].title}
                loading="lazy"
                initial={{ scale: 1.12 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.5 }}
              />
            </Link>
            <Reveal className="best-copy" y={55}>
              <Eyebrow>LES PLUS APPRÉCIÉS</Eyebrow>
              <h2>Les incontournables NUMA.</h2>
              <p>
                Les pièces qui séduisent, inspirent et deviennent rapidement
                indispensables.
              </p>
              <TextLink to="/new">
                Découvrir les nouveautés <ArrowRight size={16} />
              </TextLink>
              <div className="mini-list">
                {bestSellers.slice(0, 4).map((product, index) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, x: 35 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.12 }}
                  >
                    <Link className="mini" to={`/produit/${product._id}`}>
                      <img
                        src={media(product.images?.[0]?.url)}
                        alt={product.title}
                        loading="lazy"
                      />
                      <div>
                        <strong>{product.title}</strong>
                        <small>
                          {Number(product.price || 0).toLocaleString("fr-FR")}{" "}
                          FCFA
                        </small>
                      </div>
                      <ArrowUpRight size={18} />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </Reveal>
          </div>
        </BestsellerSection>
      )}

      {/* PRÉCOMMANDES */}
      {precommandeDisponible && (
        <Section>
          <Container>
            <Campaign $color={getGarmentColor(heroProduct)}>
              <div className="visual">
                {heroProduct?.images?.[0]?.url && (
                  <img
                    src={media(heroProduct.images[0].url)}
                    alt="Précommandes NUMA"
                    loading="lazy"
                  />
                )}
              </div>
              <Reveal className="copy">
                <small>ÉDITIONS À VENIR</small>
                <h2>Les prochaines pièces se préparent.</h2>
                <p>
                  Accédez à nos modèles disponibles en précommande et soyez
                  parmi les premiers à les découvrir.
                </p>
                <Link to="/precommande">
                  Découvrir les précommandes <ArrowRight size={17} />
                </Link>
              </Reveal>
            </Campaign>
          </Container>
        </Section>
      )}

      {/* SERVICES */}
      <Section>
        <Container>
          <Reveal>
            <SectionHeading>
              <div>
                <Eyebrow>LA SIGNATURE NUMA</Eyebrow>
                <h2>
                  Une expérience
                  <br />à la hauteur de vos attentes.
                </h2>
              </div>
              <p>
                Bien plus qu'une collection, une expérience pensée pour vous
                accompagner à chaque étape.
              </p>
            </SectionHeading>
          </Reveal>
          <Benefits>
            {[
              {
                icon: <FaTruck />,
                title: "Livraison",
                text: "Vos commandes sont préparées avec soin et expédiées dans les meilleures conditions.",
              },
              {
                icon: <FaShieldAlt />,
                title: "Paiement sécurisé",
                text: "Profitez d'une expérience d'achat sécurisée et d'un parcours simple.",
              },
              {
                icon: <FaUndo />,
                title: "Accompagnement",
                text: "Notre équipe reste disponible pour vous guider avant et après votre commande 24/24.",
              },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 0.12}>
                <motion.article
                  whileHover={reduceMotion ? undefined : { y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </motion.article>
              </Reveal>
            ))}
          </Benefits>
        </Container>
      </Section>

      {/* WHATSAPP */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 200 }}
      >
        <WhatsApp
          href="https://wa.me/2250700247693"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contacter NUMA sur WhatsApp"
        >
          <FaWhatsapp />
        </WhatsApp>
      </motion.div>
    </Page>
  );
}
