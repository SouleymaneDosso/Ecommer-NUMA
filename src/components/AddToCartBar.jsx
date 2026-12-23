
import styled, { keyframes } from "styled-components";
import { useContext, useEffect, useRef, useState } from "react";
import { PanierContext } from "../Utils/Context";
import {
  FiCheck,
  FiShoppingBag,
  FiArrowRight,
  FiMinus,
  FiPlus,
  FiShield,
  FiTruck,
} from "react-icons/fi";

/* =========================================
   COULEURS
========================================= */

const colorMap = {
  blanc: "#ffffff",
  noir: "#171717",
  rouge: "#c62828",
  vert: "#25845b",
  bleu: "#2855a5",
  jaune: "#e6c547",
  orange: "#e98a32",
  rose: "#e9a6ba",
  violet: "#8052a1",
  gris: "#929292",
  marron: "#81543d",
  turquoise: "#40b7b0",
  beige: "#d9c8a8",
  kaki: "#a49b62",
  indigo: "#4b0082",
  fuchsia: "#ff00ff",
  cyan: "#00ffff",
  lime: "#00ff00",
  magenta: "#ff00ff",
  olive: "#808000",
  teal: "#008080",
  silver: "#c0c0c0",
  gold: "#c6a45b",
};

const getColorValue = (color = "") => {
  const normalized = color.toLowerCase().trim();
  return colorMap[normalized] || normalized;
};

const formatColor = (color) =>
  color
    ? color.charAt(0).toUpperCase() + color.slice(1)
    : "";

/* =========================================
   ANIMATIONS
========================================= */

const appear = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const successAnimation = keyframes`
  0% { transform: scale(1); }
  35% { transform: scale(0.97); }
  70% { transform: scale(1.015); }
  100% { transform: scale(1); }
`;

const arrowAnimation = keyframes`
  0% { transform: translateX(0); }
  50% { transform: translateX(4px); }
  100% { transform: translateX(0); }
`;

/* =========================================
   CONTENU
========================================= */

const Wrapper = styled.div`
 width: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
`;

const Section = styled.section`
  margin-bottom: 28px;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
`;

const SectionTitle = styled.h4`
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.3px;
  text-transform: uppercase;
`;

const SelectedValue = styled.span`
  color: #888;
  font-size: 11px;
`;

const ColorList = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 11px;
`;

const ColorOption = styled.button`
  width: 36px;
  height: 36px;
  padding: 3px;
  border-radius: 50%;
  border: 1px solid ${({ $active }) =>
    $active ? "#171717" : "#e5e5e5"};
  background: #fff;
  display: grid;
  place-items: center;
  cursor: ${({ disabled }) =>
    disabled ? "not-allowed" : "pointer"};
  opacity: ${({ disabled }) => disabled ? 0.35 : 1};
  transition: border-color 0.25s ease, transform 0.25s ease;

  &:hover:not(:disabled) {
    transform: scale(1.08);
    border-color: #171717;
  }

  span {
    width: 27px;
    height: 27px;
    border-radius: 50%;
    background: ${({ $color }) => $color};
    border: 1px solid rgba(0, 0, 0, 0.1);
  }
`;

const SizeList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const SizeOption = styled.button`
  min-width: 48px;
  height: 40px;
  padding: 0 12px;
  border: 1px solid ${({ $active }) =>
    $active ? "#171717" : "#e5e5e5"};
  background: ${({ $active }) =>
    $active ? "#171717" : "#fff"};
  color: ${({ $active }) =>
    $active ? "#fff" : "#333"};
  font-size: 11px;
  font-weight: 600;
  cursor: ${({ disabled }) =>
    disabled ? "not-allowed" : "pointer"};
  opacity: ${({ disabled }) => disabled ? 0.35 : 1};
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    border-color: #171717;
    background: #171717;
    color: #fff;
  }
`;

const QuantityArea = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;

const QuantityBox = styled.div`
  height: 43px;
  display: flex;
  align-items: center;
  border: 1px solid #e5e5e5;
`;

const QuantityButton = styled.button`
  width: 36px;
  height: 100%;
  border: none;
  background: transparent;
  display: grid;
  place-items: center;
  color: #555;
  cursor: ${({ disabled }) =>
    disabled ? "not-allowed" : "pointer"};
  opacity: ${({ disabled }) => disabled ? 0.3 : 1};

  &:hover:not(:disabled) {
    color: #000;
  }
`;

const QuantityValue = styled.span`
  min-width: 28px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
`;

const StockMessage = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 12px;
  color: #777;
  font-size: 10px;

  span {
    width: 5px;
    height: 5px;
    flex-shrink: 0;
    border-radius: 50%;
    background: ${({ $available }) =>
      $available ? "#171717" : "#aaa"};
  }
`;

/* =========================================
   RÉASSURANCE
========================================= */

const Reassurance = styled.div`
  display: flex;
  gap: 20px;
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid #ededed;

  div {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #777;
    font-size: 10px;
  }

  svg {
    font-size: 13px;
  }

  @media (max-width: 400px) {
    flex-direction: column;
    gap: 10px;
  }
`;

/* =========================================
   ZONE DU BOUTON
========================================= */

const PurchaseArea = styled.div`
  position: relative;
  width: 100%;
  min-height: 55px;
  margin-top: 25px;
  scroll-margin-bottom: 100px;
`;

const FloatingDock = styled.div`
  position: fixed;
  z-index: 900;
  left: 50%;
  bottom: calc(17px + env(safe-area-inset-bottom));
  width: min(440px, calc(100% - 32px));
  transform: translateX(-50%);
  padding: 0;
  animation: ${appear} 0.35s ease both;
  pointer-events: none;

  > div {
    pointer-events: auto;
  }

  @media (max-width: 600px) {
    bottom: calc(12px + env(safe-area-inset-bottom));
    width: calc(100% - 24px);
  }
`;

const DockInner = styled.div`
  width: 100%;
  padding: 0;
  background: transparent;
`;

const PurchaseButton = styled.button`
  position: relative;
  width: 100%;
  min-height: 48px;
  padding: 0 17px;
  overflow: hidden;

  border: 1px solid #171717;
  border-radius: 2px;
  background: #171717;
  color: #fff;

  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;

  cursor: ${({ disabled }) =>
    disabled ? "not-allowed" : "pointer"};
  opacity: ${({ disabled }) => disabled ? 0.45 : 1};

  transition:
    transform 0.25s cubic-bezier(.2,.8,.2,1),
    background 0.25s ease,
    color 0.25s ease,
    opacity 0.25s ease;

  .button-label {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.15px;
    text-transform: uppercase;
  }

  .button-icon {
    font-size: 15px;
    flex-shrink: 0;
    transition: transform 0.25s ease;
  }

  &:hover:not(:disabled) {
    background: #fff;
    color: #171717;
    transform: translateY(-2px);

    .arrow-icon {
      animation: ${arrowAnimation} 0.55s ease;
    }
  }

  &:active:not(:disabled) {
    transform: scale(0.985);
  }

  &:focus-visible {
    outline: 2px solid #171717;
    outline-offset: 4px;
  }

  ${({ $success }) => $success && `
    animation: ${successAnimation} 0.45s ease;
    background: #fff;
    color: #171717;
  `}

  @media (max-width: 600px) {
    min-height: 46px;
  }
`;

const Feedback = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding-top: 8px;
  color: #171717;
  font-size: 10px;
  font-weight: 600;
  animation: ${appear} 0.25s ease;

  svg {
    font-size: 12px;
  }
`;

const CartLink = styled.button`
  display: block;
  margin: 8px auto 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #777;
  font-size: 10px;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;

  &:hover {
    color: #171717;
  }
`;

/* =========================================
   COMPOSANT
========================================= */

export default function AddToCartBar({
  produit,
  selectedColor,
  setSelectedColor,
  selectedSize,
  setSelectedSize,
  quantity,
  setQuantity,
  onAdded,
}) {
  const { ajouterPanier } = useContext(PanierContext);

  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [isDockVisible, setIsDockVisible] = useState(true);

  const purchaseAreaRef = useRef(null);
  const stockParVariation = produit?.stockParVariation || {};

  const stockDisponible =
    selectedColor && selectedSize
      ? stockParVariation?.[selectedColor]?.[selectedSize] ?? 0
      : 0;

  const canOrder =
    Boolean(selectedColor && selectedSize) &&
    stockDisponible > 0 &&
    quantity > 0 &&
    quantity <= stockDisponible;

  /* =====================================
     STOCK ET QUANTITÉ
  ===================================== */

  useEffect(() => {
    if (stockDisponible === 0) {
      if (quantity !== 1) setQuantity(1);
    } else if (quantity > stockDisponible) {
      setQuantity(stockDisponible);
    }
  }, [stockDisponible, quantity, setQuantity]);

  useEffect(() => {
    if (!added) return;

    const timer = window.setTimeout(() => {
      setAdded(false);
    }, 2400);

    return () => window.clearTimeout(timer);
  }, [added]);

  useEffect(() => {
    setAdded(false);
  }, [selectedColor, selectedSize]);

  /* =====================================
     COMPORTEMENT STICKY / FLOTTANT

     Le bouton est flottant tant que son
     emplacement naturel n'est pas atteint.
     À son niveau, il se rattache au bloc.
     Une fois dépassé, il redevient flottant.
  ===================================== */

  useEffect(() => {
    const element = purchaseAreaRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsDockVisible(!entry.isIntersecting);
      },
      {
        root: null,
        threshold: 0.95,
        rootMargin: "0px 0px 0px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  /* =====================================
     AJOUT AU PANIER
  ===================================== */

  const handleAddToCart = async () => {
    if (!canOrder || isAdding) return;

    setIsAdding(true);

    try {
      await ajouterPanier({
        id: `${produit._id}_${selectedColor}_${selectedSize}`,
        productId: produit._id,
        nom: produit.title,
        prix: produit.price,
        image: produit.images?.find((i) => i.isMain)?.url,
        quantite: quantity,
        couleur: selectedColor,
        taille: selectedSize,
        stockDisponible,
      });

      setAdded(true);

      window.dispatchEvent(
        new CustomEvent("numa:cart-added", {
          detail: {
            productName: produit.title,
            color: selectedColor,
            accentColor: getColorValue(selectedColor),
          },
        })
      );

      onAdded?.();
    } catch (error) {
      console.error("Erreur lors de l'ajout au panier :", error);
    } finally {
      setIsAdding(false);
    }
  };

  /* =====================================
     BOUTON PARTAGÉ
  ===================================== */

  const renderPurchaseButton = () => (
    <DockInner>
      <PurchaseButton
        type="button"
        disabled={!canOrder || isAdding}
        $success={added}
        onClick={handleAddToCart}
        aria-live="polite"
      >
        <span className="button-label">
          {added ? (
            <>
              <FiCheck className="button-icon" />
              Ajouté au panier
            </>
          ) : isAdding ? (
            <>
              <FiShoppingBag className="button-icon" />
              Ajout en cours
            </>
          ) : (
            <>
              <FiShoppingBag className="button-icon" />
              Ajouter au panier
            </>
          )}
        </span>

        {added ? (
          <FiCheck className="button-icon" />
        ) : (
          <FiArrowRight className="button-icon arrow-icon" />
        )}
      </PurchaseButton>

      {added && (
        <Feedback role="status">
          <FiCheck />
          Article ajouté à votre panier
        </Feedback>
      )}

      {added && (
        <CartLink
          type="button"
          onClick={() => window.location.assign("/panier")}
        >
          Voir mon panier
        </CartLink>
      )}
    </DockInner>
  );

  return (
    <Wrapper>
      {/* COULEURS */}

      <Section>
        <SectionHeader>
          <SectionTitle>Couleur</SectionTitle>
          <SelectedValue>
            {selectedColor
              ? formatColor(selectedColor)
              : "Sélectionner"}
          </SelectedValue>
        </SectionHeader>

        <ColorList>
          {produit.couleurs?.map((color) => {
            const available = Object.values(
              stockParVariation[color] || {}
            ).some((stock) => stock > 0);

            return (
              <ColorOption
                key={color}
                type="button"
                $color={getColorValue(color)}
                $active={selectedColor === color}
                disabled={!available}
                title={formatColor(color)}
                aria-label={`Couleur ${color}`}
                aria-pressed={selectedColor === color}
                onClick={() => {
                  if (available) {
                    setSelectedColor(color);
                    setSelectedSize(null);
                  }
                }}
              >
                <span />
              </ColorOption>
            );
          })}
        </ColorList>
      </Section>

      {/* TAILLES */}

      <Section>
        <SectionHeader>
          <SectionTitle>Taille</SectionTitle>
          <SelectedValue>
            {selectedSize || "Sélectionner"}
          </SelectedValue>
        </SectionHeader>

        <SizeList>
          {produit.tailles?.map((size) => {
            const stock =
              stockParVariation?.[selectedColor]?.[size] ?? 0;

            const available =
              Boolean(selectedColor) && stock > 0;

            return (
              <SizeOption
                key={size}
                type="button"
                $active={selectedSize === size}
                disabled={!available}
                aria-pressed={selectedSize === size}
                onClick={() => {
                  if (available) setSelectedSize(size);
                }}
              >
                {size}
              </SizeOption>
            );
          })}
        </SizeList>
      </Section>

      {/* QUANTITÉ */}

      <Section>
        <SectionHeader>
          <SectionTitle>Quantité</SectionTitle>
          <SelectedValue>
            {stockDisponible > 0
              ? `${stockDisponible} disponible(s)`
              : "Stock après sélection"}
          </SelectedValue>
        </SectionHeader>

        <QuantityArea>
          <QuantityBox>
            <QuantityButton
              type="button"
              disabled={!canOrder || quantity <= 1}
              onClick={() =>
                setQuantity(Math.max(1, quantity - 1))
              }
              aria-label="Diminuer la quantité"
            >
              <FiMinus />
            </QuantityButton>

            <QuantityValue>{quantity}</QuantityValue>

            <QuantityButton
              type="button"
              disabled={!canOrder || quantity >= stockDisponible}
              onClick={() =>
                setQuantity(
                  Math.min(stockDisponible, quantity + 1)
                )
              }
              aria-label="Augmenter la quantité"
            >
              <FiPlus />
            </QuantityButton>
          </QuantityBox>
        </QuantityArea>

        <StockMessage $available={stockDisponible > 0}>
          <span />
          {!selectedColor || !selectedSize
            ? "Choisissez une couleur et une taille"
            : stockDisponible > 0
            ? "Disponible — prêt à être expédié"
            : "Combinaison indisponible"}
        </StockMessage>
      </Section>

      {/* RÉASSURANCE */}

      <Reassurance>
        <div>
          <FiShield />
          Paiement sécurisé
        </div>

        <div>
          <FiTruck />
          Livraison
        </div>
      </Reassurance>

      {/* EMPLACEMENT NATUREL DU BOUTON */}

      <PurchaseArea ref={purchaseAreaRef}>
        {!isDockVisible && renderPurchaseButton()}
      </PurchaseArea>

      {/* VERSION FLOTTANTE */}

      {isDockVisible && (
        <FloatingDock>
          {renderPurchaseButton()}
        </FloatingDock>
      )}
    </Wrapper>
  );
}
