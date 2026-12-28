
import styled, { keyframes } from "styled-components";

// Apparition élégante
const logoReveal = keyframes`
  from {
    opacity: 0;
    transform: scale(0.85);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

// Respiration subtile
const breathe = keyframes`
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.04);
  }
`;

// Conteneur
export const LoaderWrapper = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
`;

// Contenu animé
const LoaderContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;

  img {
    width: 120px;
    height: auto;
    object-fit: contain;

    animation:
      ${logoReveal} 1s ease-out both,
      ${breathe} 2.5s ease-in-out 1s infinite;
  }

  span {
    font-family: Arial, sans-serif;
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 4px;
    color: #111111;
    animation: ${logoReveal} 1.2s ease both;
  }

  @media (max-width: 600px) {
    img {
      width: 95px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    img, span {
      animation: none;
    }
  }
`;

// Loader
export const Loader = () => (
  <LoaderContent>
    <img src="/logo.jpg" alt="Maison NUMA" />
    <span>MAISON NUMA</span>
  </LoaderContent>
);
