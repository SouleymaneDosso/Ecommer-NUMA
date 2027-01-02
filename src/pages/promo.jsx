import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useCallback,
  memo,
  useContext,
} from "react";

import { ThemeContext} from "../Utils/Context";
import styled from "styled-components";
import { useNavigate, useNavigationType } from "react-router-dom";
import { FiFilter, FiChevronDown, FiArrowUpRight } from "react-icons/fi";
import { LoaderWrapper, Loader } from "../Utils/Rotate";

// ==============================
// STYLES
// ==============================

const PageWrapper = styled.main`
  width: 100%;
  min-height: 100vh;
   background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#fff")};
  padding: 0;
  margin: 0;
`;

const PageContainer = styled.div`
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
`;


const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  padding: 1rem 1.5rem;
  margin: 0;
  border-top: 1px solid ${({ $isdark }) => ($isdark ? "#333" : "#ddd")};
  border-bottom: 1px solid ${({ $isdark }) => ($isdark ? "#333" : "#ddd")};
  background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#fff")};

  @media (max-width: 700px) {
    align-items: stretch;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem 0.75rem;
  }
`;


const Sidebar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.9rem;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const FilterLabel = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
   color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#666666")};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 1.3px;
  text-transform: uppercase;
  white-space: nowrap;
  margin-right: 0.6rem;

  @media (max-width: 700px) {
    display: none;
  }
`;

// Bouton filtre : miniature + nom du genre
const FilterButton = styled.button`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: none;
  background: transparent;
  color: ${({ $active, $isdark }) => ($active ? ($isdark ? "#ffffff" : "#000000") : ($isdark ? "#ffffff" : "#666666"))};
  font-size: 0.7rem;
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  cursor: pointer;
`;

const Thumb = styled.span`
  display: block;
  width: 58px;
  height: 72px;
  padding: 2px;
border: 1px solid ${({ $active, $isdark }) =>
  $active
    ? ($isdark ? "#ffffff" : "#000000")
    : ($isdark ? "#333333" : "#dddddd")};
  background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#ffffff")};

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#ffffff")};
  }
`;

const ToolbarRight = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1.2rem;
  flex-shrink: 0;
`;

const CountBadge = styled.span`
  color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#666666")};
  font-size: 0.78rem;
  white-space: nowrap;

  strong {
    color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#000000")};
  }
`;

const SortWrapper = styled.div`
  position: relative;
`;

const SortSelect = styled.select`
  appearance: none;
  border: none;
  outline: none;
  background: transparent;
  color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#000000")};
  padding: 0.6rem 2rem 0.6rem 0.5rem;
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
`;

const SortIcon = styled(FiChevronDown)`
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#666666")};
  pointer-events: none;
`;

// Grille bord à bord : aucun espace entre les photos
const Grid = styled.div`
  display: grid;
  width: 100%;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  margin: 0;
  padding: 0;

  @media (max-width: 1100px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 760px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const ProductCard = styled.article`
  min-width: 0;
  cursor: pointer;
  background: transparent;
  margin: 0;
  padding: 0;
  animation: appear 0.5s ease both;

  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* Zoom réservé aux appareils avec souris */
  @media (hover: hover) {
    &:hover img {
      transform: scale(1.045);
    }
  }

  &:focus-visible {
    outline: 2px solid #000000;
    outline-offset: -3px;
  }
`;

const ImageArea = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#ffffff")};
  margin: 0;
  padding: 0;
`;

const ProductCarousel = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  overscroll-behavior-x: contain;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const ProductSlide = styled.div`
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  scroll-snap-align: start;
`;

const ProductImage = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.65s cubic-bezier(0.2, 0.65, 0.3, 1);
`;

// Pas de backdrop-filter : coûteux pendant le défilement des photos
const ProductDots = styled.div`
  position: absolute;
  left: 50%;
  bottom: 13px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 10px;
  border-radius: 20px;
  background: ${({ $isdark }) => ($isdark ? "rgba(30, 29, 26, 0.45)" : "rgba(255, 255, 255, 0.45)")};
  pointer-events: none;
`;


const ProductDot = styled.span`
  display: block;
  width: ${({ $active }) => ($active ? "17px" : "5px")};
  height: 5px;
  border-radius: 10px;

  background: ${({ $active, $isdark }) =>
    $active
      ? ($isdark ? "#ffffff" : "#000000")
      : ($isdark
          ? "rgba(255,255,255,0.45)"
          : "rgba(0,0,0,0.35)")};

  transition: width 0.2s ease;
`;


const ProductInfo = styled.div`
  padding: 0.9rem 0.65rem 1rem;

  @media (max-width: 600px) {
    padding: 0.7rem 0.45rem 0.8rem;
  }
`;

const ProductTitle = styled.h3`
  color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#000000")};
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.45;
  margin: 0 0 0.65rem;

  @media (max-width: 600px) {
    font-size: 0.9rem;
  }
`;

const ProductBottom = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
`;

const PriceGroup = styled.div`
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.45rem;
`;

const ProductPrice = styled.span`
  color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#000000")};
  font-size: 0.9rem;
  font-weight: 700;
`;

const OldPrice = styled.span`
  color: #888888;
  font-size: 0.76rem;
  font-weight: 400;
  text-decoration: line-through;
`;

const ProductArrow = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 27px;
  height: 27px;
  flex-shrink: 0;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#333333" : "#dddddd")};
  color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#000000")};
  border-radius: 50%;
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.25s ease, transform 0.25s ease;

  ${ProductCard}:hover & {
    opacity: 1;
    transform: translateX(0);
  }

  @media (max-width: 700px) {
    display: none;
  }
`;

const EmptyState = styled.div`
  padding: 5rem 1.5rem;
  text-align: center;
  border: 1px solid ${({ $isdark }) => ($isdark ? "#333333" : "#dddddd")};
  background: ${({ $isdark }) => ($isdark ? "#0a0a0a" : "#ffffff")};
  margin: 1rem;
`;

const EmptyTitle = styled.h2`
  color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#000000")};
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1.6rem;
  font-weight: 400;
  margin: 0 0 0.7rem;
`;

const EmptyText = styled.p`
  color: ${({ $isdark }) => ($isdark ? "#ffffff" : "#666666")};
  font-size: 0.88rem;
  margin: 0;
`;

// ==============================
// HELPERS PRIX
// ==============================

const formatPrice = (price) => Number(price).toLocaleString("fr-FR");

const getPriceData = (product) => {
  const currentPrice = Number(product.price || 0);
  const previousPrice = Number(product.prixAvant || 0);

  const hasDiscount =
    Number.isFinite(currentPrice) &&
    Number.isFinite(previousPrice) &&
    currentPrice > 0 &&
    previousPrice > currentPrice;

  return { currentPrice, previousPrice, hasDiscount };
};

// ==============================
// CARTE PRODUIT
// Chaque carte gère ses propres dots : faire défiler
// une photo ne redessine plus toute la page.
// ==============================

const PromoCard = memo(function PromoCard({ product, index, onOpen, isdark }) {
  const [imageIndex, setImageIndex] = useState(0);
  const frameRef = useRef(null);

  const images = product.images.filter((img) => img?.url);
  const priceData = getPriceData(product);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  // Une seule lecture de la position par image affichée.
  const handleScroll = (event) => {
    const element = event.currentTarget;
    cancelAnimationFrame(frameRef.current);

    frameRef.current = requestAnimationFrame(() => {
      if (!element.clientWidth) return;
      setImageIndex(Math.round(element.scrollLeft / element.clientWidth));
    });
  };

  return (
    <ProductCard 
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
      role="link"
      tabIndex={0}
      aria-label={`Voir ${product.title || "ce produit"}`}
      onClick={() => onOpen(product._id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(product._id);
        }
      }}
    >
      <ImageArea >
        <ProductCarousel onScroll={handleScroll}>
          {images.map((img, idx) => (
            <ProductSlide key={img._id || img.url || idx}>
              <ProductImage
                src={img.url}
                alt={product.title || "Produit en promotion"}
                loading="lazy"
                decoding="async"
                draggable="false"
              />
            </ProductSlide>
          ))}
        </ProductCarousel>

        {images.length > 1 && (
          <ProductDots $isdark={isdark}>
            {images.map((_, idx) => (
              <ProductDot key={idx} $active={imageIndex === idx} $isdark={isdark} />
            ))}
          </ProductDots>
        )}
      </ImageArea>

      <ProductInfo>
        <ProductTitle $isdark={isdark}>{product.title}</ProductTitle>

        <ProductBottom>
          <PriceGroup >
            <ProductPrice $isdark={isdark}>
              {formatPrice(priceData.currentPrice)} FCFA
            </ProductPrice>

            {priceData.hasDiscount && (
              <OldPrice >{formatPrice(priceData.previousPrice)} FCFA</OldPrice>
            )}
          </PriceGroup>

          <ProductArrow>
            <FiArrowUpRight size={15} />
          </ProductArrow>
        </ProductBottom>
      </ProductInfo>
    </ProductCard>
  );
});

// ==============================
// COMPONENT
// ==============================

export default function PromoLuxury() {
  const navigate = useNavigate();
  const navigationType = useNavigationType();
const themeContext = useContext(ThemeContext);
const theme = themeContext?.theme;
 const $isdark = theme === "light";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genreFilter, setGenreFilter] = useState("Tous");
  const [sortBy, setSortBy] = useState("default");

  // Remonte en haut une fois la page affichée (sauf au retour arrière).
  useLayoutEffect(() => {
    if (!loading && navigationType !== "POP") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [loading, navigationType]);

  // Récupération des promotions
  useEffect(() => {
    let mounted = true;

    async function fetchProducts() {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/produits`);

        if (!res.ok) {
          throw new Error("Impossible de récupérer les promotions.");
        }

        const data = await res.json();

        const promos = (Array.isArray(data) ? data : []).filter(
          (p) =>
            p.badge === "promo" &&
            !(p.precommande === true && p.disponible === false) &&
            Array.isArray(p.images) &&
            p.images.some((img) => img?.url),
        );

        if (mounted) setProducts(promos);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      mounted = false;
    };
  }, []);

  // Catégories, chacune avec la photo d'un de ses produits
  const genres = useMemo(() => {
    const thumbnail = (product) => {
      const images = product?.images?.filter((img) => img?.url) || [];
      return (images.find((img) => img.isMain) || images[0])?.url;
    };

    const names = [...new Set(products.map((p) => p.genre).filter(Boolean))];

    return [
      { name: "Tous", image: thumbnail(products[0]) },
      ...names.map((name) => ({
        name,
        image: thumbnail(products.find((p) => p.genre === name)),
      })),
    ];
  }, [products]);

  // Filtrage et tri
  const filteredProducts = useMemo(() => {
    const result =
      genreFilter === "Tous"
        ? [...products]
        : products.filter((p) => p.genre === genreFilter);

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
        break;

      case "price-desc":
        result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
        break;

      case "title-asc":
        result.sort((a, b) =>
          String(a.title || "").localeCompare(String(b.title || ""), "fr"),
        );
        break;

      case "title-desc":
        result.sort((a, b) =>
          String(b.title || "").localeCompare(String(a.title || ""), "fr"),
        );
        break;

      default:
        break;
    }

    return result;
  }, [products, genreFilter, sortBy]);

  // Navigation vers la fiche produit
  const openProduct = useCallback(
    (id) => {
      navigate(`/produit/${id}`);
    },
    [navigate],
  );

if (loading) {
  return (
    <PageWrapper $isdark={$isdark} data-scroll-ready="false">
      <LoaderWrapper>
        <Loader />
      </LoaderWrapper>
    </PageWrapper>
  );
}

  return (
    <PageWrapper $isdark={$isdark} data-scroll-ready="true">
      <PageContainer >
        <Toolbar $isdark={$isdark}>
          <Sidebar>
            <FilterLabel $isdark={$isdark}>
              <FiFilter size={13} />
              Catégories
            </FilterLabel>

            {genres.map(({ name, image }) => (
              <FilterButton $isdark={$isdark}
                key={name}
                type="button"
                $active={genreFilter === name}
                aria-pressed={genreFilter === name}
                onClick={() => setGenreFilter(name)}
              >
                <Thumb $active={genreFilter === name} $isdark={$isdark}>
                  {image && <img src={image} alt="" decoding="async" />}
                </Thumb>
                {name}
              </FilterButton>
            ))}
          </Sidebar>

          <ToolbarRight>
            <CountBadge $isdark={$isdark}>
              <strong>{filteredProducts.length}</strong>{" "}
              {filteredProducts.length > 1 ? "articles" : "article"}
            </CountBadge>

            <SortWrapper>
              <SortSelect $isdark={$isdark}
                aria-label="Trier les promotions"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Trier par</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
                <option value="title-asc">Nom A → Z</option>
                <option value="title-desc">Nom Z → A</option>
              </SortSelect>
              <SortIcon $isdark={$isdark} />
            </SortWrapper>
          </ToolbarRight>
        </Toolbar>

        {filteredProducts.length === 0 ? (
          <EmptyState $isdark={$isdark}>
            <EmptyTitle $isdark={$isdark}>
              Aucune promotion disponible
            </EmptyTitle>
            <EmptyText $isdark={$isdark}>
              Aucune offre ne correspond à cette catégorie pour le moment.
            </EmptyText>
          </EmptyState>
        ) : (
          <Grid>
            {filteredProducts.map((product, index) => (
              <PromoCard
                key={product._id}
                product={product}
                index={index}
                onOpen={openProduct}
                isdark={$isdark}
              />
            ))}
          </Grid>
        )}
      </PageContainer>
    </PageWrapper>
  );
}