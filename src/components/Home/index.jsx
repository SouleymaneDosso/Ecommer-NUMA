import { useState, useEffect, useMemo, useContext, useRef } from "react";
import styled, { keyframes } from "styled-components";
import { Link } from "react-router-dom";
import {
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
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

/* =====================================================
   CONFIGURATION
===================================================== */

const API_URL = import.meta.env.VITE_API_URL || "";

const media = (url) => {
  if (!url) return "";
  return url.startsWith("http")
    ? url
    : `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const isPreorder = (p) => p?.precommande === true && p?.disponible === false;
const genreOf = (g) => String(g || "").trim().toLowerCase();

/* =====================================================
   ANIMATIONS & HELPERS
===================================================== */

function Reveal({ children, delay = 0, y = 55, className, once = true }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y, filter: "blur(9px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.85,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

function TiltCard({ children, className, style }) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), {
    stiffness: 180,
    damping: 22,
  });

  const handleMove = (event) => {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={className}
      style={{
        ...style,
        rotateX: reduceMotion ? 0 : rotateX,
        rotateY: reduceMotion ? 0 : rotateY,
        transformPerspective: 1100,
        transformStyle: "preserve-3d",
      }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      whileHover={reduceMotion ? undefined : { scale: 1.012 }}
    >
      {children}
    </motion.div>
  );
}

/* =====================================================
   DESIGN SYSTEM
===================================================== */

const Page = styled.main`
  --paper: ${({ $dark }) => ($dark ? "#050505" : "#fff")};
  --surface: ${({ $dark }) => ($dark ? "#111" : "#f5f3ef")};
  --ink: ${({ $dark }) => ($dark ? "#fff" : "#111")};
  --muted: ${({ $dark }) => ($dark ? "#aaa" : "#686868")};
  --line: ${({ $dark }) => ($dark ? "#343434" : "#dedbd5")};
  --accent: ${({ $dark }) => ($dark ? "#fff" : "#111")};
  background: var(--paper);
  color: var(--ink);
  width: 100%;
  overflow: clip;
  transition: background .35s, color .35s;

  *, *::before, *::after { box-sizing: border-box; }
  img { max-width: 100%; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      scroll-behavior: auto !important;
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: .01ms !important;
    }
  }
`;

const Container = styled.div`
  width: min(1440px, 91%);
  margin: auto;
  @media (max-width: 600px) { width: 90%; }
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
  &::before { content: ""; width: 24px; height: 1px; background: currentColor; }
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
  p { max-width: 330px; color: var(--muted); font-size: 13px; line-height: 1.9; margin: 0; }
  @media (max-width: 700px) {
    display: block;
    margin-bottom: 28px;
    p { margin-top: 15px; }
  }
`;

const Section = styled.section`
  padding: 115px 0;
  @media (max-width: 700px) { padding: 75px 0; }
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
  transition: gap .3s;
  &:hover { gap: 23px; }
`;

/* =====================================================
   HERO — SCÈNE CINÉMATOGRAPHIQUE
===================================================== */

const Hero = styled.section`
  position: relative;
  width: 100%;
  height: 100svh;
  min-height: 590px;
  max-height: 1050px;
  overflow: hidden;
  background: #24211e;
  isolation: isolate;

  .hero-image {
    position: absolute;
    inset: -3%;
    width: 106%;
    height: 106%;
    object-fit: cover;
    object-position: center;
    display: block;
    will-change: transform;
  }
  .hero-overlay {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    background:
      linear-gradient(90deg, rgba(0,0,0,.58), rgba(0,0,0,.05) 78%),
      linear-gradient(0deg, rgba(0,0,0,.48), transparent 58%),
      linear-gradient(180deg, rgba(0,0,0,.18), transparent 28%);
  }
  .hero-grain {
    position: absolute;
    inset: 0;
    z-index: 3;
    opacity: .11;
    pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E");
  }
  .hero-content {
    position: absolute;
    z-index: 4;
    left: 8%;
    bottom: 17%;
    max-width: 760px;
    color: white;
  }
  .hero-content small {
    display: block;
    letter-spacing: 4px;
    font-size: 10px;
    text-transform: uppercase;
    margin-bottom: 24px;
  }
  .hero-content h1 {
    font-family: Georgia, serif;
    font-size: clamp(58px, 9vw, 124px);
    line-height: .88;
    font-weight: 400;
    letter-spacing: -5px;
    margin: 0;
    max-width: 850px;
  }
  .hero-content p {
    font-size: 13px;
    letter-spacing: .5px;
    line-height: 1.8;
    margin-top: 25px;
    color: rgba(255,255,255,.82);
    max-width: 390px;
  }
  .hero-index {
    position: absolute;
    z-index: 4;
    right: 5%;
    bottom: 48px;
    color: white;
    font-size: 10px;
    letter-spacing: 2px;
  }
  .hero-progress {
    position: absolute;
    z-index: 5;
    left: 0;
    bottom: 0;
    height: 2px;
    background: white;
    transform-origin: left;
  }
  .hero-scroll {
    position: absolute;
    z-index: 4;
    right: 5%;
    top: 50%;
    color: rgba(255,255,255,.8);
    font-size: 9px;
    letter-spacing: 3px;
    writing-mode: vertical-rl;
    text-transform: uppercase;
  }
  @media (max-width: 700px) {
    height: 88svh;
    min-height: 540px;
    .hero-content { left: 7%; right: 7%; bottom: 18%; }
    .hero-content h1 { letter-spacing: -2px; font-size: clamp(54px, 15vw, 82px); }
    .hero-scroll { display: none; }
  }
`;

/* =====================================================
   INTRODUCTION
===================================================== */

const Intro = styled.section`
  padding: 105px 0 115px;
  text-align: center;
  .number { font-size: 10px; letter-spacing: 3px; color: var(--accent); }
  h2 {
    font-family: Georgia, serif;
    font-size: clamp(38px, 6vw, 78px);
    line-height: 1.12;
    font-weight: 400;
    letter-spacing: -3px;
    max-width: 970px;
    margin: 30px auto;
  }
  h2 em { color: var(--accent); }
  p { max-width: 510px; margin: auto; color: var(--muted); line-height: 2; font-size: 13px; }
  @media (max-width: 600px) { padding: 75px 0; h2 { letter-spacing: -1.5px; } }
`;

/* =====================================================
   HOMME / FEMME — HORIZONTAL SCROLL
===================================================== */

const UniverseStage = styled.section`
  position: relative;
  height: 190vh;
  background: #090909;
  color: white;
  @media (max-width: 700px) { height: auto; padding: 0; }
`;

const UniverseSticky = styled.div`
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: hidden;
  @media (max-width: 700px) { position: relative; height: auto; }
`;

const UniverseTrack = styled(motion.div)`
  display: flex;
  width: 200%;
  height: 100%;
  @media (max-width: 700px) {
    width: 100%;
    display: block;
    transform: none !important;
  }
`;

const UniverseCard = styled(Link)`
  display: block;
  position: relative;
  width: 50%;
  height: 100%;
  overflow: hidden;
  background: #292723;
  color: white;
  text-decoration: none;
  @media (max-width: 700px) { width: 100%; height: 78svh; min-height: 510px; }
  img {
    position: absolute; inset: 0; width: 100%; height: 100%;
    object-fit: cover; transition: transform 1.3s cubic-bezier(.2,.7,.2,1);
  }
  &:hover img { transform: scale(1.055); }
  .shade {
    position: absolute; inset: 0;
    background: linear-gradient(0deg, rgba(0,0,0,.68), transparent 65%),
      linear-gradient(90deg, rgba(0,0,0,.12), transparent);
  }
  .top {
    position: absolute; top: 30px; left: 5%;
    font-size: 10px; letter-spacing: 3px; text-transform: uppercase;
  }
  .bottom {
    position: absolute; bottom: 8%; left: 5%; right: 5%;
    display: flex; align-items: flex-end; justify-content: space-between;
  }
  h3 {
    font-family: Georgia, serif; font-size: clamp(65px, 10vw, 145px);
    font-weight: 400; letter-spacing: -5px; margin: 0; line-height: .9;
  }
  .sub { font-size: 10px; letter-spacing: 2px; text-transform: uppercase; opacity: .75; }
  @media (max-width: 700px) {
    .bottom { left: 7%; right: 7%; bottom: 8%; }
    h3 { font-size: 76px; letter-spacing: -3px; }
  }
`;

const UniverseProgress = styled.div`
  position: absolute;
  z-index: 5;
  left: 5%;
  right: 5%;
  bottom: 25px;
  height: 1px;
  background: rgba(255,255,255,.35);
  span {
    display: block; height: 2px; width: 50%; background: white;
    transform-origin: left;
  }
  @media (max-width: 700px) { display: none; }
`;

/* =====================================================
   SÉLECTION NUMA — IMAGE PAR IMAGE
===================================================== */

const SelectionStage = styled.section`
  position: relative;
  height: ${({ $count }) => `${Math.max(1, $count) * 82}vh`};
  background: var(--paper);
  @media (max-width: 700px) { height: auto; }
`;

const SelectionSticky = styled.div`
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  @media (max-width: 700px) {
    position: relative; height: auto; overflow: visible; padding: 75px 0;
  }
`;

const SelectionHeader = styled.div`
  width: min(1440px, 91%);
  margin: 0 auto 22px;
  display: flex; justify-content: space-between; align-items: flex-end; gap: 20px;
  h2 {
    font-family: Georgia, serif; font-size: clamp(36px, 5vw, 65px);
    font-weight: 400; letter-spacing: -2.5px; line-height: .98; margin: 14px 0 0;
  }
  p { max-width: 300px; color: var(--muted); font-size: 12px; line-height: 1.8; margin: 0; }
  @media (max-width: 700px) { display: block; p { margin-top: 14px; } }
`;

const SelectionViewport = styled.div`
  position: relative;
  width: min(1440px, 91%);
  height: min(65vh, 680px);
  min-height: 410px;
  margin: 0 auto;
  overflow: hidden;
  background: #171717;
  @media (max-width: 700px) { height: 68vh; min-height: 440px; }
`;

const SelectionSlide = styled(motion.div)`
  position: absolute; inset: 0; overflow: hidden;
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
  &::after {
    content: ""; position: absolute; inset: 0;
    background: linear-gradient(0deg, rgba(0,0,0,.65), transparent 55%);
    pointer-events: none;
  }
  .caption {
    position: absolute; z-index: 2; left: 5%; right: 5%; bottom: 7%;
    color: white; display: flex; align-items: flex-end; justify-content: space-between; gap: 20px;
  }
  h3 { font-family: Georgia, serif; font-size: clamp(28px, 4vw, 52px); font-weight: 400; margin: 0 0 8px; }
  small { font-size: 9px; letter-spacing: 2px; text-transform: uppercase; }
  .price { font-size: 12px; letter-spacing: 1px; white-space: nowrap; }
`;

const SelectionProgress = styled.div`
  width: min(1440px, 91%);
  margin: 18px auto 0;
  display: flex; align-items: center; gap: 14px;
  .track { position: relative; flex: 1; height: 1px; background: var(--line); }
  .fill { position: absolute; left: 0; top: -1px; height: 2px; background: var(--accent); }
  .count { font-size: 9px; letter-spacing: 2px; color: var(--muted); min-width: 48px; text-align: right; }
  .dots { display: flex; gap: 7px; }
  button {
    appearance: none; border: 0; border-bottom: 1px solid var(--line);
    width: 22px; height: 8px; background: transparent; padding: 0; cursor: pointer;
  }
  button[aria-current="true"] { border-bottom: 2px solid var(--accent); }
`;

/* =====================================================
   PROMOTIONS — RAFale VISUELLE
===================================================== */

const Campaign = styled.section`
  min-height: 650px;
  position: relative;
  background: #171614;
  color: white;
  display: grid;
  grid-template-columns: 1.08fr .92fr;
  overflow: hidden;
  .visual { position: relative; width: 100%; min-height: 650px; overflow: hidden; background: #222; }
  .visual img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .visual::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent 60%, rgba(0,0,0,.2)); }
  .copy { display: flex; flex-direction: column; justify-content: center; padding: 80px 12%; }
  .copy small { color: #c5a984; letter-spacing: 3px; font-size: 10px; text-transform: uppercase; }
  h2 { font-family: Georgia, serif; font-size: clamp(45px, 6vw, 85px); line-height: .99; letter-spacing: -3px; font-weight: 400; margin: 30px 0; }
  p { color: rgba(255,255,255,.65); line-height: 2; font-size: 13px; max-width: 400px; }
  a { margin-top: 30px; display: inline-flex; align-items: center; gap: 20px; width: fit-content; padding-bottom: 12px; border-bottom: 1px solid #c5a984; color: white; text-decoration: none; text-transform: uppercase; letter-spacing: 2px; font-size: 10px; font-weight: 800; }
  @media (max-width: 750px) {
    grid-template-columns: 1fr;
    .visual { height: 54svh; min-height: 400px; }
    .copy { padding: 55px 8%; }
  }
`;

const PromoStack = styled.div`
  position: absolute; inset: 0;
  .promo-frame { position: absolute; inset: 0; overflow: hidden; }
  img { width: 100%; height: 100%; object-fit: cover; }
`;

/* =====================================================
   VIDÉOS
===================================================== */

const VideoSection = styled.section`
  width: 100%; padding: 100px 0 0; overflow: hidden;
  .video-shell {
    position: relative; width: 100%; height: 92svh; min-height: 500px;
    overflow: hidden; background: #171715;
  }
  video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .video-shell::after {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(0deg, rgba(0,0,0,.5), transparent 35%);
  }
  .controls {
    position: absolute; z-index: 3; left: 25px; right: 25px; bottom: 25px;
    display: flex; justify-content: space-between; align-items: center;
  }
  button {
    border: 1px solid rgba(255,255,255,.6); background: rgba(0,0,0,.28);
    backdrop-filter: blur(12px); color: white; width: 46px; height: 46px;
    border-radius: 50%; display: grid; place-items: center; cursor: pointer; transition: .3s;
  }
  button:hover { background: #fff; color: #000; }
  .video-title {
    color: var(--ink); display: flex; justify-content: space-between;
    align-items: center; gap: 20px; padding: 28px 5%;
  }
  h3 { font-family: Georgia, serif; font-weight: 400; font-size: clamp(27px, 4vw, 45px); margin: 10px 0 0; }
  .genres { display: flex; gap: 22px; }
  .genres button {
    width: auto; height: auto; border: none; border-radius: 0; color: var(--muted);
    background: none; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase;
    padding: 8px 0; border-bottom: 1px solid transparent;
  }
  .genres button.active { color: var(--accent); border-bottom-color: var(--accent); }
  @media (max-width: 650px) {
    padding-top: 75px;
    .video-shell { height: 75svh; min-height: 440px; }
    .video-title { align-items: flex-start; flex-direction: column; }
  }
`;

/* =====================================================
   BEST SELLERS
===================================================== */

const BestsellerSection = styled.section`
  width: 100%;
  background: ${({ $dark }) => ($dark ? "black" : "#fff")};
  .best-grid { display: grid; grid-template-columns: 1fr 1fr; align-items: stretch; }
  .best-main { position: relative; display: block; width: 100%; height: 680px; overflow: hidden; }
  .best-main img { width: 100%; height: 100%; object-fit: cover; transition: transform 1s; }
  .best-main:hover img { transform: scale(1.07); }
  .best-copy { padding: 60px 8%; display: flex; flex-direction: column; justify-content: center; }
  .best-copy h2 { font-family: Georgia, serif; font-weight: 400; font-size: clamp(43px, 5vw, 75px); line-height: 1; letter-spacing: -3px; }
  .best-copy p { color: var(--muted); line-height: 2; font-size: 13px; max-width: 400px; }
  .mini-list { display: flex; flex-direction: column; gap: 17px; margin-top: 45px; }
  .mini { display: flex; align-items: center; gap: 17px; text-decoration: none; color: var(--ink); border-bottom: 1px solid var(--line); padding-bottom: 15px; }
  .mini img { width: 76px; height: 88px; object-fit: cover; }
  .mini strong { font-family: Georgia, serif; font-size: 17px; font-weight: 400; }
  .mini small { display: block; margin-top: 8px; font-size: 11px; color: var(--muted); }
  @media (max-width: 800px) {
    .best-grid { grid-template-columns: 1fr; }
    .best-main { height: 550px; }
    .best-copy { padding: 45px 7%; }
  }
`;

/* =====================================================
   SERVICES & WHATSAPP
===================================================== */

const Benefits = styled.div`
  display: grid; grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
  article { padding: 40px 30px; border-right: 1px solid var(--line); }
  article:last-child { border: none; }
  .icon { color: var(--accent); font-size: 23px; }
  h3 { font-family: Georgia, serif; font-size: 22px; font-weight: 400; margin: 22px 0 10px; }
  p { color: var(--muted); font-size: 12px; line-height: 1.9; max-width: 270px; }
  @media (max-width: 750px) {
    grid-template-columns: 1fr;
    article { border-right: none; border-bottom: 1px solid var(--line); padding: 30px 10px; }
  }
`;

const WhatsApp = styled.a`
  position: fixed; z-index: 9999; right: 25px; bottom: 25px; width: 54px; height: 54px;
  display: grid; place-items: center; background: #20c76a; color: white; border-radius: 50%;
  box-shadow: 0 8px 30px rgba(0,0,0,.2); font-size: 25px; text-decoration: none;
  transition: transform .3s; &:hover { transform: translateY(-5px) scale(1.05); }
`;

/* =====================================================
   COMPOSANT PRINCIPAL
===================================================== */

export default function HomePremium() {
  const [products, setProducts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [precommandeDisponible, setPrecommandeDisponible] = useState(false);
  const [slide, setSlide] = useState(0);
  const [selectionIndex, setSelectionIndex] = useState(0);
  const [videoGenre, setVideoGenre] = useState("homme");
  const [videoIndex, setVideoIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);

  const { theme } = useContext(ThemeContext);
  const isDark = theme === "light";
  const videoRef = useRef(null);
  const selectionTouchStart = useRef(null);
  const reduceMotion = useReducedMotion();

  const heroRef = useRef(null);
  const universeRef = useRef(null);
  const selectionRef = useRef(null);
  const promoRef = useRef(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(heroProgress, [0, 1], ["0%", "24%"]);
  const heroScale = useTransform(heroProgress, [0, 1], [1.08, 1.2]);
  const heroTextY = useTransform(heroProgress, [0, 1], ["0%", "65%"]);
  const heroTextOpacity = useTransform(heroProgress, [0, .72, 1], [1, .7, 0]);

  const { scrollYProgress: universeProgress } = useScroll({
    target: universeRef,
    offset: ["start start", "end end"],
  });
  const universeX = useTransform(universeProgress, [0, 1], ["0%", "-50%"]);
  const universeBar = useTransform(universeProgress, [0, 1], ["0%", "100%"]);

  const { scrollYProgress: selectionProgress } = useScroll({
    target: selectionRef,
    offset: ["start start", "end end"],
  });

  const { scrollYProgress: promoProgress } = useScroll({
    target: promoRef,
    offset: ["start start", "end end"],
  });

  /* Chargement des données : logique API conservée */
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

      if (p.status === "fulfilled") setProducts(Array.isArray(p.value) ? p.value : []);
      if (v.status === "fulfilled") {
        setVideos(Array.isArray(v.value?.videos)
          ? v.value.videos.filter((x) => x?.url && x?.produitId)
          : []);
      }
      if (b.status === "fulfilled") {
        setBestSellers((Array.isArray(b.value) ? b.value : [])
          .filter((x) => x.bestSeller === true && x.disponible === true &&
            !isPreorder(x) && x.images?.[0]?.url).slice(0, 5));
      }
      if (pre.status === "fulfilled") {
        const data = pre.value;
        const models = Array.isArray(data) ? data : data.modeles || data.data || [];
        setPrecommandeDisponible(models.length > 0);
      }
    };
    load().catch(console.error);
    return () => { mounted = false; };
  }, []);

  const heroProducts = useMemo(
    () => products.filter((p) => p.hero && p.images?.[0]?.url),
    [products]
  );
  const heroProduct = heroProducts[slide] || heroProducts[0];
  const heroImage = media(heroProduct?.images?.[0]?.url);

  const menProducts = useMemo(
    () => products.filter((p) => genreOf(p.genre) === "homme" &&
      !isPreorder(p) && p.images?.[0]?.url), [products]
  );
  const womenProducts = useMemo(
    () => products.filter((p) => genreOf(p.genre) === "femme" &&
      !isPreorder(p) && p.images?.[0]?.url), [products]
  );

  const focusProducts = useMemo(() => {
    const ids = new Set(bestSellers.map((p) => String(p._id)));
    return products.filter((p) => !isPreorder(p) && p.images?.[0]?.url &&
      !ids.has(String(p._id))).slice(0, 8);
  }, [products, bestSellers]);

  const videosByGenre = useMemo(() => {
    const result = { homme: [], femme: [] };
    videos.forEach((video) => {
      const id = typeof video.produitId === "object"
        ? String(video.produitId?._id || video.produitId?.id || "")
        : String(video.produitId || "");
      const product = products.find((p) => String(p._id) === id);
      const genre = genreOf(product?.genre);
      if (product && result[genre]) {
        result[genre].push({ ...video, produit: product, videoUrl: media(video.url) });
      }
    });
    return result;
  }, [videos, products]);

  const activeVideos = videosByGenre[videoGenre] || [];
  const activeVideo = activeVideos[videoIndex];

  /* Slider Hero automatique */
  useEffect(() => {
    if (heroProducts.length <= 1 || reduceMotion) return;
    const timer = setInterval(() => setSlide((i) => (i + 1) % heroProducts.length), 6500);
    return () => clearInterval(timer);
  }, [heroProducts.length, reduceMotion]);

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
    video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [activeVideo?._id, activeVideo?.url]);

  /* Sélection : index synchronisé au scroll vertical */
  useEffect(() => {
    if (!focusProducts.length) return;
    const unsubscribe = selectionProgress.on("change", (progress) => {
      const next = Math.min(
        focusProducts.length - 1,
        Math.max(0, Math.floor(progress * focusProducts.length))
      );
      setSelectionIndex((current) => current === next ? current : next);
    });
    return () => unsubscribe();
  }, [selectionProgress, focusProducts.length]);

  /* Promotions : progression liée au scroll */
  const promoImages = useMemo(() => {
    const candidates = [...focusProducts, ...menProducts, ...womenProducts]
      .filter((p) => p.images?.[0]?.url);
    const unique = [];
    const seen = new Set();
    candidates.forEach((p) => {
      const id = String(p._id);
      if (!seen.has(id)) { seen.add(id); unique.push(p); }
    });
    return unique.slice(0, 5);
  }, [focusProducts, menProducts, womenProducts]);

  const [promoIndex, setPromoIndex] = useState(0);
  useEffect(() => {
    if (!promoImages.length) return;
    const unsubscribe = promoProgress.on("change", (progress) => {
      const next = Math.min(promoImages.length - 1,
        Math.max(0, Math.floor(progress * promoImages.length)));
      setPromoIndex((current) => current === next ? current : next);
    });
    return () => unsubscribe();
  }, [promoProgress, promoImages.length]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().then(() => setPlaying(true)).catch(() => {});
    else { video.pause(); setPlaying(false); }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const nextVideo = () => {
    if (activeVideos.length > 1) setVideoIndex((i) => (i + 1) % activeVideos.length);
  };

  const changeSelection = (next) => {
    setSelectionIndex(next);
    if (selectionRef.current && window.matchMedia("(max-width: 700px)").matches) {
      const node = selectionRef.current.querySelector(`[data-selection="${next}"]`);
      node?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }
  };

  const handleSelectionTouchStart = (event) => {
    selectionTouchStart.current = event.touches[0].clientX;
  };
  const handleSelectionTouchEnd = (event) => {
    if (selectionTouchStart.current == null) return;
    const delta = event.changedTouches[0].clientX - selectionTouchStart.current;
    if (Math.abs(delta) > 45) {
      setSelectionIndex((i) => Math.max(0, Math.min(focusProducts.length - 1, i + (delta < 0 ? 1 : -1))));
    }
    selectionTouchStart.current = null;
  };

  return (
    <Page $dark={isDark}>
      {/* HERO CINÉMATIQUE */}
      <Hero ref={heroRef}>
        <AnimatePresence mode="wait">
          {heroImage && (
            <motion.img
              key={heroImage}
              className="hero-image"
              src={heroImage}
              alt="Campagne et collection NUMA"
              style={{ y: reduceMotion ? 0 : heroY, scale: reduceMotion ? 1 : heroScale }}
              initial={reduceMotion ? false : { opacity: 0, scale: 1.14, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1.08, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.03, filter: "blur(4px)" }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
        </AnimatePresence>
        <div className="hero-overlay" />
        <div className="hero-grain" />
        <motion.div
          className="hero-content"
          style={{ y: reduceMotion ? 0 : heroTextY, opacity: reduceMotion ? 1 : heroTextOpacity }}
        >
          <motion.small
            initial={reduceMotion ? false : { opacity: 0, y: 18, letterSpacing: 8 }}
            animate={{ opacity: 1, y: 0, letterSpacing: 4 }}
            transition={{ duration: 1, delay: .25 }}
          >
            NUMA — L'EXPRESSION DU STYLE
          </motion.small>
          <motion.h1
            key={heroProduct?._id || "numa"}
            initial={reduceMotion ? false : { opacity: 0, y: 45, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: .95, delay: .15, ease: [0.22, 1, 0.36, 1] }}
          >
            {heroProduct?.title || "L'élégance en mouvement."}
          </motion.h1>
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .8, delay: .55 }}
          >
            Des pièces choisies pour affirmer votre allure. Découvrez l'univers NUMA.
          </motion.p>
        </motion.div>
        <div className="hero-scroll">Défiler pour découvrir</div>
        {heroProducts.length > 1 && (
          <div className="hero-index">
            {String(slide + 1).padStart(2, "0")} / {String(heroProducts.length).padStart(2, "0")}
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
      <Intro>
        <Container>
          <Reveal><div className="number">01 — NOTRE VISION</div></Reveal>
          <Reveal delay={.15}>
            <h2>Le style n'est pas une tendance. C'est une <em>signature.</em></h2>
          </Reveal>
          <Reveal delay={.3}>
            <p>
              NUMA célèbre une mode contemporaine, expressive et intemporelle.
              Des pièces sélectionnées pour celles et ceux qui savent que chaque détail compte.
            </p>
          </Reveal>
        </Container>
      </Intro>

      {/* UNIVERS HOMME / FEMME — GALERIE HORIZONTALE */}
      <UniverseStage ref={universeRef}>
        <UniverseSticky>
          <UniverseTrack style={{ x: reduceMotion ? "0%" : universeX }}>
            <UniverseCard to="/homme">
              {menProducts[0]?.images?.[0]?.url && (
                <motion.img
                  src={media(menProducts[0].images[0].url)}
                  alt="Collection Homme NUMA"
                  loading="lazy"
                  initial={reduceMotion ? false : { scale: 1.15 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5 }}
                />
              )}
              <div className="shade" />
              <div className="top">01 / MENSWEAR — NUMA</div>
              <div className="bottom">
                <div><div className="sub">L'allure au masculin</div><h3>Homme</h3></div>
              </div>
            </UniverseCard>
            <UniverseCard to="/femme">
              {womenProducts[0]?.images?.[0]?.url && (
                <motion.img
                  src={media(womenProducts[0].images[0].url)}
                  alt="Collection Femme NUMA"
                  loading="lazy"
                  initial={reduceMotion ? false : { scale: 1.15 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5 }}
                />
              )}
              <div className="shade" />
              <div className="top">02 / WOMENSWEAR — NUMA</div>
              <div className="bottom">
                <div><div className="sub">L'expression au féminin</div><h3>Femme</h3></div>
              </div>
            </UniverseCard>
          </UniverseTrack>
          <UniverseProgress><motion.span style={{ scaleX: reduceMotion ? 1 : universeBar }} /></UniverseProgress>
        </UniverseSticky>
      </UniverseStage>

      {/* SÉLECTION NUMA — UN VISUEL À LA FOIS */}
      <SelectionStage ref={selectionRef} $count={focusProducts.length || 1}>
        <SelectionSticky>
          <SelectionHeader>
            <div>
              <Eyebrow>LA SÉLECTION NUMA</Eyebrow>
              <h2>Des pièces.<br />Du caractère.</h2>
            </div>
            <p>Une sélection de créations qui conjuguent silhouette, matière et personnalité.</p>
          </SelectionHeader>

          {focusProducts.length > 0 ? (
            <>
              <SelectionViewport
                onTouchStart={handleSelectionTouchStart}
                onTouchEnd={handleSelectionTouchEnd}
              >
                <AnimatePresence mode="sync">
                  {focusProducts[selectionIndex] && (
                    <SelectionSlide
                      key={focusProducts[selectionIndex]._id}
                      data-selection={selectionIndex}
                      initial={reduceMotion ? false : { opacity: 0, x: 90, scale: .96, clipPath: "inset(0 0 0 18%)" }}
                      animate={{ opacity: 1, x: 0, scale: 1, clipPath: "inset(0 0 0 0%)" }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -90, scale: 1.025, clipPath: "inset(0 18% 0 0)" }}
                      transition={{ duration: .75, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        to={`/produit/${focusProducts[selectionIndex]._id}`}
                        aria-label={`Découvrir ${focusProducts[selectionIndex].title}`}
                        style={{ position: "absolute", inset: 0, zIndex: 1 }}
                      />
                      <motion.img
                        src={media(focusProducts[selectionIndex].images?.[0]?.url)}
                        alt={focusProducts[selectionIndex].title}
                        loading="lazy"
                        initial={reduceMotion ? false : { scale: 1.12 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 1.2 }}
                      />
                      <div className="caption">
                        <div>
                          <small>{genreOf(focusProducts[selectionIndex].genre) === "femme" ? "Femme" : "Homme"} / Sélection NUMA</small>
                          <h3>{focusProducts[selectionIndex].title}</h3>
                        </div>
                        <div className="price">
                          {Number(focusProducts[selectionIndex].price || 0).toLocaleString("fr-FR")} FCFA
                        </div>
                      </div>
                    </SelectionSlide>
                  )}
                </AnimatePresence>
              </SelectionViewport>
              <SelectionProgress>
                <div className="track">
                  <motion.div
                    className="fill"
                    animate={{ width: `${((selectionIndex + 1) / focusProducts.length) * 100}%` }}
                    transition={{ duration: .35 }}
                  />
                </div>
                <div className="dots">
                  {focusProducts.map((product, index) => (
                    <button
                      key={product._id}
                      type="button"
                      aria-label={`Afficher le produit ${index + 1}`}
                      aria-current={selectionIndex === index}
                      onClick={() => changeSelection(index)}
                    />
                  ))}
                </div>
                <span className="count">{String(selectionIndex + 1).padStart(2, "0")} / {String(focusProducts.length).padStart(2, "0")}</span>
              </SelectionProgress>
            </>
          ) : (
            <Container><p>Aucun produit disponible actuellement.</p></Container>
          )}
          <Container>
            <div style={{ textAlign: "center", marginTop: 25 }}>
              <TextLink to="/collections">Voir toute la collection <ArrowRight size={16} /></TextLink>
            </div>
          </Container>
        </SelectionSticky>
      </SelectionStage>

      {/* PROMOTIONS — IMAGES QUI SE SUCCÈDENT AU SCROLL */}
      <div ref={promoRef} style={{ height: promoImages.length > 1 ? `${promoImages.length * 75}vh` : "auto", position: "relative" }}>
        <div style={{ position: "sticky", top: 0 }}>
          <Campaign>
            <div className="visual">
              {promoImages.length > 0 ? (
                <PromoStack>
                  <AnimatePresence mode="sync">
                    <motion.div
                      className="promo-frame"
                      key={promoImages[promoIndex]?._id || promoIndex}
                      initial={reduceMotion ? false : { opacity: 0, x: 180, rotate: 2, scale: .9, filter: "blur(8px)" }}
                      animate={{ opacity: 1, x: 0, rotate: 0, scale: 1, filter: "blur(0px)" }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -150, rotate: -2, scale: 1.04, filter: "blur(5px)" }}
                      transition={{ duration: .65, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <img
                        src={media(promoImages[promoIndex]?.images?.[0]?.url)}
                        alt={promoImages[promoIndex]?.title || "Campagne NUMA"}
                        loading="lazy"
                      />
                    </motion.div>
                  </AnimatePresence>
                </PromoStack>
              ) : null}
            </div>
            <Reveal className="copy" y={45}>
              <small>03 — L'ESPRIT NUMA</small>
              <h2>Nos promotions</h2>
              <p>Découvrez nos offres et promotions sur une sélection de pièces.</p>
              <Link to="/promo">Explorer les promotions <ArrowRight size={17} /></Link>
            </Reveal>
          </Campaign>
        </div>
      </div>

      {/* VIDÉOS — IMMERSION PLEIN ÉCRAN */}
      <VideoSection>
        <Container>
          <Reveal>
            <SectionHeading>
              <div>
                <Eyebrow>NUMA EN MOUVEMENT</Eyebrow>
                <h2>Une autre façon<br />de voir la mode.</h2>
              </div>
              <p>Découvrez nos créations autrement, à travers nos vidéos et nos campagnes.</p>
            </SectionHeading>
          </Reveal>
        </Container>

        {activeVideo ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeVideo._id}
              className="video-shell"
              initial={reduceMotion ? false : { opacity: 0, scale: 1.04, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              viewport={{ once: true, amount: .15 }}
              exit={{ opacity: 0, scale: .98 }}
              transition={{ duration: .8 }}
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
                  <button onClick={toggleMute} aria-label="Activer ou couper le son">
                    {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                </div>
                {activeVideos.length > 1 && (
                  <button onClick={nextVideo} aria-label="Vidéo suivante"><ArrowRight size={19} /></button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div style={{ padding: 80, textAlign: "center", background: "var(--surface)", color: "var(--muted)" }}>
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
                initial={reduceMotion ? false : { scale: 1.14 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.4 }}
              />
            </Link>
            <Reveal className="best-copy" y={55}>
              <Eyebrow>LES PLUS APPRÉCIÉS</Eyebrow>
              <h2>Les incontournables NUMA.</h2>
              <p>Les pièces qui séduisent, inspirent et deviennent rapidement indispensables.</p>
              <TextLink to="/new">Découvrir les nouveautés <ArrowRight size={16} /></TextLink>
              <div className="mini-list">
                {bestSellers.slice(0, 4).map((product, index) => (
                  <motion.div
                    key={product._id}
                    initial={reduceMotion ? false : { opacity: 0, x: 35 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * .12 }}
                  >
                    <Link className="mini" to={`/produit/${product._id}`}>
                      <img src={media(product.images?.[0]?.url)} alt={product.title} loading="lazy" />
                      <div>
                        <strong>{product.title}</strong>
                        <small>{Number(product.price || 0).toLocaleString("fr-FR")} FCFA</small>
                      </div>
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
            <Campaign>
              <motion.div
                className="visual"
                initial={reduceMotion ? false : { opacity: 0, scale: 1.08 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2 }}
              >
                {heroProduct?.images?.[0]?.url && (
                  <img src={media(heroProduct.images[0].url)} alt="Précommandes NUMA" loading="lazy" />
                )}
              </motion.div>
              <Reveal className="copy">
                <small>ÉDITIONS À VENIR</small>
                <h2>Les prochaines pièces se préparent.</h2>
                <p>Accédez à nos modèles disponibles en précommande et soyez parmi les premiers à les découvrir.</p>
                <Link to="/precommande">Découvrir les précommandes <ArrowRight size={17} /></Link>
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
                <h2>Une expérience<br />à la hauteur de vos attentes.</h2>
              </div>
              <p>Bien plus qu'une collection, une expérience pensée pour vous accompagner à chaque étape.</p>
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
              <Reveal key={item.title} delay={index * .12}>
                <motion.article
                  whileHover={reduceMotion ? undefined : { y: -8 }}
                  transition={{ duration: .3 }}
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
        initial={reduceMotion ? false : { opacity: 0, scale: .5 }}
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
