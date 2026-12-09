
import { useState, useEffect, useMemo, useContext } from "react";
import styled, { keyframes } from "styled-components";
import {
  FiHeart,
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiSearch,
  FiArrowRight,
  FiShoppingBag,
  FiX,
  FiChevronDown,
  FiSliders,
  FiCheck,
  FiFilter,
} from "react-icons/fi";

import { useNavigate } from "react-router-dom";
import { ThemeContext, PanierContext } from "../../Utils/Context";
import Boutonsfavoris from "../../components/Boutonsfavoris";

/* =========================================================
   ANIMATIONS
========================================================= */

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const shimmer = keyframes`
  0% { background-position: -500px 0; }
  100% { background-position: 500px 0; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const drawerIn = keyframes`
  from { opacity: 0; transform: translateY(18px) scale(.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const backdropIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

/* =========================================================
   PAGE
========================================================= */

const PageWrapper = styled.main`
  min-height: 100vh;
  padding-bottom: 100px;

  background: ${({ $isdark }) =>
    $isdark
      ? "linear-gradient(180deg,#0a0a0a,#111 45%,#0a0a0a)"
      : "linear-gradient(180deg,#fff,#fafafa 45%,#fff)"};

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
  transition: background .3s ease, color .3s ease;
  overflow-x: hidden;
`;

const Hero = styled.section`
  position: relative;
  width: 100%;
  min-height: 350px;

  display: flex;
  align-items: flex-end;
  padding: 70px 6% 55px;

  background: ${({ $isdark }) =>
    $isdark
      ? "radial-gradient(circle at 80% 20%,#292929,#111 45%,#080808)"
      : "radial-gradient(circle at 80% 20%,#eee,#fafafa 45%,#fff)"};

  border-bottom: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.07)"};

  @media(max-width:768px) {
    min-height: 280px;
    padding: 50px 20px 35px;
  }
`;

const HeroInner = styled.div`
  width: min(1300px,100%);
  margin: auto;
  animation: ${fadeUp} .8s ease;
`;

const Eyebrow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  font-size: .72rem;
  letter-spacing: 3px;
  text-transform: uppercase;
  opacity: .65;

  &::before {
    content: "";
    width: 35px;
    height: 1px;
    background: currentColor;
  }
`;

const HeroTitle = styled.h1`
  margin: 0;
  font-size: clamp(3.5rem,9vw,8rem);
  line-height: .88;
  letter-spacing: -.07em;
  font-weight: 700;
  text-transform: uppercase;
`;

const HeroBottom = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-top: 35px;
`;

const HeroDescription = styled.p`
  max-width: 500px;
  margin: 0;
  font-size: .95rem;
  line-height: 1.8;
  opacity: .6;
`;

const ProductCount = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: .75rem;
  letter-spacing: 1px;
  text-transform: uppercase;
  opacity: .7;
  white-space: nowrap;
`;

/* =========================================================
   CONTENT
========================================================= */

const Content = styled.div`
  width: min(1300px,88%);
  margin: 0 auto;

  @media(max-width:768px) {
    width: calc(100% - 32px);
  }
`;

/* =========================================================
   TOOLBAR
========================================================= */

const Toolbar = styled.section`
  position: sticky;
  top: 0;
  z-index: 30;

  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;

  padding: 20px 0;
  margin-bottom: 35px;

  background: ${({ $isdark }) =>
    $isdark ? "rgba(10,10,10,.94)" : "rgba(255,255,255,.94)"};

  backdrop-filter: blur(18px);

  border-bottom: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.07)"};

  @media(max-width:650px) {
    gap: 12px;
  }
`;

const ToolbarInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;

  strong {
    font-size: .82rem;
    font-weight: 600;
  }

  span {
    font-size: .68rem;
    opacity: .5;
  }
`;

const FilterTrigger = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;

  min-width: 190px;
  padding: 13px 17px;

  border: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.2)" : "rgba(0,0,0,.13)"};

  background: ${({ $isdark }) => ($isdark ? "#171717" : "#fff")};
  color: inherit;

  cursor: pointer;
  transition: .25s ease;

  &:hover {
    border-color: currentColor;
    transform: translateY(-2px);
  }

  @media(max-width:650px) {
    min-width: 145px;
    padding: 12px;
    gap: 12px;
  }
`;

const TriggerLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  font-size: .75rem;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
`;

const TriggerArrow = styled(FiChevronDown)`
  font-size: 17px;
  transition: transform .3s ease;
  transform: rotate(${({ $open }) => ($open ? "180deg" : "0deg")});
`;

/* =========================================================
   FILTER DRAWER
========================================================= */

const FilterBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;

  background: rgba(0,0,0,.62);
  backdrop-filter: blur(5px);

  animation: ${backdropIn} .25s ease;
`;

const FilterPanel = styled.div`
  position: absolute;
  top: 0;
  right: 0;

  width: min(470px,100%);
  height: 100%;
  height: 100dvh;

  display: flex;
  flex-direction: column;

  background: ${({ $isdark }) => ($isdark ? "#141414" : "#fff")};
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};

  box-shadow: -20px 0 80px rgba(0,0,0,.2);

  animation: ${drawerIn} .35s cubic-bezier(.2,.8,.2,1);
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 27px 28px;

  border-bottom: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.08)"};
`;

const PanelHeading = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  span {
    font-size: .65rem;
    letter-spacing: 2px;
    opacity: .5;
    text-transform: uppercase;
  }

  strong {
    font-size: 1.35rem;
    font-weight: 600;
    letter-spacing: -.5px;
  }
`;

const CloseButton = styled.button`
  width: 40px;
  height: 40px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.1)"};

  background: ${({ $isdark }) =>
    $isdark ? "#202020" : "#f6f6f6"};

  color: inherit;
  cursor: pointer;
  font-size: 18px;

  transition: .25s ease;

  &:hover {
    transform: rotate(90deg);
  }
`;

const PanelBody = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 28px;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: ${({ $isdark }) =>
      $isdark ? "#444" : "#ddd"};
  }

  @media(max-width:480px) {
    padding: 22px 20px;
  }
`;

const SectionLabel = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-bottom: 17px;

  font-size: .7rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;

  span:last-child {
    opacity: .45;
    font-weight: 400;
  }
`;

const SearchBox = styled.div`
  position: relative;
  margin-bottom: 32px;
`;

const SearchIcon = styled(FiSearch)`
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 17px;
  opacity: .45;
`;

const SearchInput = styled.input`
  width: 100%;
  box-sizing: border-box;

  padding: 15px 42px 15px 45px;

  border: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.1)"};

  background: ${({ $isdark }) =>
    $isdark ? "#1d1d1d" : "#f8f8f8"};

  color: inherit;
  outline: none;
  font-size: .85rem;

  transition: .25s ease;

  &:focus {
    border-color: currentColor;
  }

  &::placeholder {
    opacity: .4;
  }
`;

const ClearSearch = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);

  width: 25px;
  height: 25px;

  border: none;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ $isdark }) =>
    $isdark ? "#333" : "#e9e9e9"};

  color: inherit;
  cursor: pointer;
`;

const CategoryList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 35px;
`;

const CategoryItem = styled.button`
  display: flex;
  justify-content: space-between;
  align-items: center;

  width: 100%;
  padding: 16px 15px;

  border: 1px solid
    ${({ $active, $isdark }) =>
      $active
        ? $isdark
          ? "#fff"
          : "#111"
        : $isdark
          ? "rgba(255,255,255,.08)"
          : "rgba(0,0,0,.07)"};

  background: ${({ $active, $isdark }) =>
    $active
      ? $isdark
        ? "#fff"
        : "#111"
      : "transparent"};

  color: ${({ $active, $isdark }) =>
    $active
      ? $isdark
        ? "#111"
        : "#fff"
      : "inherit"};

  text-align: left;
  cursor: pointer;

  transition: .22s ease;

  span {
    font-size: .85rem;
    font-weight: ${({ $active }) => ($active ? "700" : "500")};
  }

  small {
    font-size: .7rem;
    opacity: .6;
  }

  &:hover {
    border-color: currentColor;
    transform: translateX(3px);
  }
`;

const SortList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 9px;
`;

const SortOption = styled.button`
  display: flex;
  justify-content: space-between;
  align-items: center;

  width: 100%;
  padding: 15px;

  border: 1px solid
    ${({ $active, $isdark }) =>
      $active
        ? $isdark
          ? "#fff"
          : "#111"
        : $isdark
          ? "rgba(255,255,255,.09)"
          : "rgba(0,0,0,.08)"};

  background: ${({ $active, $isdark }) =>
    $active
      ? $isdark
        ? "rgba(255,255,255,.07)"
        : "#f6f6f6"
      : "transparent"};

  color: inherit;
  cursor: pointer;
  text-align: left;

  transition: .2s ease;

  span {
    font-size: .8rem;
  }

  &:hover {
    border-color: currentColor;
  }
`;

const CheckCircle = styled.div`
  width: 20px;
  height: 20px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 50%;

  background: ${({ $active, $isdark }) =>
    $active
      ? $isdark
        ? "#fff"
        : "#111"
      : "transparent"};

  border: 1px solid
    ${({ $active, $isdark }) =>
      $active
        ? $isdark
          ? "#fff"
          : "#111"
        : $isdark
          ? "#555"
          : "#ccc"};

  color: ${({ $isdark }) => ($isdark ? "#111" : "#fff")};
  font-size: 11px;
`;

const PanelFooter = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 12px;

  padding: 20px 28px;

  border-top: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.08)"};

  background: ${({ $isdark }) =>
    $isdark ? "#141414" : "#fff"};

  @media(max-width:480px) {
    padding: 17px 20px;
  }
`;

const ResetButton = styled.button`
  padding: 15px 10px;

  border: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.2)" : "#ddd"};

  background: transparent;
  color: inherit;

  font-size: .72rem;
  font-weight: 700;
  letter-spacing: .7px;
  text-transform: uppercase;

  cursor: pointer;
  transition: .25s ease;

  &:hover {
    border-color: currentColor;
  }
`;

const ApplyButton = styled.button`
  padding: 15px 10px;

  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;

  border: 1px solid
    ${({ $isdark }) => ($isdark ? "#fff" : "#111")};

  background: ${({ $isdark }) =>
    $isdark ? "#fff" : "#111"};

  color: ${({ $isdark }) =>
    $isdark ? "#111" : "#fff"};

  font-size: .72rem;
  font-weight: 700;
  letter-spacing: .7px;
  text-transform: uppercase;

  cursor: pointer;
  transition: .25s ease;

  &:hover {
    opacity: .8;
    transform: translateY(-2px);
  }
`;

/* =========================================================
   ACTIVE FILTERS
========================================================= */

const ActiveFilters = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: -15px 0 30px;
`;

const ActiveTag = styled.button`
  display: flex;
  align-items: center;
  gap: 7px;

  padding: 8px 11px;

  border: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.17)" : "#e4e4e4"};

  background: ${({ $isdark }) =>
    $isdark ? "#191919" : "#fff"};

  color: inherit;
  font-size: .68rem;
  cursor: pointer;
`;

/* =========================================================
   PRODUCT GRID
========================================================= */

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4,minmax(0,1fr));
  column-gap: 18px;
  row-gap: 55px;
  animation: ${fadeIn} .6s ease;

  @media(max-width:1100px) {
    grid-template-columns: repeat(3,minmax(0,1fr));
  }

  @media(max-width:780px) {
    grid-template-columns: repeat(2,minmax(0,1fr));
    column-gap: 10px;
    row-gap: 35px;
  }

  @media(max-width:480px) {
    column-gap: 8px;
    row-gap: 30px;
  }
`;

const ProductCard = styled.article`
  min-width: 0;
  cursor: pointer;
  animation: ${fadeUp} .55s ease both;

  &:hover .product-image {
    transform: scale(1.045);
  }

  &:hover .product-overlay {
    opacity: 1;
  }

  &:hover .quick-button {
    transform: translateY(0);
    opacity: 1;
  }
`;

const ImageWrapper = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 4/5;
  overflow: hidden;
  background: ${({ $isdark }) => ($isdark ? "#191919" : "#f3f3f1")};
  margin-bottom: 14px;
`;

const ProductImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;

  opacity: ${({ $active }) => ($active ? 1 : 0)};
  transition: opacity .45s ease, transform .7s cubic-bezier(.2,.7,.2,1);
`;

const ProductOverlay = styled.div`
  position: absolute;
  inset: 0;

  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 14px;

  background: linear-gradient(to top,rgba(0,0,0,.48),transparent 45%);

  opacity: 0;
  transition: opacity .3s ease;

  pointer-events: none;

  @media(max-width:780px) {
    display: none;
  }
`;

const OverlayText = styled.span`
  color: white;
  font-size: .65rem;
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const QuickButton = styled.button`
  position: relative;
  z-index: 4;

  display: flex;
  align-items: center;
  gap: 7px;

  padding: 10px 13px;
  border: none;

  background: white;
  color: #111;

  font-size: .65rem;
  font-weight: 700;
  cursor: pointer;

  transform: translateY(12px);
  opacity: 0;
  transition: .3s ease;
  pointer-events: auto;
`;

const Badge = styled.div`
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 5;

  padding: 7px 9px;

  background: rgba(255,255,255,.94);
  color: #111;

  font-size: .56rem;
  font-weight: 700;
  letter-spacing: 1.3px;
  text-transform: uppercase;

  @media(max-width:480px) {
    top: 7px;
    left: 7px;
    padding: 5px 7px;
    font-size: .48rem;
  }
`;

const DiscountBadge = styled.div`
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 3;

  padding: 6px 9px;
  background: #a43b32;
  color: white;

  font-size: .58rem;
  font-weight: 800;

  @media(max-width:600px) {
    left: 7px;
    bottom: 7px;
    padding: 5px 6px;
    font-size: .48rem;
  }
`;

const CardContent = styled.div`
  padding: 0 2px;
`;

const ProductTop = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`;

const ProductTitle = styled.h2`
  margin: 0;
  font-size: .86rem;
  line-height: 1.35;
  font-weight: 500;

  @media(max-width:480px) {
    font-size: .74rem;
  }
`;

const PriceRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 8px;
`;

const ProductPrice = styled.span`
  font-size: .86rem;
  font-weight: 700;

  @media(max-width:480px) {
    font-size: .76rem;
  }
`;

const OldPrice = styled.span`
  font-size: .76rem;
  text-decoration: line-through;
  opacity: .45;

  @media(max-width:480px) {
    font-size: .68rem;
  }
`;

const Gadget = styled.span`
  flex-shrink: 0;
  padding: 5px 7px;

  background: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
  color: ${({ $isdark }) => ($isdark ? "#111" : "#fff")};

  font-size: .5rem;
  letter-spacing: .8px;
  text-transform: uppercase;

  @media(max-width:480px) {
    display: none;
  }
`;

const Validation = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 5px;

  font-size: .56rem;
  font-weight: 600;

  color: ${({ $disponible }) =>
    $disponible ? "#39815b" : "#b04439"};

  @media(max-width:600px) {
    font-size: .47rem;
  }
`;

/* =========================================================
   LOAD MORE
========================================================= */

const LoadMoreWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 70px;
`;

const LoadMore = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 10px;

  padding: 15px 25px;

  border: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.25)" : "#111"};

  background: transparent;
  color: inherit;

  cursor: pointer;
  font-size: .72rem;
  font-weight: 700;
  letter-spacing: 1.2px;
  text-transform: uppercase;

  transition: .25s ease;

  &:hover {
    background: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
    color: ${({ $isdark }) => ($isdark ? "#111" : "#fff")};
    transform: translateY(-3px);
  }
`;

/* =========================================================
   EMPTY STATE
========================================================= */

const EmptyState = styled.div`
  grid-column: 1/-1;
  min-height: 300px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;
  padding: 40px;

  border: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.08)"};
`;

const EmptyIcon = styled.div`
  width: 60px;
  height: 60px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 50%;
  margin-bottom: 18px;

  background: ${({ $isdark }) => ($isdark ? "#1b1b1b" : "#f3f3f3")};
  font-size: 24px;
`;

const EmptyTitle = styled.h3`
  margin: 0 0 8px;
  font-size: 1.2rem;
`;

const EmptyText = styled.p`
  margin: 0;
  max-width: 430px;
  line-height: 1.7;
  opacity: .6;
  font-size: .9rem;
`;

/* =========================================================
   LOADING
========================================================= */

const SkeletonGrid = styled.div`
  width: min(1300px,88%);
  margin: 60px auto;

  display: grid;
  grid-template-columns: repeat(4,1fr);
  gap: 18px;

  @media(max-width:1100px) {
    grid-template-columns: repeat(3,1fr);
  }

  @media(max-width:780px) {
    width: calc(100% - 32px);
    grid-template-columns: repeat(2,1fr);
    gap: 10px;
  }
`;

const SkeletonCard = styled.div`
  aspect-ratio: 4/5;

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
  background: rgba(0,0,0,.65);
  backdrop-filter: blur(10px);
  animation: ${fadeIn} .25s ease;
`;

const ModalContent = styled.div`
  position: relative;
  width: min(440px,100%);
  padding: 45px 35px;

  background: ${({ $isdark }) => ($isdark ? "#171717" : "#fff")};
  color: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};

  text-align: center;
  box-shadow: 0 30px 100px rgba(0,0,0,.3);
  animation: ${fadeUp} .35s ease;

  @media(max-width:480px) {
    padding: 35px 22px;
  }
`;

const ModalClose = styled.button`
  position: absolute;
  top: 15px;
  right: 15px;

  width: 34px;
  height: 34px;

  border: none;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ $isdark }) => ($isdark ? "#242424" : "#f2f2f2")};
  color: inherit;
  cursor: pointer;
`;

const ModalIcon = styled.div`
  width: 64px;
  height: 64px;

  margin: 0 auto 20px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 50%;

  background: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
  color: ${({ $isdark }) => ($isdark ? "#111" : "#fff")};
  font-size: 25px;
`;

const ModalTitle = styled.h2`
  margin: 0 0 12px;
  font-size: 1.5rem;
`;

const ModalText = styled.p`
  margin: 0 auto;
  max-width: 330px;
  line-height: 1.7;
  opacity: .65;
  font-size: .9rem;
`;

const ModalButton = styled.button`
  margin-top: 28px;
  width: 100%;
  padding: 14px;

  border: none;
  background: ${({ $isdark }) => ($isdark ? "#fff" : "#111")};
  color: ${({ $isdark }) => ($isdark ? "#111" : "#fff")};

  cursor: pointer;
  font-weight: 700;
  letter-spacing: .5px;
  transition: .25s ease;

  &:hover {
    transform: translateY(-2px);
    opacity: .88;
  }
`;

/* =========================================================
   COMPONENT
========================================================= */

export default function Homme() {
  const navigate = useNavigate();

  const { theme } = useContext(ThemeContext);
  const $isdark = theme === "light";

  const { ajouterPanier } = useContext(PanierContext);

  const token = localStorage.getItem("token");

  const [products, setProducts] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [imageIndexes, setImageIndexes] = useState({});

  const [filter, setFilter] = useState("tout");
  const [sort, setSort] = useState("default");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(12);
  const [showModal, setShowModal] = useState(false);

  const [showFilters, setShowFilters] = useState(false);

  /* =======================================================
     SCROLL LOCK
     Bloque le scroll du document pendant l'ouverture
  ======================================================= */

  useEffect(() => {
    if (!showFilters) return;

    const scrollY = window.scrollY;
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
      body.style.position = previousBodyStyle.position;
      body.style.top = previousBodyStyle.top;
      body.style.left = previousBodyStyle.left;
      body.style.right = previousBodyStyle.right;
      body.style.width = previousBodyStyle.width;
      body.style.overflow = previousBodyStyle.overflow;

      html.style.overflow = previousHtmlOverflow;

      window.scrollTo(0, scrollY);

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
        Object.values(tailles).reduce(
          (v, n) => v + Number(n),
          0
        )
      );
    }, 0);
  };

  /* =======================================================
     FETCH PRODUCTS
  ======================================================= */

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/produits`
        );

        if (!res.ok) {
          throw new Error("Impossible de récupérer les produits.");
        }

        const data = await res.json();

        const valid = data.filter(
          (p) =>
            p.images?.length &&
            p.genre?.toLowerCase() === "homme" &&
            !(p.precommande === true && p.disponible === false)
        );

        setProducts(valid);

        const indexes = {};

        valid.forEach((p) => {
          const mainIndex = p.images.findIndex((img) => img.isMain);
          indexes[p._id] = mainIndex >= 0 ? mainIndex : 0;
        });

        setImageIndexes(indexes);

        setTimeout(() => {
          setLoading(false);
        }, 400);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  /* =======================================================
     FAVORITES
  ======================================================= */

  useEffect(() => {
    if (!token) return;

    fetch(`${import.meta.env.VITE_API_URL}/api/favorites`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setFavorites(
          data.map((f) => f.productId?._id).filter(Boolean)
        );
      })
      .catch(console.error);
  }, [token]);

  /* =======================================================
     TOGGLE FAVORITE
  ======================================================= */

  const toggleFavorite = async (id) => {
    if (!token) {
      setShowModal(true);
      return;
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/favorites/toggle`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            productId: id,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        if (data.active) {
          setFavorites((prev) =>
            prev.includes(id) ? prev : [...prev, id]
          );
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

        products.forEach((p) => {
          updated[p._id] =
            ((prev[p._id] || 0) + 1) % p.images.length;
        });

        return updated;
      });
    }, 3200);

    return () => clearInterval(interval);
  }, [products]);

  /* =======================================================
     CATEGORY COUNTS
  ======================================================= */

  const categoryCounts = useMemo(() => {
    return {
      tout: products.length,
      haut: products.filter(
        (p) => p.categorie?.toLowerCase().trim() === "haut"
      ).length,
      bas: products.filter(
        (p) => p.categorie?.toLowerCase().trim() === "bas"
      ).length,
      chaussure: products.filter(
        (p) => p.categorie?.toLowerCase().trim() === "chaussure"
      ).length,
    };
  }, [products]);

  const categories = [
    { value: "tout", label: "Toutes les pièces" },
    { value: "haut", label: "Hauts" },
    { value: "bas", label: "Bas" },
    { value: "chaussure", label: "Chaussures" },
  ];

  const sortOptions = [
    { value: "default", label: "Ordre par défaut" },
    { value: "asc", label: "Prix croissant" },
    { value: "desc", label: "Prix décroissant" },
  ];

  /* =======================================================
     FILTER + SEARCH + SORT
  ======================================================= */

  const allFilteredProducts = useMemo(() => {
    let filtered =
      filter === "tout"
        ? [...products]
        : products.filter(
            (p) =>
              p.categorie?.toLowerCase().trim() === filter
          );

    if (search.trim()) {
      filtered = filtered.filter((p) =>
        p.title?.toLowerCase().includes(search.toLowerCase().trim())
      );
    }

    if (sort === "asc") {
      filtered.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "desc") {
      filtered.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return filtered;
  }, [products, filter, sort, search]);

  const filteredProducts = useMemo(() => {
    return allFilteredProducts.slice(0, limit);
  }, [allFilteredProducts, limit]);

  /* =======================================================
     RESET FILTERS
  ======================================================= */

  const resetFilters = () => {
    setFilter("tout");
    setSort("default");
    setSearch("");
    setLimit(12);
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <PageWrapper $isdark={$isdark}>
        <Hero $isdark={$isdark}>
          <HeroInner>
            <Eyebrow>Collection Numa</Eyebrow>
            <HeroTitle>Homme</HeroTitle>
          </HeroInner>
        </Hero>

        <SkeletonGrid>
          {Array.from({ length: 8 }).map((_, index) => (
            <SkeletonCard key={index} $isdark={$isdark} />
          ))}
        </SkeletonGrid>
      </PageWrapper>
    );
  }

  /* =======================================================
     UI
  ======================================================= */

  return (
    <PageWrapper $isdark={$isdark}>

      {/* HERO */}

      <Hero $isdark={$isdark}>
        <HeroInner>
          <Eyebrow>NUMA — COLLECTION HOMME</Eyebrow>

          <HeroTitle>Homme</HeroTitle>

          <HeroBottom>
            <HeroDescription>
              Découvrez notre sélection de pièces pensées pour
              affirmer votre style.
            </HeroDescription>

            <ProductCount>
              {products.length} PIÈCES
              <FiArrowRight />
            </ProductCount>
          </HeroBottom>
        </HeroInner>
      </Hero>

      <Content>

        {/* TOOLBAR */}

        <Toolbar $isdark={$isdark}>

          <ToolbarInfo>
            <strong>Notre sélection</strong>
            <span>
              {allFilteredProducts.length} résultat
              {allFilteredProducts.length > 1 ? "s" : ""}
            </span>
          </ToolbarInfo>

          <FilterTrigger
            $isdark={$isdark}
            onClick={() => setShowFilters(true)}
            aria-expanded={showFilters}
            aria-label="Ouvrir les filtres"
          >
            <TriggerLeft>
              <FiSliders size={17} />
              Filtrer
            </TriggerLeft>

            <TriggerArrow $open={showFilters} />
          </FilterTrigger>

        </Toolbar>

        {/* ACTIVE FILTERS */}

        {(filter !== "tout" ||
          sort !== "default" ||
          search.trim()) && (

          <ActiveFilters>

            {filter !== "tout" && (
              <ActiveTag
                $isdark={$isdark}
                onClick={() => setFilter("tout")}
              >
                {categories.find((c) => c.value === filter)?.label}
                <FiX />
              </ActiveTag>
            )}

            {sort !== "default" && (
              <ActiveTag
                $isdark={$isdark}
                onClick={() => setSort("default")}
              >
                {sortOptions.find((s) => s.value === sort)?.label}
                <FiX />
              </ActiveTag>
            )}

            {search.trim() && (
              <ActiveTag
                $isdark={$isdark}
                onClick={() => setSearch("")}
              >
                {search}
                <FiX />
              </ActiveTag>
            )}

            <ActiveTag
              $isdark={$isdark}
              onClick={resetFilters}
            >
              Tout effacer
            </ActiveTag>

          </ActiveFilters>
        )}

        {/* PRODUCTS */}

        <Grid>

          {filteredProducts.length === 0 ? (

            <EmptyState $isdark={$isdark}>
              <EmptyIcon $isdark={$isdark}>
                <FiShoppingBag />
              </EmptyIcon>

              <EmptyTitle>Aucun produit trouvé</EmptyTitle>

              <EmptyText>
                Nous n'avons trouvé aucune pièce correspondant à
                votre recherche. Essayez une autre catégorie ou un
                autre terme.
              </EmptyText>

            </EmptyState>

          ) : (

            filteredProducts.map((p, index) => {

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
                ? Math.round(
                    ((prixAvant - prixActuel) / prixAvant) * 100
                  )
                : 0;

              return (

                <ProductCard
                  key={p._id}
                  style={{
                    animationDelay: `${Math.min(index * .04, .4)}s`,
                  }}
                  onClick={() => navigate(`/produit/${p._id}`)}
                >

                  <ImageWrapper $isdark={$isdark}>

                    {p.images.map((img, imageIndex) => (

                      <ProductImage
                        className="product-image"
                        key={imageIndex}
                        src={img.url}
                        alt={p.title}
                        loading="lazy"
                        $active={
                          imageIndexes[p._id] === imageIndex
                        }
                      />

                    ))}

                    {p.badge && (
                      <Badge>{p.badge}</Badge>
                    )}

                    {hasDiscount && (
                      <DiscountBadge>
                        -{reduction}%
                      </DiscountBadge>
                    )}

                    <Boutonsfavoris
                      active={isFav}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(p._id);
                      }}
                    />

                    <ProductOverlay className="product-overlay">

                      <OverlayText>Découvrir</OverlayText>

                      <QuickButton
                        className="quick-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/produit/${p._id}`);
                        }}
                      >
                        Voir la pièce
                        <FiArrowRight />
                      </QuickButton>

                    </ProductOverlay>

                  </ImageWrapper>

                  <CardContent>

                    <ProductTop>

                      <ProductTitle>{p.title}</ProductTitle>

                      {p.gadget && (
                        <Gadget $isdark={$isdark}>
                          {p.gadget}
                        </Gadget>
                      )}

                    </ProductTop>

                    <PriceRow>

                      <ProductPrice>
                        {prixActuel.toLocaleString("fr-FR")} FCFA
                      </ProductPrice>

                      {hasDiscount && (
                        <OldPrice>
                          {prixAvant.toLocaleString("fr-FR")} FCFA
                        </OldPrice>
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
            })

          )}

        </Grid>

        {/* LOAD MORE */}

        {allFilteredProducts.length > limit && (

          <LoadMoreWrapper>

            <LoadMore
              $isdark={$isdark}
              onClick={() => setLimit((prev) => prev + 12)}
            >
              Voir plus
              <FiArrowRight />
            </LoadMore>

          </LoadMoreWrapper>

        )}

      </Content>

      {/* =====================================================
          FILTER DRAWER
      ===================================================== */}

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
            aria-label="Filtres des produits"
            onMouseDown={(e) => e.stopPropagation()}
          >

            {/* HEADER */}

            <PanelHeader $isdark={$isdark}>

              <PanelHeading>
                <span>NUMA / COLLECTION HOMME</span>
                <strong>Filtrer & Trier</strong>
              </PanelHeading>

              <CloseButton
                $isdark={$isdark}
                onClick={() => setShowFilters(false)}
                aria-label="Fermer les filtres"
              >
                <FiX />
              </CloseButton>

            </PanelHeader>

            {/* BODY */}

            <PanelBody $isdark={$isdark}>

              {/* SEARCH */}

              <SectionLabel>
                <span>Recherche</span>
                <span>01</span>
              </SectionLabel>

              <SearchBox>

                <SearchIcon />

                <SearchInput
                  $isdark={$isdark}
                  placeholder="Rechercher une pièce..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setLimit(12);
                  }}
                />

                {search && (
                  <ClearSearch
                    $isdark={$isdark}
                    onClick={() => setSearch("")}
                  >
                    <FiX />
                  </ClearSearch>
                )}

              </SearchBox>

              {/* CATEGORIES */}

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
                    onClick={() => {
                      setFilter(category.value);
                      setLimit(12);
                    }}
                  >

                    <span>{category.label}</span>

                    <small>
                      {categoryCounts[category.value]} pièces
                    </small>

                  </CategoryItem>

                ))}

              </CategoryList>

              {/* SORT */}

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

                    <CheckCircle
                      $active={sort === option.value}
                      $isdark={$isdark}
                    >
                      {sort === option.value && <FiCheck />}
                    </CheckCircle>

                  </SortOption>

                ))}

              </SortList>

            </PanelBody>

            {/* FOOTER */}

            <PanelFooter $isdark={$isdark}>

              <ResetButton
                $isdark={$isdark}
                onClick={resetFilters}
              >
                Réinitialiser
              </ResetButton>

              <ApplyButton
                $isdark={$isdark}
                onClick={() => setShowFilters(false)}
              >
                Voir {allFilteredProducts.length} pièces
                <FiArrowRight />
              </ApplyButton>

            </PanelFooter>

          </FilterPanel>

        </FilterBackdrop>

      )}

      {/* =====================================================
          LOGIN MODAL
      ===================================================== */}

      <ModalOverlay $show={showModal}>

        <ModalContent $isdark={$isdark}>

          <ModalClose
            $isdark={$isdark}
            onClick={() => setShowModal(false)}
          >
            <FiX />
          </ModalClose>

          <ModalIcon $isdark={$isdark}>
            <FiHeart />
          </ModalIcon>

          <ModalTitle>Connexion requise</ModalTitle>

          <ModalText>
            Connectez-vous à votre compte pour ajouter cette pièce
            à vos favoris et retrouver votre sélection plus tard.
          </ModalText>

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
