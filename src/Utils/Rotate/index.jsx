import styled from "styled-components";

// Écran de chargement NUMA
export const LoaderWrapper = styled.div`
  min-height: 100vh;
  min-height: 100dvh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #ffffff;
`;

const LoaderContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;

  img {
    display: block;
    width: clamp(250px, 32vw, 390px);
    max-width: 82vw;
    height: auto;
  }
`;


export const Loader = () => (
  <LoaderContent>
    <img src="/logo-numa.svg" alt="NUMA — Maison de mode" />
  </LoaderContent>
);
