
import styled, { keyframes } from "styled-components";

// Révélation progressive du logo
const drawLogo = keyframes`
  0% {
    clip-path: inset(0 100% 0 0);
    opacity: 0;
  }

  10% {
    opacity: 1;
  }

  100% {
    clip-path: inset(0 0 0 0);
    opacity: 1;
  }
`;

// Ligne lumineuse qui accompagne le dessin
const tracingLine = keyframes`
  0% {
    left: 0;
    opacity: 0;
  }

  10% {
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

// Apparition du nom
const textReveal = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
    letter-spacing: 8px;
  }

  to {
    opacity: 1;
    transform: translateY(0);
    letter-spacing: 5px;
  }
`;

// Respiration du logo
const breathe = keyframes`
  0%, 100% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.025);
  }
`;

// Ligne de chargement
const progress = keyframes`
  from {
    transform: scaleX(0);
  }

  to {
    transform: scaleX(1);
  }
`;

// ÉCRAN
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

// CONTENU
const LoaderContent = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  padding: 30px;

  .logo-stage {
    position: relative;
    width: clamp(220px, 32vw, 340px);
    overflow: hidden;
    animation: ${breathe} 3s ease-in-out 2.5s infinite;
  }

  .logo-stage img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;

    clip-path: inset(0 100% 0 0);
    animation: ${drawLogo} 2.2s cubic-bezier(.65, 0, .25, 1) forwards;
  }

  .tracing-line {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;

    width: 1px;
    background: #000000;
    box-shadow: 0 0 9px rgba(0,0,0,.2);

    opacity: 0;
    animation: ${tracingLine} 2.2s cubic-bezier(.65, 0, .25, 1) forwards;
  }

  .brand-name {
    margin-top: 35px;

    font-family: Georgia, "Times New Roman", serif;
    font-size: 11px;
    font-weight: 400;
    letter-spacing: 5px;
    color: #111111;

    opacity: 0;
    animation: ${textReveal} 1s ease 1.8s forwards;
  }

  .brand-caption {
    margin-top: 12px;

    font-family: Arial, sans-serif;
    font-size: 8px;
    font-weight: 400;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #999999;

    opacity: 0;
    animation: ${textReveal} 1s ease 2.1s forwards;
  }

  .progress-track {
    width: 115px;
    height: 1px;
    margin-top: 35px;
    background: #eeeeee;
    overflow: hidden;
  }

  .progress-line {
    width: 100%;
    height: 100%;
    background: #111111;
    transform-origin: left;
    transform: scaleX(0);
    animation: ${progress} 2.8s ease forwards;
  }

  @media (max-width: 600px) {
    .logo-stage {
      width: 250px;
    }

    .brand-name {
      margin-top: 28px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &, * {
      animation: none !important;
    }

    .logo-stage img {
      clip-path: none;
      opacity: 1;
    }

    .brand-name,
    .brand-caption {
      opacity: 1;
    }
  }
`;

// LOADER MAISON NUMA
export const Loader = () => (
  <LoaderContent>
    <div className="logo-stage">
      <img src="/logo.jpg" alt="Maison NUMA" />
      <div className="tracing-line" />
    </div>

    <div className="brand-name">
      MAISON NUMA
    </div>

    <div className="brand-caption">
      L'élégance dans chaque détail
    </div>

    <div className="progress-track">
      <div className="progress-line" />
    </div>
  </LoaderContent>
);
