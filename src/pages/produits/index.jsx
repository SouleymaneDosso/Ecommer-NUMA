
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import {
  FiArrowLeft,
  FiChevronDown,
  FiChevronUp,
  FiImage,
} from "react-icons/fi";

import AddToCartBar from "../../components/AddToCartBar";
import ProductImages from "../../components/ProductImages";
import Comments from "../../components/Comments";
import Recommendations from "../../components/Recommendations";
import { LoaderWrapper, Loader } from "../../Utils/Rotate";
import ProductDescription from "../../components/ProductDescription";
import ProductDetailsInfo from "../../components/ProductDetailsInfo";

// ======================================================
// STYLES
// ======================================================

const PageWrapper = styled.main`
  background: #fff;
  color: #171717;
  
`;

const TopBar = styled.div`
  width: 100%;
  padding: 22px 5%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #eeeeeb;

  @media (max-width: 768px) {
    padding: 17px 5%;
  }
`;

const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  border: none;
  background: transparent;
  color: #555;
  font-size: 12px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.25s ease;

  svg {
    font-size: 17px;
    transition: transform 0.25s ease;
  }

  &:hover {
    color: #000;

    svg {
      transform: translateX(-4px);
    }
  }
`;

const TopLabel = styled.span`
  font-size: 10px;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: #999;

  @media (max-width: 500px) {
    font-size: 9px;
    letter-spacing: 1.5px;
  }
`;

const MainContainer = styled.div`
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  padding: 35px 5% 0;

  @media (max-width: 768px) {
    padding: 20px 4% 0;
  }
`;

const Breadcrumb = styled.div`
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 28px;

  font-size: 10px;
  color: #999;
  letter-spacing: 1.5px;
  text-transform: uppercase;

  span:last-child {
    color: #222;
  }

  @media (max-width: 768px) {
    margin-bottom: 18px;
    font-size: 9px;
  }
`;

const ProductWrapper = styled.div`
  display: grid;
  grid-template-columns: ${({ $folded }) =>
    $folded ? "1fr" : "minmax(0, 1.15fr) minmax(340px, 0.85fr)"};

  gap: ${({ $folded }) => ($folded ? "20px" : "7%")};
  align-items: start;
  transition: grid-template-columns 0.65s cubic-bezier(0.22, 1, 0.36, 1);

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 28px;
  }
`;

const GalleryColumn = styled.section`
  min-width: 0;
  position: relative;
`;

const GalleryFrame = styled.div`
  width: 100%;
  max-height: ${({ $folded }) => ($folded ? "0px" : "1100px")};
  opacity: ${({ $folded }) => ($folded ? 0 : 1)};
  overflow: hidden;

  transform-origin: center top;
  transform: ${({ $folded }) =>
    $folded
      ? "perspective(1400px) rotateX(-82deg) scaleY(0.82)"
      : "perspective(1400px) rotateX(0deg) scaleY(1)"};

  transition:
    max-height 0.85s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.85s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.45s ease;

  pointer-events: ${({ $folded }) => ($folded ? "none" : "auto")};

  > * {
    width: 100%;
  }

  @media (max-width: 900px) {
    max-height: ${({ $folded }) => ($folded ? "0px" : "900px")};
  }
`;

const GalleryControl = styled.button`
  width: 100%;
  min-height: 48px;
  margin-top: ${({ $folded }) => ($folded ? "0" : "18px")};

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;

  border: 1px solid #e9e7e2;
  background: ${({ $folded }) => ($folded ? "#171717" : "#fff")};
  color: ${({ $folded }) => ($folded ? "#fff" : "#666")};

  font-size: 10px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;

  cursor: pointer;
  transition: all 0.35s ease;

  svg {
    font-size: 16px;
    transition: transform 0.35s ease;
  }

  &:hover {
    background: ${({ $folded }) => ($folded ? "#333" : "#f7f6f3")};
    color: ${({ $folded }) => ($folded ? "#fff" : "#111")};
    border-color: ${({ $folded }) => ($folded ? "#333" : "#ccc")};
  }
`;

const GalleryHint = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  margin-top: 13px;

  color: #aaa;
  font-size: 9px;
  letter-spacing: 1.5px;
  text-transform: uppercase;

  svg {
    font-size: 13px;
  }
`;

const ProductDetails = styled.section`
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 8px 0 0;

  position: ${({ $folded }) => ($folded ? "relative" : "sticky")};
  top: 25px;

  @media (max-width: 900px) {
    position: relative;
    top: auto;
    padding-top: 0;
  }
`;

const ProductTopLine = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 23px;
`;

const ProductCategory = styled.span`
  color: #999;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 2.5px;
  text-transform: uppercase;
`;

const Badge = styled.span`
  padding: 7px 12px;
  background: ${({ $type }) =>
    $type === "promo" ? "#f4eee5" : "#edf2ed"};

  color: ${({ $type }) =>
    $type === "promo" ? "#977347" : "#54705b"};

  font-size: 9px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const ProductTitle = styled.h1`
  margin: 0;
  color: #171717;

  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(30px, 3.2vw, 49px);
  font-weight: 400;
  line-height: 1.15;
  letter-spacing: -1.5px;

  @media (max-width: 768px) {
    font-size: 34px;
    letter-spacing: -1px;
  }
`;

const ProductPrice = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: 17px;
  padding-bottom: 25px;
  border-bottom: 1px solid #eeece8;

  strong {
    font-size: 19px;
    font-weight: 500;
    letter-spacing: 0.3px;
  }

  span {
    font-size: 10px;
    color: #999;
    letter-spacing: 1.5px;
    text-transform: uppercase;
  }
`;

const DescriptionWrapper = styled.div`
  padding: 25px 0;
  border-bottom: 1px solid #eeece8;

  line-height: 1.8;
`;

const SectionSeparator = styled.div`
  height: 1px;
  background: #eeece8;
  margin: 30px 0;
`;

const SectionEyebrow = styled.div`
  margin-bottom: 15px;
  color: #999;
  font-size: 10px;
  letter-spacing: 2.5px;
  text-transform: uppercase;
`;

const AdditionalSections = styled.div`
  margin-top: 85px;
  padding-top: 45px;
  border-top: 1px solid #eeece8;

  @media (max-width: 768px) {
    margin-top: 55px;
    padding-top: 30px;
  }
`;

const AdditionalSection = styled.section`
  margin-bottom: 70px;

  @media (max-width: 768px) {
    margin-bottom: 45px;
  }
`;

const SectionTitle = styled.h2`
  margin: 0 0 28px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(25px, 3vw, 36px);
  font-weight: 400;
  letter-spacing: -0.7px;
  color: #171717;
`;

const ErrorMessage = styled.div`
  min-height: 55vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  text-align: center;
  color: #777;

  h2 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 30px;
    font-weight: 400;
    color: #222;
  }

  p {
    font-size: 13px;
  }
`;

const BackToProducts = styled.button`
  margin-top: 10px;
  padding: 14px 25px;
  border: 1px solid #222;
  background: #222;
  color: white;
  font-size: 10px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  cursor: pointer;

  &:hover {
    background: #444;
  }
`;

// ======================================================
// COMPONENT
// ======================================================

export default function Produit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [produit, setProduit] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Gestion de la galerie
  const [imagesFolded, setImagesFolded] = useState(false);

  // Chargement du produit
  useEffect(() => {
    let isMounted = true;

    async function fetchProduit() {
      setLoading(true);
      setProduit(null);

      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/produits/${id}`
        );

        if (!res.ok) {
          throw new Error("Impossible de récupérer ce produit.");
        }

        const data = await res.json();

        if (!isMounted) return;

        setProduit(data);
        setSelectedSize(data.tailles?.[0] || null);
        setSelectedColor(data.couleurs?.[0] || null);
        setQuantity(1);
      } catch (err) {
        console.error("Erreur produit :", err);

        if (isMounted) {
          setProduit(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchProduit();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Réinitialiser la galerie lorsqu'on change de produit
  useEffect(() => {
    setImagesFolded(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);

  // Fermeture automatique des photos au scroll
  useEffect(() => {
    let previousFolded = false;

    const handleScroll = () => {
      const scrollPosition = window.scrollY;

      if (scrollPosition > 220 && !previousFolded) {
        previousFolded = true;
        setImagesFolded(true);
      }

      if (scrollPosition < 90 && previousFolded) {
        previousFolded = false;
        setImagesFolded(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (loading) {
    return (
      <LoaderWrapper>
        <Loader />
      </LoaderWrapper>
    );
  }

  if (!produit) {
    return (
      <PageWrapper>
        <TopBar>
          <BackButton onClick={() => navigate(-1)}>
            <FiArrowLeft />
            Retour
          </BackButton>
          <TopLabel>Boutique</TopLabel>
        </TopBar>

        <ErrorMessage>
          <h2>Produit introuvable</h2>
          <p>Ce produit n'est malheureusement pas disponible.</p>
          <BackToProducts onClick={() => navigate(-1)}>
            Retour à la boutique
          </BackToProducts>
        </ErrorMessage>
      </PageWrapper>
    );
  }

  // Images du produit
  const orderedImages = Array.isArray(produit.images)
    ? [
        produit.images.find((img) => img.isMain) || produit.images[0],
        ...produit.images.filter(
          (img) =>
            img !==
            (produit.images.find((image) => image.isMain) ||
              produit.images[0])
        ),
      ].filter(Boolean)
    : [];

  const productUrl = `${window.location.origin}/produit/${produit._id}`;

  const badgeType =
    produit.badge === "promo" ? "promo" : "new";

  const badgeLabel =
    produit.badge ||
    (produit.isNew ? "Nouveau" : "");

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <PageWrapper>
      <TopBar>
        <BackButton onClick={() => navigate(-1)}>
          <FiArrowLeft />
          Retour
        </BackButton>

        <TopLabel>Collection / Boutique</TopLabel>
      </TopBar>

      <MainContainer>
        <Breadcrumb>
          <span>Accueil</span>
          <span>/</span>
          <span>Collection</span>
          <span>/</span>
          <span>{produit.title}</span>
        </Breadcrumb>

        <ProductWrapper $folded={imagesFolded}>
          {/* =========================================
              GALERIE PHOTOS
          ========================================= */}

          <GalleryColumn>
            <GalleryFrame $folded={imagesFolded}>
              <ProductImages
                images={orderedImages}
                model3D={produit.model3D}
              />
            </GalleryFrame>

            <GalleryControl
              type="button"
              $folded={imagesFolded}
              onClick={() => setImagesFolded((prev) => !prev)}
              aria-expanded={!imagesFolded}
              aria-label={
                imagesFolded
                  ? "Afficher les photos"
                  : "Masquer les photos"
              }
            >
              {imagesFolded ? (
                <>
                  <FiImage />
                  Afficher les photos
                  <FiChevronDown />
                </>
              ) : (
                <>
                  <FiChevronUp />
                  Refermer les photos
                  <FiImage />
                </>
              )}
            </GalleryControl>

            {!imagesFolded && (
              <GalleryHint>
                <FiChevronDown />
                Faites défiler pour découvrir les détails
              </GalleryHint>
            )}
          </GalleryColumn>

          {/* =========================================
              INFORMATIONS PRODUIT
          ========================================= */}

          <ProductDetails $folded={imagesFolded}>
            <ProductTopLine>
              <ProductCategory>
                Sélection exclusive
              </ProductCategory>

              {(produit.badge || produit.isNew) && (
                <Badge $type={badgeType}>
                  {badgeLabel}
                </Badge>
              )}
            </ProductTopLine>

            <ProductTitle>{produit.title}</ProductTitle>

            <ProductPrice>
              <strong>
                {Number(produit.price || 0).toLocaleString("fr-FR")} FCFA
              </strong>
              <span>Prix de vente</span>
            </ProductPrice>

            <DescriptionWrapper>
              <SectionEyebrow>
                À propos de cette pièce
              </SectionEyebrow>

              <ProductDescription
                description={produit.description}
                quantity={quantity}
                productName={produit.title}
                price={produit.price}
                selectedColor={selectedColor}
                selectedSize={selectedSize}
                productUrl={productUrl}
              />
            </DescriptionWrapper>

            <SectionSeparator />

            <SectionEyebrow>
              Personnalisez votre sélection
            </SectionEyebrow>

            <AddToCartBar
              produit={produit}
              selectedColor={selectedColor}
              setSelectedColor={setSelectedColor}
              selectedSize={selectedSize}
              setSelectedSize={setSelectedSize}
              quantity={quantity}
              setQuantity={setQuantity}
            />

            <SectionSeparator />

            <ProductDetailsInfo details={produit.details} />
          </ProductDetails>
        </ProductWrapper>

        {/* =========================================
            AVIS CLIENTS ET RECOMMANDATIONS
        ========================================= */}

        <AdditionalSections>
          <AdditionalSection>
            <SectionEyebrow>
              Votre expérience
            </SectionEyebrow>

            <SectionTitle>
              Les avis de nos clients
            </SectionTitle>

            <Comments
              commentaires={produit.commentaires}
              produitId={produit._id}
              userId={localStorage.getItem("userId")}
            />
          </AdditionalSection>

          <AdditionalSection>
            <SectionEyebrow>
              À découvrir également
            </SectionEyebrow>

            <SectionTitle>
              Vous pourriez aussi aimer
            </SectionTitle>

            <Recommendations currentId={produit._id} />
          </AdditionalSection>
        </AdditionalSections>
      </MainContainer>
    </PageWrapper>
  );
}
