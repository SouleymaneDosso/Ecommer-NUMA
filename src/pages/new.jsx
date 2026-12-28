
import {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import styled, { keyframes } from "styled-components";
import { useNavigate } from "react-router-dom";
import { FiChevronDown, FiArrowUpRight, FiPlay } from "react-icons/fi";
import { LoaderWrapper, Loader } from "../Utils/Rotate";

// =====================================================
// CONFIGURATION
// =====================================================

const API_URL = import.meta.env.VITE_API_URL || "";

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
    transform: scale(1.01);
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
  --paper: #fff;
  --ink: #000;
  --muted: #666;
  --accent: #000;
  --line: #ddd;

  width: 100%;
  min-height: 100vh;
  margin: 0;
  padding: 0;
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
  padding: 35px 5% 55px;

  animation: ${fadeUp} 0.8s ease both;

  @media (max-width: 700px) {
    padding: 25px 5% 32px;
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

  background: rgba(255, 255, 255, 0.96);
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

  color: ${({ $active }) => ($active ? "#000" : "#666")};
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
    background: #000;
    transition: width 0.25s ease;
  }

  &:hover {
    color: #000;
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
// PRODUCT GRID
// =====================================================

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));

  width: 100%;
  gap: 0;
  margin: 0;
  padding: 0;
  align-items: stretch;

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

  display: flex;
  flex-direction: column;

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
  aspect-ratio: 3 / 4;
  margin: 0;
  padding: 0;

  overflow: hidden;
  background: #f5f5f5;
`;

const ProductCarousel = styled.div`
  display: flex;
  width: 100%;
  height: 100%;

  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  scroll-behavior: smooth;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }

  &::-webkit-scrollbar {
    display: none;
  }
`;

const ProductSlide = styled.div`
  flex: 0 0 100%;
  width: 100%;
  min-width: 100%;
  height: 100%;

  display: flex;
  align-items: center;
  justify-content: center;

  margin: 0;
  padding: 0;
  scroll-snap-align: start;
`;

const ProductImage = styled.img`
  display: block;

  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;

  object-fit: contain;
  object-position: center;

  animation: ${reveal} 0.6s ease both;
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

  background: rgba(255, 255, 255, 0.95);
  color: #000;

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

  background: ${({ $active }) =>
    $active ? "#111" : "rgba(0,0,0,.35)"};

  transition: width 0.25s ease;
`;

const ProductInfo = styled.div`
  flex: 1;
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
// PRODUCT VIDEOS
// =====================================================

const VideoSection = styled.section`
  width: 100%;
  margin: 75px 0 0;
  padding: 0 5% 70px;

  animation: ${fadeUp} 0.8s ease both;

  @media (max-width: 700px) {
    margin-top: 45px;
    padding: 0 0 40px;
  }
`;

const VideoHeading = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;

  @media (max-width: 600px) {
    padding: 0 5%;
    margin-bottom: 16px;
  }
`;

const VideoEyebrow = styled.span`
  display: block;
  margin-bottom: 12px;

  color: var(--muted);
  font-size: 9px;
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const VideoTitle = styled.h2`
  margin: 0;

  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(34px, 5vw, 62px);
  font-weight: 400;
  letter-spacing: -2px;
  line-height: 1;

  span {
    font-style: italic;
  }
`;

const VideoCounter = styled.span`
  flex-shrink: 0;
  padding-bottom: 5px;

  color: var(--muted);
  font-size: 9px;
  letter-spacing: 1px;
`;

const VideoFrame = styled.div`
  position: relative;
  width: 100%;
  height: min(68vw, 680px);
  min-height: 300px;
  overflow: hidden;
  background: #111;

  @media (max-width: 700px) {
    height: 125vw;
    min-height: 0;
    max-height: 560px;
  }
`;

const ProductVideo = styled.video`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  background: #111;
`;

const VideoProductLink = styled.button`
  position: absolute;
  left: 25px;
  bottom: 25px;
  z-index: 2;

  display: flex;
  align-items: center;
  gap: 12px;

  padding: 12px 16px;
  border: 1px solid rgba(255, 255, 255, 0.55);

  background: rgba(0, 0, 0, 0.25);
  color: white;

  font-size: 9px;
  letter-spacing: 1.5px;
  text-transform: uppercase;

  backdrop-filter: blur(8px);
  cursor: pointer;
  transition: background 0.25s ease;

  &:hover {
    background: rgba(0, 0, 0, 0.65);
  }

  @media (max-width: 600px) {
    left: 15px;
    bottom: 15px;
    padding: 10px 12px;
    font-size: 8px;
  }
`;

const VideoProgressTrack = styled.div`
  width: 100%;
  height: 2px;
  background: #e5e5e5;
`;

const VideoProgressBar = styled.div`
  width: ${({ $progress }) => `${$progress}%`};
  height: 100%;
  background: #000;
  transition: width 0.15s linear;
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
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [imageIndexes, setImageIndexes] = useState({});
  const [genreFilter, setGenreFilter] = useState("Tous");
  const [sortBy, setSortBy] = useState("default");

  const [videoIndex, setVideoIndex] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);

  const videoRef = useRef(null);
  const carouselRefs = useRef({});

  // ---------------------------------------------------
  // CHARGEMENT PRODUITS + VIDÉOS
  // ---------------------------------------------------

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      try {
        const requests = await Promise.allSettled([
          fetch(`${API_URL}/api/produits`).then((response) => {
            if (!response.ok) {
              throw new Error("Impossible de charger les produits");
            }
            return response.json();
          }),

          fetch(`${API_URL}/api/videos/produits`).then((response) => {
            if (!response.ok) {
              throw new Error("Impossible de charger les vidéos");
            }
            return response.json();
          }),
        ]);

        if (!mounted) return;

        const productRequest = requests[0];
        const videoRequest = requests[1];

        let newProducts = [];

        if (productRequest.status === "fulfilled") {
          const data = productRequest.value;

          newProducts = Array.isArray(data)
            ? data.filter(
                (product) =>
                  product.badge === "new" &&
                  !(
                    product.precommande === true &&
                    product.disponible === false
                  ) &&
                  product.images?.length,
              )
            : [];

          setProducts(newProducts);

          const indexes = {};

          newProducts.forEach((product) => {
            const mainIndex = product.images.findIndex(
              (image) => image.isMain,
            );

            indexes[product._id] = mainIndex >= 0 ? mainIndex : 0;
          });

          setImageIndexes(indexes);
        } else {
          console.error(
            "Erreur chargement nouveautés :",
            productRequest.reason,
          );
        }

        if (videoRequest.status === "fulfilled") {
          const receivedVideos = Array.isArray(
            videoRequest.value?.videos,
          )
            ? videoRequest.value.videos.filter(
                (video) => video?.url && video?.produitId,
              )
            : [];

          setVideos(receivedVideos);
        } else {
          console.error(
            "Erreur chargement vidéos nouveautés :",
            videoRequest.reason,
          );
        }
      } catch (error) {
        console.error("Erreur chargement nouveautés :", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchData();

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
  // VIDÉOS DES PRODUITS NEW UNIQUEMENT
  // ---------------------------------------------------

  const videosByProduct = useMemo(() => {
    const newProductIds = new Set(
      products.map((product) => String(product._id)),
    );

    return videos
      .map((video) => {
        const productId =
          typeof video.produitId === "object"
            ? String(
                video.produitId?._id ||
                  video.produitId?.id ||
                  "",
              )
            : String(video.produitId || "");

        if (!newProductIds.has(productId)) {
          return null;
        }

        const product = products.find(
          (item) => String(item._id) === productId,
        );

        if (!product || product.badge !== "new") {
          return null;
        }

        const videoUrl = /^https?:\/\//i.test(video.url)
          ? video.url
          : `${API_URL}${video.url.startsWith("/") ? "" : "/"}${video.url}`;

        return {
          ...video,
          produit: product,
          videoUrl,
        };
      })
      .filter(Boolean);
  }, [videos, products]);

  // Réinitialise l'index si la liste des vidéos change.
  useEffect(() => {
    setVideoIndex(0);
    setVideoProgress(0);
    setVideoError(false);
  }, [videosByProduct.length]);

  // Lance la vidéo active.
  useEffect(() => {
    const video = videoRef.current;

    if (!video || !videosByProduct.length) return;

    setVideoProgress(0);
    setVideoError(false);

    video.load();

    const playPromise = video.play();

    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Le navigateur peut bloquer la lecture automatique.
      });
    }
  }, [videoIndex, videosByProduct]);

  const activeVideo = videosByProduct[videoIndex];

  const handleVideoTimeUpdate = useCallback(() => {
    const video = videoRef.current;

    if (!video || !video.duration || !Number.isFinite(video.duration)) {
      return;
    }

    setVideoProgress(
      Math.min(100, (video.currentTime / video.duration) * 100),
    );
  }, []);

  const handleNextVideo = useCallback(() => {
    if (videosByProduct.length <= 1) {
      setVideoIndex(0);
      return;
    }

    setVideoIndex((previous) => (previous + 1) % videosByProduct.length);
  }, [videosByProduct.length]);

  // ---------------------------------------------------
  // CARROUSEL PRODUITS
  // ---------------------------------------------------

  const handleProductScroll = useCallback((productId) => {
    const element = carouselRefs.current[productId];

    if (!element || !element.clientWidth) return;

    const index = Math.round(
      element.scrollLeft / element.clientWidth,
    );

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
              Découvrez nos dernières créations. Des pièces sélectionnées
              avec exigence pour une allure contemporaine et intemporelle.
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
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id}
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
                          $active={
                            imageIndexes[product._id] === imageIndex
                          }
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
            ))}
          </Grid>
        )}

        {/* -------------------------------------------------
            VIDÉOS DES NOUVEAUTÉS UNIQUEMENT
        -------------------------------------------------- */}

        {activeVideo && !videoError && (
          <VideoSection>
            <VideoHeading>
              <div>
                <VideoEyebrow>MAISON NUMA — EN MOUVEMENT</VideoEyebrow>

                <VideoTitle>
                  Les pièces <span>en vidéo.</span>
                </VideoTitle>
              </div>

              {videosByProduct.length > 1 && (
                <VideoCounter>
                  {String(videoIndex + 1).padStart(2, "0")} /{" "}
                  {String(videosByProduct.length).padStart(2, "0")}
                </VideoCounter>
              )}
            </VideoHeading>

            <VideoFrame>
              <ProductVideo
                ref={videoRef}
                key={activeVideo.videoUrl}
                src={activeVideo.videoUrl}
                autoPlay
                muted
                playsInline
                loop={videosByProduct.length === 1}
                preload="auto"
                onTimeUpdate={handleVideoTimeUpdate}
                onEnded={handleNextVideo}
                onError={() => setVideoError(true)}
              />

              <VideoProductLink
                type="button"
                onClick={() =>
                  navigate(`/produit/${activeVideo.produit._id}`)
                }
              >
                <FiPlay size={13} />
                Découvrir {activeVideo.produit.title}
                <FiArrowUpRight size={14} />
              </VideoProductLink>
            </VideoFrame>

            <VideoProgressTrack>
              <VideoProgressBar $progress={videoProgress} />
            </VideoProgressTrack>
          </VideoSection>
        )}
      </Container>
    </PageWrapper>
  );
}
