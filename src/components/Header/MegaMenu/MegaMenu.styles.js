import styled, { keyframes } from "styled-components";

/* =========================
   ANIMATIONS
========================= */

const megaReveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const imageReveal = keyframes`
  from {
    opacity: 0.6;
    transform: scale(1.04);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
`;

/* =========================
   RACINE
========================= */

export const MegaRoot = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  height: 100%;
  width: 100%;
  z-index: 10003;
`;

/* =========================
   NAVIGATION
========================= */

export const MegaNav = styled.nav`
  display: flex;
  align-items: center;
  gap: 25px;
  height: 100%;

  @media (max-width: 1100px) {
    gap: 16px;
  }

  @media (max-width: 900px) {
    display: none;
  }
`;

const navItemStyles = `
  position: relative;

  display: inline-flex;
  align-items: center;
  gap: 7px;

  padding: 12px 0;

  border: none;
  background: transparent;

  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;

  text-decoration: none;
  white-space: nowrap;

  cursor: pointer;

  transition:
    opacity 0.3s ease,
    color 0.3s ease;

  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: 5px;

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

  .mega-arrow {
    font-family: Arial, sans-serif;
    font-size: 13px;
    font-weight: 400;
    line-height: 1;
    transition: transform 0.25s ease;
  }
`;

export const MegaDirectLink = styled.a`
  ${navItemStyles}

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};
`;

export const MegaTrigger = styled.button`
  ${navItemStyles}

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

  .mega-arrow {
    transform: ${({ $active }) => ($active ? "rotate(90deg)" : "rotate(0deg)")};
  }

  &:focus-visible {
    outline: 1px solid currentColor;
    outline-offset: 5px;
  }
`;

/* =========================
   PANNEAU PRINCIPAL
========================= */

export const MegaPanel = styled.div`
  position: absolute;
  top: 100%;
  left: 50%;

  width: min(1200px, 96vw);

  transform: translateX(-50%);

  background: ${({ $isdark }) => ($isdark ? "#000" : "#fff")};

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

  border: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.10)"};

  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.14);

  animation: ${megaReveal} 0.28s ease both;

  z-index: 10004;

  @media (max-width: 900px) {
    display: none;
  }
`;

/* =========================
   CONTENU
========================= */

export const MegaContent = styled.div`
  display: grid;

  grid-template-columns:
    minmax(150px, 0.8fr)
    minmax(220px, 1.15fr)
    minmax(300px, 1.4fr);

  gap: 42px;

  padding: 38px 42px 35px;

  min-height: 280px;

  @media (max-width: 1050px) {
    grid-template-columns:
      minmax(130px, 0.8fr)
      minmax(190px, 1fr)
      minmax(250px, 1.2fr);

    gap: 24px;
    padding: 30px 25px;
  }
`;

/* =========================
   TITRES
========================= */

export const MegaHeading = styled.h3`
  margin: 0 0 22px;

  font-family: "Times New Roman", serif;
  font-size: 21px;
  font-weight: 400;
  letter-spacing: 0.2px;

  color: inherit;
`;

/* =========================
   CATÉGORIES
========================= */

export const MegaCategories = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const MegaCategory = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;

  width: 100%;

  padding: 12px 10px;

  border: none;
  border-bottom: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)"};

  background: ${({ $active, $isdark }) =>
    $active ? ($isdark ? "#fff" : "#000") : "transparent"};

  color: ${({ $active, $isdark }) =>
    $active ? ($isdark ? "#000" : "#fff") : $isdark ? "#fff" : "#000"};

  font-size: 11px;
  font-weight: ${({ $active }) => ($active ? "700" : "500")};

  letter-spacing: 1px;
  text-align: left;

  cursor: pointer;

  transition:
    background 0.25s ease,
    color 0.25s ease,
    padding 0.25s ease;

  &:hover {
    padding-left: 15px;
  }

  .mega-arrow {
    font-family: Arial, sans-serif;
    font-size: 15px;
    font-weight: 400;
  }
`;

/* =========================
   SOUS-CATÉGORIES
========================= */

export const MegaSubcategories = styled.div`
  min-width: 0;
`;

export const MegaSubcategoryGrid = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0;
`;

export const MegaSubcategoryLink = styled.a`
  display: inline-flex;
  align-items: center;

  width: fit-content;
  max-width: 100%;

  padding: 9px 0;

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

  text-decoration: none;

  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.5px;

  transition:
    opacity 0.25s ease,
    transform 0.25s ease;

  &:hover {
    opacity: 0.55;
    transform: translateX(5px);
  }
`;

/* =========================
   VISUEL ÉDITORIAL
========================= */

export const MegaEditorial = styled.div`
  position: relative;

  width: 100%;
  min-height: 265px;

  overflow: hidden;
  background: ${({ $isdark }) => ($isdark ? "#181818" : "#e8e8e8")};

  img {
    display: block;

    width: 100%;
    height: 100%;
    min-height: 265px;

    object-fit: cover;
    object-position: center;

    animation: ${imageReveal} 0.5s ease both;

    transition: transform 0.7s ease;
  }

  &:hover img {
    transform: scale(1.04);
  }

  &::after {
    content: "";

    position: absolute;
    inset: 0;

    background: linear-gradient(
      to top,
      rgba(0, 0, 0, 0.72),
      rgba(0, 0, 0, 0.05) 75%
    );

    pointer-events: none;
  }
`;

export const MegaEditorialOverlay = styled.div`
  position: absolute;
  z-index: 1;

  left: 25px;
  right: 25px;
  bottom: 25px;

  color: #fff;
`;

export const EditorialEyebrow = styled.span`
  display: block;

  margin-bottom: 12px;

  font-size: 9px;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;

  opacity: 0.8;
`;

export const EditorialTitle = styled.h3`
  max-width: 300px;

  margin: 0 0 18px;

  font-family: "Times New Roman", serif;
  font-size: clamp(22px, 2vw, 29px);
  font-weight: 400;
  line-height: 1.1;
  letter-spacing: 0.3px;
`;

export const EditorialLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 10px;

  color: #fff;
  text-decoration: none;

  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;

  span {
    font-family: Arial, sans-serif;
    font-size: 16px;
    transition: transform 0.25s ease;
  }

  &:hover span {
    transform: translateX(5px);
  }
`;

/* =========================
   BAS DU MENU
========================= */

export const MegaBottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  min-height: 57px;
  padding: 0 42px;

  border-top: 1px solid
    ${({ $isdark }) =>
      $isdark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.10)"};

  color: ${({ $isdark }) => ($isdark ? "#fff" : "#000")};

  a {
    display: inline-flex;
    align-items: center;
    gap: 9px;

    color: inherit;
    text-decoration: none;

    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.2px;
    text-transform: uppercase;

    transition: opacity 0.25s ease;

    &:hover {
      opacity: 0.55;
    }

    span {
      font-family: Arial, sans-serif;
      font-size: 15px;
    }
  }

  > span {
    font-size: 9px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    opacity: 0.55;
  }

  @media (max-width: 1050px) {
    padding: 0 25px;
  }
`;
