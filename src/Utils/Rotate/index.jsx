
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
    object-fit: contain;

    opacity: 0;
    animation: ${logoReveal} 1.15s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  @media (prefers-reduced-motion: reduce) {
    img {
      opacity: 1;
      animation: none;
      clip-path: none;
      transform: none;
    }
  }
`;

export const Loader = () => (
  <LoaderContent>
    <img src="/logo-numa.svg" alt="NUMA — Maison de mode" />
  </LoaderContent>
);
