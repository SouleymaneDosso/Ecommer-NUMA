import styled, { keyframes } from "styled-components";

// Révélation rapide du logo SVG (1 seconde)
const drawLogo = keyframes`
  from {
    clip-path: inset(0 100% 0 0);
    opacity: 0;
  }

  to {
    clip-path: inset(0 0 0 0);
    opacity: 1;
  }
`;

// Trait qui accompagne la révélation
const tracingLine = keyframes`
  0% {
    left: 0;
    opacity: 0;
  }

  8% {
    opacity: 1;
  }

  90% {
    opacity: 1;
  }

  100% {
    left: 100%;
    opacity: 0;
  }
`;

// Apparition discrète de la signature
const textReveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

// ÉCRAN DE CHARGEMENT
export const LoaderWrapper = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;

  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;

  display: flex;
  align-items: center;
  justify-content: center;

  background: #ffffff;
  overflow: hidden;
`;

// CONTENU DU LOADER
const LoaderContent = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;

  .logo-stage {
    position: relative;
    width: clamp(250px, 32vw, 390px);
    max-width: 82vw;
    overflow: hidden;
  }

  .logo-stage img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;

    opacity: 0;
    clip-path: inset(0 100% 0 0);
    animation: ${drawLogo} 1s cubic-bezier(.65, 0, .25, 1) forwards;
  }

  .tracing-line {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 1px;
    background: #000000;
    box-shadow: 0 0 7px rgba(0, 0, 0, .18);
    opacity: 0;
    animation: ${tracingLine} 1s cubic-bezier(.65, 0, .25, 1) forwards;
    pointer-events: none;
  }

  .brand-caption {
    margin-top: 22px;
    font-family: Arial, sans-serif;
    font-size: 8px;
    font-weight: 400;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #999999;

    opacity: 0;
    animation: ${textReveal} .35s ease .65s forwards;
  }

  @media (max-width: 600px) {
    .logo-stage {
      width: 290px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .logo-stage img {
      opacity: 1;
      clip-path: none;
      animation: none;
    }

    .tracing-line {
      display: none;
      animation: none;
    }

    .brand-caption {
      opacity: 1;
      animation: none;
    }
  }
`;

// LOADER MAISON NUMA
export const Loader = () => (
  <LoaderContent>
    <div className="logo-stage">
      <img src="/logo-numa.svg" alt="NUMA — Maison de mode" />
      <div className="tracing-line" />
    </div>

    <div className="brand-caption">
      L'élégance dans chaque détail
    </div>
  </LoaderContent>
);
