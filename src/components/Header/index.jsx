
import React, { useContext, useEffect, useState } from "react";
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
  FiCheck,
  FiBookmark,
} from "react-icons/fi";

import { HiBookmark } from "react-icons/hi2";

import { ThemeContext, PanierContext } from "../../Utils/Context";
import { useTranslation } from "react-i18next";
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
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const menuReveal = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

const successReveal = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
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

  color: #fff;
  background: #000;

  font-size: 10px;
  letter-spacing: 1.6px;
  text-transform: uppercase;

  transition: background 0.35s ease;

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
    opacity: 0.65;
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

  @media (max-width: 768px) {
    font-size: 9px;
    letter-spacing: 0.8px;
    gap: 8px;
  }
`;

const CartViewLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-left: 12px;

  color: inherit;
  text-decoration: underline;
  text-underline-offset: 4px;
  font-weight: 700;

  &:hover {
    opacity: 0.65;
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
        ? "#000"
        : "#fff"};

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

  backdrop-filter: ${({ $transparent }) =>
    $transparent ? "none" : "blur(18px)"};

  border-bottom: ${({ $transparent, $isdark }) =>
    $transparent
      ? "1px solid transparent"
      : $isdark
        ? "1px solid rgba(255,255,255,0.15)"
        : "1px solid rgba(0,0,0,0.10)"};

  box-shadow: ${({ $transparent }) =>
    $transparent ? "none" : "0 8px 35px rgba(0,0,0,0.04)"};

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
   LOGO
========================= */

const Logo = styled(Link)`
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};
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

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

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
    opacity: 0.6;
  }

  @media (max-width: 768px) {
    font-size: 19px;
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
  background: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};
  color: ${({ $isdark }) => ($isdark ? "#000" : "#fff")};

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

  background: ${({ $isdark }) => ($isdark ? "#000" : "#fff")};
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

  border-top: 1px solid
    ${({ $isdark }) =>
      $isdark
        ? "rgba(255,255,255,0.15)"
        : "rgba(0,0,0,0.10)"};

  animation: ${fadeSlide} 0.3s ease both;
`;

const SearchForm = styled.form`
  width: min(650px, 100%);
  margin: auto;

  display: flex;
  align-items: center;

  border-bottom: 1px solid
    ${({ $isdark }) =>
      $isdark
        ? "rgba(255,255,255,0.4)"
        : "rgba(0,0,0,0.3)"};
`;

const SearchInput = styled.input`
  flex: 1;
  border: none;
  outline: none;
  background: transparent;

  padding: 14px 4px;

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

  font-size: 16px;
  letter-spacing: 1px;

  &::placeholder {
    color: ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,0.55)" : "#888"};
  }
`;

const SearchSubmit = styled.button`
  border: none;
  background: transparent;

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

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

  background: ${({ $isdark }) => ($isdark ? "#000" : "#fff")};
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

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
  margin-bottom: 65px;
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
      $isdark
        ? "rgba(255,255,255,0.15)"
        : "rgba(0,0,0,0.12)"};

  color: inherit;
  text-decoration: none;

  font-family: "Times New Roman", serif;
  font-size: clamp(25px, 7vw, 38px);
  letter-spacing: 1px;

  animation: ${({ $open }) =>
    $open
      ? css`${menuReveal} 0.6s ease both`
      : "none"};

  &:hover {
    opacity: 0.55;
  }

  .menu-arrow {
    font-family: Arial, sans-serif;
    font-size: 20px;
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

const MobileThemeButton = styled.button`
  border: none;
  background: transparent;
  color: inherit;
  text-align: left;
  padding: 0;
  font: inherit;
  cursor: pointer;
  letter-spacing: inherit;
  text-transform: inherit;
`;

/* =========================
   HEADER COMPONENT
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
  const [lastScrollY, setLastScrollY] = useState(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [topBarVisible, setTopBarVisible] = useState(true);
  const [cartFeedback, setCartFeedback] = useState(false);

  const $isdark = theme === "light";
  const isHome = location.pathname === "/";
  const isFavoritesPage = location.pathname === "/favoris";

  const totalItems = Array.isArray(ajouter)
    ? ajouter.reduce(
        (acc, item) => acc + (Number(item.quantite) || 0),
        0
      )
    : 0;

  /* =========================
     TOP BAR HEIGHT
  ========================= */

  useEffect(() => {
    const root = document.documentElement;

    const previousDesktopValue =
      root.style.getPropertyValue("--numa-topbar-height");

    const previousMobileValue =
      root.style.getPropertyValue("--numa-topbar-height-mobile");

    root.style.setProperty(
      "--numa-topbar-height",
      topBarVisible ? "50px" : "0px"
    );

    root.style.setProperty(
      "--numa-topbar-height-mobile",
      topBarVisible ? "46px" : "0px"
    );

    return () => {
      if (previousDesktopValue) {
        root.style.setProperty(
          "--numa-topbar-height",
          previousDesktopValue
        );
      } else {
        root.style.removeProperty("--numa-topbar-height");
      }

      if (previousMobileValue) {
        root.style.setProperty(
          "--numa-topbar-height-mobile",
          previousMobileValue
        );
      } else {
        root.style.removeProperty("--numa-topbar-height-mobile");
      }
    };
  }, [topBarVisible]);

  /* =========================
     CART FEEDBACK
  ========================= */

  useEffect(() => {
    let feedbackTimer;

    const handleCartAdded = () => {
      setCartFeedback(true);

      if (feedbackTimer) {
        window.clearTimeout(feedbackTimer);
      }

      feedbackTimer = window.setTimeout(() => {
        setCartFeedback(false);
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

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setScrolled(currentScrollY > 20);

      if (currentScrollY < 80) {
        setHidden(false);
      } else if (currentScrollY > lastScrollY) {
        setHidden(true);
      } else {
        setHidden(false);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [lastScrollY]);

  /* =========================
     MOBILE SCROLL LOCK
  ========================= */

  useEffect(() => {
    if (!menuOpen) return;

    const scrollY = window.scrollY;

    const previousBodyStyle = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
    };

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";

    return () => {
      Object.assign(document.body.style, previousBodyStyle);
      window.scrollTo(0, scrollY);
    };
  }, [menuOpen]);

  /* =========================
     CLOSE ON ROUTE CHANGE
  ========================= */

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  /* =========================
     SEARCH
  ========================= */

  const handleSearch = (e) => {
    e.preventDefault();

    const value = searchValue.trim();

    if (!value) return;

    navigate(`/search?q=${encodeURIComponent(value)}`);
    setSearchValue("");
    setSearchOpen(false);
  };

  /* =========================
     THEME
  ========================= */

  const toggleTheme = () => {
    const changeTheme =
      themeContext?.themeToglle ??
      themeContext?.ToggleTheme ??
      (() => {});

    changeTheme();
  };

  /* =========================
     NAVIGATION
  ========================= */

  const navLinks = [
    { label: "Accueil", path: "/" },
    { label: "Homme", path: "/homme" },
    { label: "Femme", path: "/femme" },
    { label: "Collections", path: "/collections" },
    { label: "Nouveautés", path: "/new" },
    { label: "Promotions", path: "/promo" },
  ];

  return (
    <>
      {/* TOP BAR */}

      {topBarVisible && (
        <TopBar>
          {cartFeedback ? (
            <CartSuccessMessage key="cart-success">
              <FiCheck />
              <span>Produit ajouté au panier</span>

              <CartViewLink to="/panier">
                Voir mon panier &gt;
              </CartViewLink>
            </CartSuccessMessage>
          ) : (
            <TopBarTrack>
              {[0, 1].map((group) => (
                <TopBarGroup key={group}>
                  <TopBarMessage to="/paiement-3x">
                    <span>NUMA PRIVILEGE</span>
                    Paiement en 3 fois : profitez maintenant, payez à votre rythme
                    <b>&gt;</b>
                  </TopBarMessage>

                  <TopBarDot />

                  <TopBarMessage to="/paiement-3x">
                    Paiement à la livraison également disponible
                    <b>&gt;</b>
                  </TopBarMessage>

                  <TopBarDot />

                  <TopBarMessage to="/collections">
                    Découvrez nos collections exclusives
                    <b>&gt;</b>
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

      {/* HEADER PRINCIPAL */}

      <HeaderWrapper
        $hidden={hidden}
        $transparent={isHome && !scrolled}
        $isdark={$isdark}
        $topBarVisible={topBarVisible}
      >
        <HeaderInner>
          <DesktopOnly>
            <MegaMenu
              isdark={$isdark}
              navLinks={navLinks}
            />
          </DesktopOnly>

          <MobileMenuButton
            type="button"
            $isdark={$isdark}
            onClick={() => setMenuOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <FiMenu />
          </MobileMenuButton>

          <Logo to="/" $isdark={$isdark}>
            NUMA
          </Logo>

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
                {$isdark ? <FiSun /> : <FiMoon />}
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

              {totalItems > 0 && (
                <CartCount $isdark={$isdark}>
                  {totalItems}
                </CartCount>
              )}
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
            <SearchForm
              onSubmit={handleSearch}
              $isdark={$isdark}
            >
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

      {/* MENU MOBILE */}

      <MobileOverlay $open={menuOpen} $isdark={$isdark}>
        <MobileMenuHeader>
          <MobileLogo>NUMA</MobileLogo>

          <MobileClose
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
          >
            <FiX />
          </MobileClose>
        </MobileMenuHeader>

        <MobileLinks>
          {navLinks.map((item, index) => (
            <MenuLink
              key={item.path}
              to={item.path}
              $isdark={$isdark}
              $open={menuOpen}
              style={{
                animationDelay: `${index * 0.07}s`,
              }}
            >
              {item.label}
              <span className="menu-arrow">&gt;</span>
            </MenuLink>
          ))}

          <MenuLink
            to="/favoris"
            $isdark={$isdark}
            $open={menuOpen}
          >
            Mes favoris
            <span className="menu-arrow">&gt;</span>
          </MenuLink>

          <MenuLink
            to="/compte"
            $isdark={$isdark}
            $open={menuOpen}
          >
            Mon compte
            <span className="menu-arrow">&gt;</span>
          </MenuLink>

          <MenuLink
            to="/admin-livreur"
            $isdark={$isdark}
            $open={menuOpen}
          >
            Espace livreur
            <span className="menu-arrow">&gt;</span>
          </MenuLink>
        </MobileLinks>

        <MobileFooter>
          <MobileFooterLink to="/apropo">
            À propos de NUMA
          </MobileFooterLink>

          <MobileFooterLink to="/paiement-3x">
            Nos moyens de paiement
          </MobileFooterLink>

          <MobileThemeButton
            type="button"
            onClick={toggleTheme}
          >
            Passer au thème {$isdark ? "clair" : "sombre"}
          </MobileThemeButton>
        </MobileFooter>
      </MobileOverlay>
    </>
  );
}

export default Header;
