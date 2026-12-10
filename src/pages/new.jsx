import {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  Fragment,
} from "react";
import styled, { keyframes } from "styled-components";
import { useNavigate } from "react-router-dom";
import { FiChevronDown, FiArrowUpRight } from "react-icons/fi";
import { LoaderWrapper, Loader } from "../Utils/Rotate";

// =====================================================
// ANIMATIONS
// =====================================================

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const reveal = keyframes`
  from {
    opacity: 0;
    transform: scale(1.015);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

// =====================================================
// PAGE
// =====================================================

const PageWrapper = styled.main`
  --paper: #faf9f6;
  --ink: #22211e;
  --muted: #89857d;
  --accent: #927b60;
  --line: #e9e6df;

  width: 100%;
  min-height: 100vh;
  padding-bottom: 60px;
  margin: 0;
  padding: 0 0 70px;
  background: var(--paper);
  color: var(--ink);
  overflow: hidden;

  * {
    box-sizing: border-box;
  }
`;

const Container = styled.div`
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
`;

// =====================================================
// INTRODUCTION
// =====================================================

const Intro = styled.header`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 30px;

  width: 100%;
  padding: 95px 5% 55px;

  animation: ${fadeUp} 0.8s ease both;

  @media (max-width: 700px) {
    padding: 65px 5% 32px;
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
`;

const IntroContent = styled.div`
  max-width: 850px;
`;

const Eyebrow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 2.5px;
  text-transform: uppercase;

  &::before {
    content: "";
    width: 20px;
    height: 1px;
    background: var(--accent);
  }
`;

const Title = styled.h1`
  margin: 23px 0 18px;

  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(60px, 9vw, 112px);
  font-weight: 400;
  letter-spacing: -5px;
  line-height: 0.92;

  span {
    color: var(--accent);
    font-style: italic;
  }

  @media (max-width: 700px) {
    font-size: clamp(52px, 14vw, 78px);
    letter-spacing: -3px;
    margin: 18px 0;
  }
`;

const IntroDescription = styled.p`
  max-width: 430px;
  margin: 0;

  color: var(--muted);
  font-size: 12px;
  line-height: 1.9;

  @media (max-width: 600px) {
    max-width: 340px;
    font-size: 11px;
  }
`;

const IntroCount = styled.div`
  padding-bottom: 5px;
  text-align: right;

  strong {
    display: block;
    font-family: Georgia, serif;
    font-size: 52px;
    font-weight: 400;
    line-height: 1;
  }

  span {
    color: var(--muted);
    font-size: 9px;
    letter-spacing: 1.8px;
    text-transform: uppercase;
  }

  @media (max-width: 700px) {
    display: none;
  }
`;

// =====================================================
// TOOLBAR
// =====================================================

const Toolbar = styled.div`
  position: sticky;
  top: 0;
  z-index: 20;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;

  width: 100%;
  padding: 13px 5%;
  margin: 0 0 0;

  background: rgba(250, 249, 246, 0.96);
  backdrop-filter: blur(14px);

  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);

  @media (max-width: 750px) {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    padding: 12px 5%;
  }
`;

const Filters = styled.div`
  display: flex;
  align-items: center;
  gap: 22px;

  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 750px) {
    padding-bottom: 3px;
  }
`;

const FilterButton = styled.button`
  position: relative;
  flex-shrink: 0;

  padding: 8px 0;

  border: none;
  background: transparent;

  color: ${({ $active }) => ($active ? "#22211e" : "#89857d")};

  font-size: 10px;
  font-weight: ${({ $active }) => ($active ? "600" : "400")};
  letter-spacing: 0.5px;

  cursor: pointer;
  transition: color 0.2s ease;

  &::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: 0;

    width: ${({ $active }) => ($active ? "100%" : "0")};
    height: 1px;
    background: #22211e;

    transition: width 0.25s ease;
  }

  &:hover {
    color: #22211e;
  }
`;

const ToolbarRight = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 18px;

  @media (max-width: 750px) {
    width: 100%;
    justify-content: space-between;
  }
`;

const Count = styled.span`
  color: var(--muted);
  font-size: 9px;
  letter-spacing: 1px;
  white-space: nowrap;
`;

const SortWrapper = styled.div`
  position: relative;
  width: 175px;

  @media (max-width: 750px) {
    width: 180px;
  }
`;

const SortSelect = styled.select`
  width: 100%;
  appearance: none;

  padding: 9px 30px 9px 0;

  border: none;
  border-bottom: 1px solid var(--line);
  border-radius: 0;

  background: transparent;
  color: var(--ink);

  font-size: 10px;
  cursor: pointer;
  outline: none;
`;

const SortIcon = styled(FiChevronDown)`
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--muted);
`;

// =====================================================
// GRID - PHOTOS BORD À BORD
// =====================================================

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));

  width: 100%;
  gap: 0;
  margin: 0;
  padding: 0;
  align-items: start;

  @media (max-width: 1100px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 750px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

// =====================================================
// PRODUCT CARD
// =====================================================

const ProductCard = styled.article`
  min-width: 0;
  width: 100%;
  margin: 0;
  padding: 0;

  cursor: pointer;
  overflow: hidden;

  animation: ${fadeUp} 0.65s ease both;

  &:hover {
    z-index: 1;
  }
`;

const ImageArea = styled.div`
  position: relative;
  display: block;

  width: 100%;
  margin: 0;
  padding: 0;

  overflow: hidden;
  background: #eeece7;
`;

const ProductCarousel = styled.div`
  display: flex;
  width: 100%;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  scroll-behavior: smooth;
  cursor: pointer;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const ProductSlide = styled.div`
  flex: 0 0 100%;
  width: 100%;
  min-width: 100%;
  margin: 0;
  padding: 0;
  scroll-snap-align: start;
`;

const ProductImage = styled.img`
  display: block;

  width: 100%;
  height: auto;
  aspect-ratio: 0.76;

  margin: 0;
  padding: 0;

  object-fit: cover;
  object-position: center;

  animation: ${reveal} 0.6s ease both;
  transition: transform 0.8s ease;

  ${ProductCard}:hover & {
    transform: scale(1.025);
  }

  @media (max-width: 600px) {
    aspect-ratio: 0.72;
  }
`;

const ProductArrow = styled.div`
  position: absolute;
  z-index: 4;
  right: 12px;
  bottom: 12px;

  width: 34px;
  height: 34px;

  display: grid;
  place-items: center;

  border-radius: 0;
  background: rgba(250, 249, 246, 0.95);
  color: #22211e;

  opacity: 0;
  transform: translateY(5px);
  transition: 0.3s;

  ${ProductCard}:hover & {
    opacity: 1;
    transform: translateY(0);
  }

  @media (max-width: 700px) {
    display: none;
  }
`;

const ProductDots = styled.div`
  position: absolute;
  bottom: 12px;
  left: 0;
  right: 0;

  display: flex;
  justify-content: center;
  gap: 5px;

  z-index: 3;
`;

const ProductDot = styled.span`
  width: ${({ $active }) => ($active ? "18px" : "5px")};
  height: 2px;

  background: ${({ $active }) => ($active ? "#fff" : "rgba(255,255,255,.55)")};

  transition: width 0.25s ease;
`;

const ProductInfo = styled.div`
  padding: 12px 10px 18px;

  @media (max-width: 600px) {
    padding: 9px 8px 14px;
  }
`;

const ProductGenre = styled.span`
  color: var(--muted);
  font-size: 8px;
  font-weight: 500;
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const ProductTitle = styled.h3`
  margin: 6px 0 8px;

  color: var(--ink);
  font-family: Georgia, "Times New Roman", serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.25;

  @media (max-width: 600px) {
    font-size: 14px;
  }
`;

const ProductBottom = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 5px;
`;

const ProductPrice = styled.span`
  color: var(--ink);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.2px;
`;

const ProductDiscover = styled.span`
  color: var(--muted);
  font-size: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;

  @media (max-width: 500px) {
    display: none;
  }
`;

// =====================================================
// EDITORIAL BANNER
// =====================================================

const BannerCard = styled.section`
  grid-column: 1 / -1;
  position: relative;

  width: 100%;
  height: 540px;
  margin: 0;
  padding: 0;

  overflow: hidden;
  background: #25231f;

  @media (max-width: 900px) {
    height: 420px;
  }

  @media (max-width: 600px) {
    height: 360px;
  }
`;

const BannerWrapper = styled.div`
  display: flex;

  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;

  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  scroll-behavior: smooth;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const BannerSlide = styled.div`
  position: relative;
  flex: 0 0 100%;

  width: 100%;
  height: 100%;
  overflow: hidden;
  scroll-snap-align: start;
`;

const BannerImage = styled.img`
  position: absolute;
  inset: 0;

  display: block;
  width: 100%;
  height: 100%;

  object-fit: cover;
  object-position: center;
`;

const BannerOverlay = styled.div`
  position: absolute;
  inset: 0;

  background: linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.58),
    rgba(0, 0, 0, 0.16) 75%
  );
`;

const BannerText = styled.div`
  position: absolute;
  left: 58px;
  bottom: 58px;
  z-index: 2;

  color: white;
  max-width: 520px;

  @media (max-width: 700px) {
    left: 22px;
    right: 22px;
    bottom: 38px;
  }
`;

const BannerLabel = styled.div`
  font-size: 8px;
  letter-spacing: 2.5px;
  text-transform: uppercase;
  margin-bottom: 16px;
  color: rgba(255, 255, 255, 0.75);
`;

const BannerTitle = styled.h2`
  font-family: Georgia, "Times New Roman", serif;
  font-weight: 400;
  font-size: clamp(44px, 6vw, 78px);
  letter-spacing: -3px;
  line-height: 0.98;
  margin: 0;

  @media (max-width: 600px) {
    font-size: 46px;
    letter-spacing: -2px;
  }
`;

const BannerDescription = styled.p`
  max-width: 360px;
  margin-top: 16px;

  color: rgba(255, 255, 255, 0.78);
  font-size: 11px;
  line-height: 1.8;
`;

const Dots = styled.div`
  position: absolute;
  right: 25px;
  bottom: 25px;
  z-index: 4;

  display: flex;
  gap: 7px;
`;

const Dot = styled.button`
  width: ${({ $active }) => ($active ? "26px" : "7px")};
  height: 2px;
  padding: 0;

  border: none;
  background: ${({ $active }) => ($active ? "#fff" : "rgba(255,255,255,.45)")};

  cursor: pointer;
  transition: 0.3s;
`;

// =====================================================
// EMPTY STATE
// =====================================================

const EmptyState = styled.div`
  padding: 100px 20px;
  text-align: center;
  border-top: 1px solid var(--line);

  h3 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 30px;
    font-weight: 400;
  }

  p {
    color: var(--muted);
    font-size: 12px;
  }
`;

// =====================================================
// COMPONENT
// =====================================================

export default function Nouveautes() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageIndexes, setImageIndexes] = useState({});
  const [genreFilter, setGenreFilter] = useState("Tous");
  const [sortBy, setSortBy] = useState("default");
  const [activeSlide, setActiveSlide] = useState(0);

  const bannerRef = useRef(null);
  const carouselRefs = useRef({});

  // ---------------------------------------------------
  // CHARGEMENT PRODUITS
  // ---------------------------------------------------

  useEffect(() => {
    let mounted = true;

    async function fetchProducts() {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL || ""}/api/produits`,
        );

        if (!res.ok) {
          throw new Error("Impossible de charger les produits");
        }

        const data = await res.json();

        const newProducts = Array.isArray(data)
          ? data.filter(
              (product) =>
                product.badge === "new" &&
                !(
                  product.precommande === true && product.disponible === false
                ) &&
                product.images?.length,
            )
          : [];

        if (!mounted) return;

        setProducts(newProducts);

        const indexes = {};

        newProducts.forEach((product) => {
          const mainIndex = product.images.findIndex((image) => image.isMain);

          indexes[product._id] = mainIndex >= 0 ? mainIndex : 0;
        });

        setImageIndexes(indexes);
      } catch (error) {
        console.error("Erreur chargement nouveautés :", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      mounted = false;
    };
  }, []);

  // ---------------------------------------------------
  // GENRES
  // ---------------------------------------------------

  const genres = useMemo(
    () => [
      "Tous",
      ...new Set(products.map((product) => product.genre).filter(Boolean)),
    ],
    [products],
  );

  // ---------------------------------------------------
  // FILTRES ET TRI
  // ---------------------------------------------------

  const filteredProducts = useMemo(() => {
    let result =
      genreFilter === "Tous"
        ? [...products]
        : products.filter((product) => product.genre === genreFilter);

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;

      case "price-desc":
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;

      case "title-asc":
        result.sort((a, b) =>
          String(a.title || "").localeCompare(String(b.title || "")),
        );
        break;

      case "title-desc":
        result.sort((a, b) =>
          String(b.title || "").localeCompare(String(a.title || "")),
        );
        break;

      default:
        break;
    }

    return result;
  }, [products, genreFilter, sortBy]);

  // ---------------------------------------------------
  // BANNIÈRE
  // ---------------------------------------------------

  const bannerImages = useMemo(() => {
    const source = products.find((product) => product.images?.length);

    return source?.images || [];
  }, [products]);

  useEffect(() => {
    if (!bannerRef.current || bannerImages.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setActiveSlide((previous) => {
        const next = (previous + 1) % bannerImages.length;

        bannerRef.current?.scrollTo({
          left: next * bannerRef.current.clientWidth,
          behavior: "smooth",
        });

        return next;
      });
    }, 5000);

    return () => clearInterval(timer);
  }, [bannerImages.length]);

  // ---------------------------------------------------
  // CARROUSEL PRODUITS
  // ---------------------------------------------------

  const handleProductScroll = useCallback((productId) => {
    const element = carouselRefs.current[productId];

    if (!element) return;

    const index = Math.round(element.scrollLeft / element.clientWidth);

    setImageIndexes((previous) => ({
      ...previous,
      [productId]: index,
    }));
  }, []);

  // ---------------------------------------------------
  // LOADING
  // ---------------------------------------------------

  if (loading) {
    return (
      <LoaderWrapper>
        <Loader />
      </LoaderWrapper>
    );
  }

  // ---------------------------------------------------
  // AFFICHAGE
  // ---------------------------------------------------

  return (
    <PageWrapper>
      <Container>
        <Intro>
          <IntroContent>
            <Eyebrow>MAISON NUMA — COLLECTION</Eyebrow>

            <Title>
              Les <span>nouveautés.</span>
            </Title>

            <IntroDescription>
              Découvrez nos dernières créations. Des pièces sélectionnées avec
              exigence pour une allure contemporaine et intemporelle.
            </IntroDescription>
          </IntroContent>

          <IntroCount>
            <strong>{filteredProducts.length}</strong>
            <span>Pièces disponibles</span>
          </IntroCount>
        </Intro>

        <Toolbar>
          <Filters>
            {genres.map((genre) => (
              <FilterButton
                key={genre}
                $active={genreFilter === genre}
                onClick={() => setGenreFilter(genre)}
              >
                {genre}
              </FilterButton>
            ))}
          </Filters>

          <ToolbarRight>
            <Count>{filteredProducts.length} PIÈCES</Count>

            <SortWrapper>
              <SortSelect
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="default">Trier par</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
                <option value="title-asc">Nom A → Z</option>
                <option value="title-desc">Nom Z → A</option>
              </SortSelect>

              <SortIcon size={14} />
            </SortWrapper>
          </ToolbarRight>
        </Toolbar>

        {filteredProducts.length === 0 ? (
          <EmptyState>
            <h3>Aucune nouveauté pour le moment.</h3>
            <p>Nos prochaines créations arrivent bientôt.</p>
          </EmptyState>
        ) : (
          <Grid>
            {filteredProducts.map((product, index) => (
              <Fragment key={product._id}>
                {index === 2 && bannerImages.length > 0 && (
                  <BannerCard>
                    <BannerWrapper ref={bannerRef}>
                      {bannerImages.map((image, imageIndex) => (
                        <BannerSlide key={imageIndex}>
                          <BannerImage
                            src={image.url}
                            alt={`Collection NUMA ${imageIndex + 1}`}
                            loading="lazy"
                          />

                          <BannerOverlay />
                        </BannerSlide>
                      ))}
                    </BannerWrapper>

                    {bannerImages.length > 1 && (
                      <Dots>
                        {bannerImages.map((_, imageIndex) => (
                          <Dot
                            key={imageIndex}
                            $active={activeSlide === imageIndex}
                            onClick={() => {
                              setActiveSlide(imageIndex);

                              bannerRef.current?.scrollTo({
                                left:
                                  imageIndex * bannerRef.current.clientWidth,
                                behavior: "smooth",
                              });
                            }}
                          />
                        ))}
                      </Dots>
                    )}
                  </BannerCard>
                )}

                <ProductCard
                  onClick={() => navigate(`/produit/${product._id}`)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      navigate(`/produit/${product._id}`);
                    }
                  }}
                >
                  <ImageArea>
                    <ProductArrow>
                      <FiArrowUpRight size={18} />
                    </ProductArrow>

                    <ProductCarousel
                      ref={(element) => {
                        carouselRefs.current[product._id] = element;
                      }}
                      onScroll={() => handleProductScroll(product._id)}
                    >
                      {product.images.map((image, imageIndex) => (
                        <ProductSlide key={imageIndex}>
                          <ProductImage
                            src={image.url}
                            alt={product.title}
                            loading="lazy"
                          />
                        </ProductSlide>
                      ))}
                    </ProductCarousel>

                    {product.images.length > 1 && (
                      <ProductDots>
                        {product.images.map((_, imageIndex) => (
                          <ProductDot
                            key={imageIndex}
                            $active={imageIndexes[product._id] === imageIndex}
                          />
                        ))}
                      </ProductDots>
                    )}
                  </ImageArea>

                  <ProductInfo>
                    <ProductGenre>
                      {product.genre || "COLLECTION NUMA"}
                    </ProductGenre>

                    <ProductTitle>{product.title}</ProductTitle>

                    <ProductBottom>
                      <ProductPrice>
                        {Number(product.price || 0).toLocaleString("fr-FR")}{" "}
                        FCFA
                      </ProductPrice>

                      <ProductDiscover>Découvrir ↗</ProductDiscover>
                    </ProductBottom>
                  </ProductInfo>
                </ProductCard>
              </Fragment>
            ))}
          </Grid>
        )}
      </Container>
    </PageWrapper>
  );
}
