import React, { useContext, useEffect, useState,useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import styled, { keyframes, css } from "styled-components";

import {
  FiShoppingBag,
  FiUser,
  FiSun,
  FiMoon,
  FiX,
  FiSearch,
  FiMenu,
  FiArrowUpRight,
  FiCheck,
  FiBookmark,
  FiChevronDown,
} from "react-icons/fi";

import { HiBookmark } from "react-icons/hi2";

import { ThemeContext, PanierContext } from "../../Utils/Context";
import MegaMenu from "../../components/Header/MegaMenu/MegaMenu";

const HEADER_HEIGHT = 76;
const TOPBAR_HEIGHT = 50;

/* =========================
   ANIMATIONS
========================= */

const marquee = keyframes`
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
`;

const fadeSlide = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const menuReveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const successReveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

/* =========================
   TOP BAR
========================= */

const TopBar = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: ${TOPBAR_HEIGHT}px;
  z-index: 10001;

  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  color: ${({ $textColor }) => $textColor || "#fff"};
  background: ${({ $cartFeedback, $accentColor }) =>
    $cartFeedback ? $accentColor : "#171717"};

  font-size: 10px;
  letter-spacing: 1.6px;
  text-transform: uppercase;

  transition:
    background 0.45s ease,
    color 0.45s ease;

  @media (max-width: 768px) {
    height: 46px;
    font-size: 9px;
    letter-spacing: 1px;
  }
`;

const TopBarTrack = styled.div`
  display: flex;
  width: max-content;
  white-space: nowrap;
  animation: ${marquee} 28s linear infinite;

  &:hover {
    animation-play-state: paused;
  }
`;

const TopBarGroup = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
`;

const TopBarMessage = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 0 35px;
  color: #fff;
  text-decoration: none;
  transition: opacity 0.3s ease;

  &:hover {
    opacity: 0.7;
  }

  span {
    color: #fff;
    font-weight: 700;
  }

  @media (max-width: 768px) {
    padding: 0 22px;
    gap: 6px;
  }
`;

const TopBarDot = styled.span`
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #fff;
  flex-shrink: 0;
`;

const CartSuccessMessage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  width: 100%;
  height: 100%;
  padding: 0 42px;

  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.2px;
  text-align: center;

  animation: ${successReveal} 0.35s ease both;

  svg {
    flex-shrink: 0;
    font-size: 15px;
    stroke-width: 2.5;
  }

  a {
    color: inherit;
    margin-left: 8px;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  @media (max-width: 768px) {
    font-size: 9px;
    letter-spacing: 0.8px;
    gap: 8px;
  }
`;

const CloseTopBar = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;

  border: none;
  background: transparent;
  color: inherit;

  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;

  &:hover {
    opacity: 0.6;
  }
`;

/* =========================
   HEADER
========================= */

const HeaderWrapper = styled.header`
  position: fixed;

  top: ${({ $hidden, $topBarVisible }) => {
    if ($hidden) return "-76px";
    return $topBarVisible ? `${TOPBAR_HEIGHT}px` : "0px";
  }};

  left: 0;
  width: 100%;
  height: ${HEADER_HEIGHT}px;
  z-index: 10000;
  box-sizing: border-box;

  transition:
    top 0.4s ease,
    background 0.35s ease,
    box-shadow 0.35s ease,
    border-color 0.35s ease;

  background: ${({ $transparent, $isdark }) =>
    $transparent
      ? "transparent"
      : $isdark
        ? "rgba(255,255,255,0.94)"
        : "rgba(20,20,20,0.94)"};

  backdrop-filter: ${({ $transparent }) =>
    $transparent ? "none" : "blur(18px)"};

  border-bottom: ${({ $transparent, $isdark }) =>
    $transparent
      ? "1px solid transparent"
      : $isdark
        ? "1px solid rgba(0,0,0,0.06)"
        : "1px solid rgba(255,255,255,0.09)"};

  box-shadow: ${({ $transparent }) =>
    $transparent ? "none" : "0 8px 35px rgba(0,0,0,0.045)"};

  @media (max-width: 768px) {
    height: 68px;

    top: ${({ $hidden, $topBarVisible }) => {
      if ($hidden) return "-68px";
      return $topBarVisible ? "46px" : "0px";
    }};
  }
`;

const HeaderInner = styled.div`
  width: min(1440px, 94%);
  height: 100%;
  margin: auto;

  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;

  @media (max-width: 900px) {
    position: relative;
    display: flex;
    justify-content: space-between;
    width: 100%;
    padding: 0 4%;
    box-sizing: border-box;
  }
`;

/* =========================
   NAVIGATION DESKTOP
========================= */

const DesktopNav = styled.nav`
  display: flex;
  align-items: center;
  gap: 22px;

  @media (max-width: 1100px) {
    gap: 13px;
  }

  @media (max-width: 900px) {
    display: none;
  }
`;

const NavLink = styled(Link)`
  position: relative;
  color: ${({ $isdark }) => ($isdark ? "#202020" : "#fff")};
  text-decoration: none;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  transition: opacity 0.3s ease;
  padding: 8px 0;
  white-space: nowrap;

  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: 2px;
    width: 0;
    height: 1px;
    background: currentColor;
    transition: width 0.3s ease;
  }

  &:hover::after {
    width: 100%;
  }

  &:hover {
    opacity: 0.65;
  }
`;

/* =========================
   LOGO
========================= */

const Logo = styled(Link)`
  color: ${({ $isdark }) => ($isdark ? "#171717" : "#fff")};
  text-decoration: none;
  font-family: "Times New Roman", serif;
  font-size: 34px;
  font-weight: 500;
  letter-spacing: 8px;
  padding-left: 8px;
  line-height: 1;

  @media (max-width: 768px) {
    font-size: 27px;
    letter-spacing: 6px;
  }
`;

/* =========================
   ACTIONS
========================= */

const HeaderActions = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 19px;

  @media (max-width: 768px) {
    gap: 13px;
  }
`;

const IconButton = styled.button`
  position: relative;
  border: none;
  background: transparent;
  color: ${({ $isdark }) => ($isdark ? "#202020" : "#fff")};
  cursor: pointer;
  padding: 5px;

  display: flex;
  align-items: center;
  justify-content: center;

  font-size: 19px;
  transition:
    transform 0.3s ease,
    opacity 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    opacity: 0.65;
  }
`;

const CartCount = styled.span`
  position: absolute;
  top: -5px;
  right: -7px;

  min-width: 16px;
  height: 16px;
  padding: 0 4px;

  border-radius: 50px;
  background: #171717;
  color: #fff;

  font-size: 9px;
  font-weight: 700;

  display: flex;
  align-items: center;
  justify-content: center;
`;

const MobileMenuButton = styled(IconButton)`
  display: none;

  @media (max-width: 900px) {
    display: flex;
    flex-shrink: 0;
    margin: 0;
    padding: 5px;
  }
`;

const DesktopOnly = styled.div`
  display: flex;

  @media (max-width: 900px) {
    display: none;
  }
`;

/* =========================
   SEARCH
========================= */

const SearchPanel = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  padding: 24px 5%;

  background: ${({ $isdark }) => ($isdark ? "#fff" : "#191919")};

  border-top: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)"};

  animation: ${fadeSlide} 0.3s ease both;
`;

const SearchForm = styled.form`
  width: min(650px, 100%);
  margin: auto;

  display: flex;
  align-items: center;

  border-bottom: 1px solid
    ${({ $isdark }) => ($isdark ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.4)")};
`;

const SearchInput = styled.input`
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  padding: 14px 4px;

  color: ${({ $isdark }) => ($isdark ? "#171717" : "#fff")};
  font-size: 16px;
  letter-spacing: 1px;

  &::placeholder {
    color: ${({ $isdark }) => ($isdark ? "#888" : "rgba(255,255,255,0.55)")};
  }
`;

const SearchSubmit = styled.button`
  border: none;
  background: transparent;
  color: ${({ $isdark }) => ($isdark ? "#171717" : "#fff")};
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
`;

/* =========================
   MOBILE MENU
========================= */

const MobileOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10002;

  background: ${({ $isdark }) => ($isdark ? "#fff" : "#171717")};
  color: ${({ $isdark }) => ($isdark ? "#171717" : "#fff")};

  display: ${({ $open }) => ($open ? "flex" : "none")};
  flex-direction: column;

  padding: 30px 8% 45px;

  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
`;

const MobileMenuHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 45px;
`;

const MobileLogo = styled.div`
  font-family: "Times New Roman", serif;
  font-size: 27px;
  letter-spacing: 3px;
  margin-top: 14px;
  transform: translateY(5px);
`;

const MobileClose = styled.button`
  border: none;
  background: transparent;
  color: inherit;
  margin-top: 15px;
  font-size: 25px;
  cursor: pointer;
`;

const MobileLinks = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 0;
`;

const MenuLink = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 19px 0;

  border-bottom: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.15)"};

  color: inherit;
  text-decoration: none;

  font-family: "Times New Roman", serif;
  font-size: clamp(25px, 7vw, 38px);
  letter-spacing: 1px;

  animation: ${({ $open }) =>
    $open
      ? css`
          ${menuReveal} 0.6s ease both
        `
      : "none"};

  &:hover {
    opacity: 0.55;
  }

  svg {
    font-size: 19px;
  }
`;

/* Déclencheurs des rubriques Homme / Femme / Collections */

const MobileAccordionButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 19px 0;

  border: none;
  border-bottom: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.15)"};

  background: transparent;
  color: inherit;
  cursor: pointer;
  text-align: left;

  font-family: "Times New Roman", serif;
  font-size: clamp(25px, 7vw, 38px);
  letter-spacing: 1px;

  svg {
    font-size: 19px;
    transition: transform 0.25s ease;
    transform: ${({ $expanded }) =>
      $expanded ? "rotate(180deg)" : "rotate(0deg)"};
  }
`;

const MobileSubmenu = styled.div`
  display: ${({ $expanded }) => ($expanded ? "flex" : "none")};
  flex-direction: column;
  gap: 0;

  padding: 8px 0 15px 16px;

  border-bottom: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.15)"};

  animation: ${fadeSlide} 0.25s ease both;
`;

const MobileSubmenuLink = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 12px 0;

  color: inherit;
  opacity: 0.78;
  text-decoration: none;

  font-size: 15px;
  letter-spacing: 1px;

  &:hover {
    opacity: 1;
  }

  svg {
    font-size: 14px;
  }
`;

const MobileFooter = styled.div`
  margin-top: auto;
  padding-top: 40px;

  display: flex;
  flex-direction: column;
  gap: 16px;

  font-size: 11px;
  letter-spacing: 2px;
  text-transform: uppercase;
  opacity: 0.7;

  padding-bottom: 20px;
`;

const MobileFooterLink = styled(Link)`
  color: inherit;
  text-decoration: none;
`;

/* =========================
   CONTRASTE COULEUR
========================= */

const getReadableTextColor = (hexColor) => {
  if (!hexColor || typeof hexColor !== "string") {
    return "#ffffff";
  }

  let hex = hexColor.trim().replace("#", "");

  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }

  if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
    return "#ffffff";
  }

  const red = parseInt(hex.substring(0, 2), 16) / 255;
  const green = parseInt(hex.substring(2, 4), 16) / 255;
  const blue = parseInt(hex.substring(4, 6), 16) / 255;

  const linearize = (value) =>
    value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);

  const luminance =
    0.2126 * linearize(red) +
    0.7152 * linearize(green) +
    0.0722 * linearize(blue);

  return luminance > 0.45 ? "#171717" : "#ffffff";
};

/* =========================
   DONNÉES DU MENU MOBILE
========================= */

const mobileMenuData = {
  Homme: [
    { label: "Toutes les pièces", path: "/homme?categorie=tout&section=homme" },
    { label: "Hauts", path: "/homme?categorie=haut&section=homme" },
    { label: "Bas", path: "/homme?categorie=bas&section=homme" },
    { label: "Chaussures", path: "/homme?categorie=chaussure&section=homme" },
  ],

  Femme: [
    { label: "Toutes les pièces", path: "/femme?categorie=tout&section=femme" },
    { label: "Hauts", path: "/femme?categorie=haut&section=femme" },
    { label: "Bas", path: "/femme?categorie=bas&section=femme" },
    { label: "Robes", path: "/femme?categorie=robe&section=femme" },
    { label: "Chaussures", path: "/femme?categorie=chaussure&section=femme" },
  ],

 Collections: [
  { label: "Toutes les collections", path: "/collections?section=collection" },
  { label: "Nouveautés Homme", path: "/collections?genre=homme&collection=new&section=collection" },
  { label: "Nouveautés Femme", path: "/collections?genre=femme&collection=new&section=collection" },
  { label: "Promotions Homme", path: "/collections?genre=homme&collection=promo&section=collection" },
  { label: "Promotions Femme", path: "/collections?genre=femme&collection=promo&section=collection" },
  { label: "Essentiels Homme", path: "/collections?genre=homme&section=collection" },
  { label: "Essentiels Femme", path: "/collections?genre=femme&section=collection" },
],
};

/* =========================
   COMPONENT HEADER
========================= */

function Header() {
  const themeContext = useContext(ThemeContext);
  const panierContext = useContext(PanierContext);

  const theme = themeContext?.theme;
  const ajouter = panierContext?.ajouter || [];

  const navigate = useNavigate();
  const location = useLocation();

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const [topBarVisible, setTopBarVisible] = useState(true);
  const [cartFeedback, setCartFeedback] = useState(null);

  const $isdark = theme === "dark";
  const isHome = location.pathname === "/";
  const isFavoritesPage = location.pathname === "/favoris";

  const totalItems = Array.isArray(ajouter)
    ? ajouter.reduce((acc, item) => acc + (Number(item.quantite) || 0), 0)
    : 0;

  /* =========================
     HAUTEUR TOP BAR
  ========================= */

  useEffect(() => {
    const root = document.documentElement;

    const previousDesktopValue = root.style.getPropertyValue(
      "--numa-topbar-height",
    );

    const previousMobileValue = root.style.getPropertyValue(
      "--numa-topbar-height-mobile",
    );

    root.style.setProperty(
      "--numa-topbar-height",
      topBarVisible ? "50px" : "0px",
    );

    root.style.setProperty(
      "--numa-topbar-height-mobile",
      topBarVisible ? "46px" : "0px",
    );

    return () => {
      if (previousDesktopValue) {
        root.style.setProperty("--numa-topbar-height", previousDesktopValue);
      } else {
        root.style.removeProperty("--numa-topbar-height");
      }

      if (previousMobileValue) {
        root.style.setProperty(
          "--numa-topbar-height-mobile",
          previousMobileValue,
        );
      } else {
        root.style.removeProperty("--numa-topbar-height-mobile");
      }
    };
  }, [topBarVisible]);

  /* =========================
     ÉCOUTE AJOUT AU PANIER
  ========================= */

  useEffect(() => {
    let feedbackTimer = null;

    const handleCartAdded = (event) => {
      const detail = event.detail || {};

      const accentColor =
        typeof detail.accentColor === "string" && detail.accentColor.trim()
          ? detail.accentColor.trim()
          : "#171717";

      setCartFeedback({
        accentColor,
        textColor: getReadableTextColor(accentColor),
      });

      if (feedbackTimer) {
        window.clearTimeout(feedbackTimer);
      }

      feedbackTimer = window.setTimeout(() => {
        setCartFeedback(null);
        feedbackTimer = null;
      }, 3500);
    };

    window.addEventListener("numa:cart-added", handleCartAdded);

    return () => {
      window.removeEventListener("numa:cart-added", handleCartAdded);

      if (feedbackTimer) {
        window.clearTimeout(feedbackTimer);
      }
    };
  }, []);

  /* =========================
     SCROLL HEADER
  ========================= */

  const lastScrollYRef = useRef(0);

useEffect(() => {
  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    setScrolled(currentScrollY > 20);

    if (currentScrollY < 80) {
      setHidden(false);
    } else if (currentScrollY > lastScrollYRef.current) {
      setHidden(true);
    } else {
      setHidden(false);
    }

    lastScrollYRef.current = currentScrollY;
  };

  window.addEventListener("scroll", handleScroll, {
    passive: true,
  });

  return () => {
    window.removeEventListener("scroll", handleScroll);
  };
}, []);

useEffect(() => {
  lastScrollYRef.current = 0;
  setHidden(false);
  setScrolled(false);
}, [location.key]);

/* =========================
   MOBILE SCROLL LOCK
========================= */

const savedScrollY = useRef(0);
const latestLocationKey = useRef(location.key);

// Toujours connaître la route actuellement affichée
latestLocationKey.current = location.key;

useEffect(() => {
  if (!menuOpen) return;

  // Mémoriser la route et la position à l'ouverture
  const openedOnLocationKey = location.key;
  savedScrollY.current = window.scrollY;

  const body = document.body;
  const html = document.documentElement;

  const previousBodyStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
  };

  const previousHtmlOverflow = html.style.overflow;

  body.style.position = "fixed";
  body.style.top = `-${savedScrollY.current}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";

  html.style.overflow = "hidden";

  return () => {
    // Toujours libérer le scroll
    Object.assign(body.style, previousBodyStyles);
    html.style.overflow = previousHtmlOverflow;

    // Restaurer uniquement si on est toujours sur la même page
    // Si une navigation a eu lieu, ScrollToTop gère le déplacement.
    if (latestLocationKey.current === openedOnLocationKey) {
      window.scrollTo({
        top: savedScrollY.current,
        left: 0,
        behavior: "auto",
      });
    }
  };
}, [menuOpen]);


  /* =========================
     FERMETURE APRÈS NAVIGATION
  ========================= */

  useEffect(() => {
    setMenuOpen(false);
    setMobileExpanded(null);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  /* =========================
     RECHERCHE
  ========================= */

  const handleSearch = (e) => {
    e.preventDefault();

    const value = searchValue.trim();

    if (!value) return;

    navigate(`/search?q=${encodeURIComponent(value)}`);
    setSearchValue("");
    setSearchOpen(false);
    setMenuOpen(false);
  };

  /* =========================
     THÈME
  ========================= */

  const toggleTheme = () => {
    const changeTheme =
      themeContext?.themeToglle ?? themeContext?.ToggleTheme ?? (() => {});

    changeTheme();
  };

  /* =========================
     MENU MOBILE ACCORDÉON
  ========================= */

  const toggleMobileSection = (section) => {
    setMobileExpanded((previous) => (previous === section ? null : section));
  };

  const closeMobileMenu = () => {
    setMenuOpen(false);
    setMobileExpanded(null);
  };

  /* =========================
     LIENS DIRECTS
  ========================= */

  const directMobileLinks = [
    { label: "Accueil", path: "/" },
    { label: "Nouveautés", path: "/new" },
    { label: "Promotions", path: "/promo" },
  ];

  return (
    <>
      {/* =========================
          TOP BAR
      ========================= */}

      {topBarVisible && (
        <TopBar
          $cartFeedback={Boolean(cartFeedback)}
          $accentColor={cartFeedback?.accentColor}
          $textColor={cartFeedback?.textColor}
        >
          {cartFeedback ? (
            <CartSuccessMessage key="cart-success">
              <FiCheck />
              <span>
                Produit ajouté au panier.
                <Link to="/panier">Voir panier</Link>
              </span>
            </CartSuccessMessage>
          ) : (
            <TopBarTrack>
              {[0, 1].map((group) => (
                <TopBarGroup key={group}>
                  <TopBarMessage to="/paiement-3x">
                    <span>NUMA PRIVILEGE</span>
                    Paiement en 3 fois : profitez maintenant, payez à votre
                    rythme
                    <FiArrowUpRight />
                  </TopBarMessage>

                  <TopBarDot />

                  <TopBarMessage to="/paiement-3x">
                    Paiement à la livraison également disponible
                    <FiArrowUpRight />
                  </TopBarMessage>

                  <TopBarDot />

                  <TopBarMessage to="/collections">
                    Découvrez nos collections exclusives
                    <FiArrowUpRight />
                  </TopBarMessage>

                  <TopBarDot />
                </TopBarGroup>
              ))}
            </TopBarTrack>
          )}

          <CloseTopBar
            type="button"
            onClick={() => setTopBarVisible(false)}
            aria-label="Fermer le bandeau"
          >
            <FiX />
          </CloseTopBar>
        </TopBar>
      )}

      {/* =========================
          HEADER PRINCIPAL
      ========================= */}

      <HeaderWrapper
        $hidden={hidden}
        $transparent={isHome && !scrolled}
        $isdark={$isdark}
        $topBarVisible={topBarVisible}
      >
        <HeaderInner>
          {/* NAVIGATION DESKTOP */}

          <DesktopNav>
            <NavLink to="/" $isdark={$isdark}>
              Accueil
            </NavLink>

            {/* Le MegaMenu gère Homme, Femme et Collections */}
            <MegaMenu />

            <NavLink to="/new" $isdark={$isdark}>
              Nouveautés
            </NavLink>

            <NavLink to="/promo" $isdark={$isdark}>
              Promotions
            </NavLink>
          </DesktopNav>

          {/* BOUTON MENU MOBILE */}

          <MobileMenuButton
            type="button"
            $isdark={$isdark}
            onClick={() => setMenuOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <FiMenu />
          </MobileMenuButton>

          {/* LOGO */}

          <Logo to="/" $isdark={$isdark}>
            NUMA
          </Logo>

          {/* ACTIONS */}

          <HeaderActions>
            <DesktopOnly>
              <IconButton
                type="button"
                $isdark={$isdark}
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Rechercher"
              >
                <FiSearch />
              </IconButton>
            </DesktopOnly>

            <DesktopOnly>
              <IconButton
                type="button"
                $isdark={$isdark}
                onClick={toggleTheme}
                aria-label="Changer le thème"
              >
                {$isdark ? <FiMoon /> : <FiSun />}
              </IconButton>
            </DesktopOnly>

            <DesktopOnly>
              <IconButton
                as={Link}
                to="/compte"
                $isdark={$isdark}
                aria-label="Mon compte"
              >
                <FiUser />
              </IconButton>
            </DesktopOnly>

            <IconButton
              as={Link}
              to="/favoris"
              $isdark={$isdark}
              aria-label="Mes favoris"
            >
              {isFavoritesPage ? <HiBookmark /> : <FiBookmark />}
            </IconButton>

            <IconButton
              as={Link}
              to="/panier"
              $isdark={$isdark}
              aria-label="Mon panier"
            >
              <FiShoppingBag />
              {totalItems > 0 && <CartCount>{totalItems}</CartCount>}
            </IconButton>

            <MobileMenuButton
              type="button"
              $isdark={$isdark}
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Rechercher"
            >
              <FiSearch />
            </MobileMenuButton>
          </HeaderActions>
        </HeaderInner>

        {/* RECHERCHE */}

        {searchOpen && (
          <SearchPanel $isdark={$isdark}>
            <SearchForm onSubmit={handleSearch} $isdark={$isdark}>
              <SearchInput
                type="search"
                placeholder="Que recherchez-vous ?"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                autoFocus
                $isdark={$isdark}
              />

              <SearchSubmit
                type="submit"
                $isdark={$isdark}
                aria-label="Lancer la recherche"
              >
                <FiSearch />
              </SearchSubmit>
            </SearchForm>
          </SearchPanel>
        )}
      </HeaderWrapper>

      {/* =========================
          MENU MOBILE
      ========================= */}

      <MobileOverlay $open={menuOpen} $isdark={$isdark}>
        <MobileMenuHeader>
          <MobileLogo>NUMA</MobileLogo>

          <MobileClose
            type="button"
            onClick={closeMobileMenu}
            aria-label="Fermer le menu"
          >
            <FiX />
          </MobileClose>
        </MobileMenuHeader>

        <MobileLinks>
          {/* ACCUEIL */}

          <MenuLink
            to="/"
            $isdark={$isdark}
            $open={menuOpen}
            onClick={closeMobileMenu}
          >
            Accueil
            <FiArrowUpRight />
          </MenuLink>

          {/* RUBRIQUES AVEC SOUS-MENUS */}

          {Object.entries(mobileMenuData).map(([section, links], index) => (
            <React.Fragment key={section}>
              <MobileAccordionButton
                type="button"
                $isdark={$isdark}
                $expanded={mobileExpanded === section}
                onClick={() => toggleMobileSection(section)}
                aria-expanded={mobileExpanded === section}
              >
                {section}
                <FiChevronDown />
              </MobileAccordionButton>

              <MobileSubmenu
                $isdark={$isdark}
                $expanded={mobileExpanded === section}
              >
                {links.map((link) => (
                  <MobileSubmenuLink
                    key={link.path}
                    to={link.path}
                    onClick={closeMobileMenu}
                  >
                    {link.label}
                    <FiArrowUpRight />
                  </MobileSubmenuLink>
                ))}
              </MobileSubmenu>
            </React.Fragment>
          ))}

          {/* LIENS DIRECTS */}

          {directMobileLinks
            .filter((item) => item.label !== "Accueil")
            .map((item, index) => (
              <MenuLink
                key={item.path}
                to={item.path}
                $isdark={$isdark}
                $open={menuOpen}
                style={{
                  animationDelay: `${(index + 4) * 0.07}s`,
                }}
                onClick={closeMobileMenu}
              >
                {item.label}
                <FiArrowUpRight />
              </MenuLink>
            ))}

          {/* FAVORIS */}

          <MenuLink
            to="/favoris"
            $isdark={$isdark}
            $open={menuOpen}
            onClick={closeMobileMenu}
          >
            Mes favoris
            <FiBookmark />
          </MenuLink>

          {/* COMPTE */}

          <MenuLink
            to="/compte"
            $isdark={$isdark}
            $open={menuOpen}
            onClick={closeMobileMenu}
          >
            Mon compte
            <FiArrowUpRight />
          </MenuLink>

          {/* ESPACE LIVREUR */}

          <MenuLink
            to="/admin-livreur"
            $isdark={$isdark}
            $open={menuOpen}
            onClick={closeMobileMenu}
          >
            Espace livreur
            <FiArrowUpRight />
          </MenuLink>
        </MobileLinks>

        {/* PIED DU MENU */}

        <MobileFooter>
          <MobileFooterLink to="/apropo" onClick={closeMobileMenu}>
            À propos de NUMA
          </MobileFooterLink>

          <MobileFooterLink to="/paiement-3x" onClick={closeMobileMenu}>
            Nos moyens de paiement
          </MobileFooterLink>

          <button
            type="button"
            onClick={toggleTheme}
            style={{
              border: "none",
              background: "transparent",
              color: "inherit",
              textAlign: "left",
              padding: 0,
              font: "inherit",
              cursor: "pointer",
              letterSpacing: "inherit",
              textTransform: "inherit",
            }}
          >
            Changer le thème {$isdark ? "sombre" : "clair"}
          </button>
        </MobileFooter>
      </MobileOverlay>
    </>
  );
}

export default Header;
