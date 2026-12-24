import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import styled, { keyframes } from "styled-components";
import {
  FiEye,
  FiX,
  FiTruck,
  FiPackage,
  FiShield,
  FiArrowUpRight,
  FiClock,
  FiCheck,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

/* ============================
   ANIMATIONS
============================ */

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const modalIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

/* ============================
   PAGE
============================ */

const Wrapper = styled.section`
  width: 100%;
  margin-top: 0;
  color: #191919;
  font-family: inherit;
`;

/* ============================
   HEADER
============================ */

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 14px;
  border-bottom: 1px solid #e8e8e8;

  span {
    color: #777;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 1.5px;
    text-transform: uppercase;
  }

  h3 {
    margin: 6px 0 0;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: -0.4px;
    color: #111;
  }
`;

const SectionNumber = styled.span`
  font-size: 25px !important;
  font-weight: 300 !important;
  color: #ccc !important;
  letter-spacing: -2px !important;
`;

/* ============================
   BUTTONS
============================ */

const DescriptionButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 49px;
  margin-top: 0;
  padding: 0 3px;
  border: 0;
  border-bottom: 1px solid #e8e8e8;
  background: #fff;
  color: #111;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.3px;
  text-align: left;
  cursor: pointer;
  transition: opacity 0.2s;

  svg {
    font-size: 16px;
  }

  &:hover {
    opacity: 0.6;
  }
`;

const SizeGuideButton = styled(DescriptionButton)`
  margin-top: 0;
`;

/* ============================
   SIZE GUIDE TABLE
   DONNÉES ORIGINALES CONSERVÉES
============================ */

const SizeGuideTable = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;

  table {
    width: 100%;
    min-width: 380px;
    border-collapse: collapse;
    text-align: left;
  }

  th,
  td {
    padding: 15px 12px;
    border-bottom: 1px solid #e8e8e8;
    font-size: 11px;
    white-space: nowrap;
  }

  th {
    background: #111;
    color: #fff;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.8px;
    text-transform: uppercase;
  }

  td {
    color: #555;
  }

  td:first-child {
    color: #111;
    font-weight: 600;
  }
`;

const SizeGuideNote = styled.p`
  margin-top: 17px;
  color: #777;
  font-size: 10px;
  line-height: 1.8;
`;

/* ============================
   MODAL OVERLAY
============================ */

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 999999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  overscroll-behavior: none;
  background: rgba(0, 0, 0, 0.58);
  animation: ${fadeIn} 0.2s ease;
  overscroll-behavior: contain;

  @media (max-width: 600px) {
    padding: 0;
  }
`;

/* ============================
   MODAL
============================ */

const Modal = styled.div`
  width: 100%;
  max-width: 900px;
  height: min(92dvh, 900px);
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  overflow: hidden;
  box-shadow: 0 15px 60px rgba(0, 0, 0, 0.2);
  animation: ${modalIn} 0.25s ease;
  overscroll-behavior: contain;

  @media (max-width: 600px) {
    width: 100%;
    max-width: 100%;
    height: 100dvh;
    max-height: 100dvh;
  }
`;

/* ============================
   MODAL HEADER
============================ */

const ModalHeader = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 17px 23px;
  border-bottom: 1px solid #e8e8e8;
  background: #fff;

  @media (max-width: 480px) {
    padding: 15px;
  }
`;

const ModalEyebrow = styled.span`
  display: block;
  margin-bottom: 5px;
  color: #777;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 17px;
  font-weight: 500;
  letter-spacing: -0.3px;
  color: #111;
`;

const CloseButton = styled.button`
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid #e5e5e5;
  background: #fff;
  color: #111;
  cursor: pointer;
  transition: 0.2s;

  svg {
    font-size: 17px;
  }

  &:hover {
    background: #111;
    color: #fff;
    border-color: #111;
  }
`;

/* ============================
   SCROLLABLE CONTENT
============================ */

const ModalContent = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 23px;
  scrollbar-width: thin;
  scrollbar-color: #aaa transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #aaa;
    border-radius: 10px;
  }

  @media (max-width: 480px) {
    padding: 19px 15px 25px;
  }
`;

/* ============================
   CONTENT SECTIONS
============================ */

const ContentSection = styled.section`
  & + & {
    margin-top: 27px;
    padding-top: 23px;
    border-top: 1px solid #e8e8e8;
  }
`;

const ContentHeading = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;

  span {
    color: #888;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 1px;
  }

  h3 {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: #111;
  }
`;

const DescriptionText = styled.p`
  margin: 0;
  color: #555;
  font-size: 12px;
  line-height: 1.9;
  font-weight: 400;
  white-space: pre-line;
  overflow-wrap: anywhere;
`;

/* ============================
   DELIVERY
============================ */

const DeliveryCard = styled.div`
  padding: 17px 0;
  background: #fff;
  border-top: 1px solid #e8e8e8;
  border-bottom: 1px solid #e8e8e8;
`;

const DeliveryTop = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 13px;
`;

const DeliveryIcon = styled.div`
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid #e8e8e8;
  background: #fff;
  color: #111;

  svg {
    font-size: 17px;
  }
`;

const DeliveryTitle = styled.div`
  h4 {
    margin: 2px 0 6px;
    font-size: 12px;
    font-weight: 600;
    color: #111;
  }

  p {
    margin: 0;
    color: #777;
    font-size: 11px;
    line-height: 1.8;
  }

  strong {
    color: #111;
    font-weight: 600;
  }
`;

const FreeDelivery = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 11px;
  padding: 7px 9px;
  border: 1px solid #e5e5e5;
  background: #fff;
  color: #111;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;

  svg {
    font-size: 12px;
  }
`;

const DeliveryFeatures = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #e8e8e8;

  @media (max-width: 420px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
`;

const Feature = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  svg {
    color: #111;
    font-size: 14px;
    flex-shrink: 0;
  }

  span {
    color: #666;
    font-size: 9px;
    line-height: 1.5;
  }
`;

/* ============================
   WHATSAPP
============================ */

const WhatsAppSection = styled.section`
  margin-top: 27px;
  padding-top: 22px;
  border-top: 1px solid #e8e8e8;
`;

const WhatsAppInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 15px;

  .icon {
    width: 37px;
    height: 37px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border: 1px solid #e5e5e5;
    background: #fff;
    color: #111;
    font-size: 18px;
  }

  h4 {
    margin: 0 0 4px;
    color: #111;
    font-size: 11px;
    font-weight: 600;
  }

  p {
    margin: 0;
    color: #777;
    font-size: 10px;
  }
`;

const WhatsAppButton = styled.a`
  width: 100%;
  min-height: 47px;
  padding: 0 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  background: ${({ $disabled }) => ($disabled ? "#888" : "#111")};
  color: #fff;
  text-decoration: none;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  transition: 0.2s;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  pointer-events: ${({ $disabled }) => ($disabled ? "none" : "auto")};

  svg {
    font-size: 16px;
  }

  &:hover {
    background: ${({ $disabled }) => ($disabled ? "#888" : "#333")};
  }
`;

const ModalFooter = styled.div`
  padding-top: 17px;
  margin-top: 20px;
  border-top: 1px solid #e8e8e8;
  color: #999;
  font-size: 8px;
  letter-spacing: 1.3px;
  text-align: center;
  text-transform: uppercase;
`;

/* ============================
   COMPONENT
============================ */

export default function ProductDescription({
  description,
  quantity = 1,
  productName,
  price,
  selectedColor,
  selectedSize,
  productUrl,
  sizeGuide = [],
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  const canOrder = Boolean(selectedColor && selectedSize);
  const deliveryFree = quantity >= 2;

  const closeModal = () => {
    setIsOpen(false);
    setIsSizeGuideOpen(false);
  };

  /* BLOQUER LE SCROLL DE LA PAGE */

  
useEffect(() => {
  if (!isOpen && !isSizeGuideOpen) return;

  // Mémoriser la position actuelle de la page
  const scrollY = window.scrollY;

  const body = document.body;
  const html = document.documentElement;

  // Sauvegarder les styles existants
  const previousBodyStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
    htmlOverflow: html.style.overflow,
  };

  // Compenser la largeur de la scrollbar
  const scrollbarWidth =
    window.innerWidth - html.clientWidth;

  // Bloquer complètement le scroll de la page
  html.style.overflow = "hidden";
  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";

  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${scrollbarWidth}px`;
  }

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () => {
    // Restaurer les styles précédents
    body.style.position = previousBodyStyles.position;
    body.style.top = previousBodyStyles.top;
    body.style.left = previousBodyStyles.left;
    body.style.right = previousBodyStyles.right;
    body.style.width = previousBodyStyles.width;
    body.style.overflow = previousBodyStyles.overflow;
    body.style.paddingRight = previousBodyStyles.paddingRight;
    html.style.overflow = previousBodyStyles.htmlOverflow;

    // Restaurer exactement la position de départ
    window.scrollTo(0, scrollY);

    window.removeEventListener("keydown", handleKeyDown);
  };
}, [isOpen, isSizeGuideOpen]);


  const formattedPrice = Number(price || 0).toLocaleString("fr-FR");

  const message = `
Bonjour NUMA 👋

Je souhaite commander le produit suivant :

Produit : ${productName || ""}
Prix : ${formattedPrice} FCFA
Couleur : ${selectedColor || "Non spécifiée"}
Taille : ${selectedSize || "Non spécifiée"}
Quantité : ${quantity}

Lien du produit : ${productUrl || "Non disponible"}

Merci !
`;

  const whatsappLink = `https://wa.me/2250700247693?text=${encodeURIComponent(message)}`;

  return (
    <Wrapper>
      <DescriptionButton
        type="button"
        onClick={() => {
          setIsSizeGuideOpen(false);
          setIsOpen(true);
        }}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <span>Voir la description</span>
        <FiArrowUpRight />
      </DescriptionButton>

      {sizeGuide.length > 0 && (
        <SizeGuideButton
          type="button"
          onClick={() => {
            setIsOpen(false);
            setIsSizeGuideOpen(true);
          }}
          aria-haspopup="dialog"
          aria-expanded={isSizeGuideOpen}
        >
          <span>Consulter le guide des tailles</span>
          <FiArrowUpRight />
        </SizeGuideButton>
      )}

      {/* MODAL DESCRIPTION */}

      {isOpen &&
        createPortal(
          <ModalOverlay
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <Modal
              role="dialog"
              aria-modal="true"
              aria-labelledby="description-modal-title"
            >
              <ModalHeader>
                <div>
                  <ModalEyebrow>NUMA · Informations</ModalEyebrow>
                  <ModalTitle id="description-modal-title">
                    Détails du produit
                  </ModalTitle>
                </div>

                <CloseButton
                  type="button"
                  onClick={closeModal}
                  aria-label="Fermer"
                >
                  <FiX />
                </CloseButton>
              </ModalHeader>

              <ModalContent>
                <ContentSection>
                  <ContentHeading>
                    <span>01</span>
                    <h3>Description</h3>
                  </ContentHeading>

                  <DescriptionText>
                    {description ||
                      "Aucune description disponible pour cet article."}
                  </DescriptionText>
                </ContentSection>

                <ContentSection>
                  <ContentHeading>
                    <span>02</span>
                    <h3>Livraison & services</h3>
                  </ContentHeading>

                  <DeliveryCard>
                    <DeliveryTop>
                      <DeliveryIcon>
                        <FiTruck />
                      </DeliveryIcon>

                      <DeliveryTitle>
                        <h4>Une livraison pensée pour vous</h4>

                        {deliveryFree ? (
                          <p>
                            Votre commande bénéficie de la
                            <strong> livraison gratuite</strong>.
                          </p>
                        ) : (
                          <p>
                            Ajoutez un deuxième article pour profiter de la
                            <strong> livraison gratuite</strong>.
                          </p>
                        )}

                        <FreeDelivery>
                          <FiCheck />
                          {deliveryFree
                            ? "Livraison gratuite débloquée"
                            : "Offre dès 2 articles"}
                        </FreeDelivery>
                      </DeliveryTitle>
                    </DeliveryTop>

                    <DeliveryFeatures>
                      <Feature>
                        <FiPackage />
                        <span>Préparation de commande</span>
                      </Feature>

                      <Feature>
                        <FiShield />
                        <span>Commande accompagnée</span>
                      </Feature>

                      <Feature>
                        <FiClock />
                        <span>Service client disponible</span>
                      </Feature>
                    </DeliveryFeatures>
                  </DeliveryCard>
                </ContentSection>

                <WhatsAppSection>
                  <WhatsAppInfo>
                    <div className="icon">
                      <FaWhatsapp />
                    </div>

                    <div>
                      <h4>Besoin d'un accompagnement ?</h4>
                      <p>Notre équipe est disponible sur WhatsApp.</p>
                    </div>
                  </WhatsAppInfo>

                  <WhatsAppButton
                    href={canOrder ? whatsappLink : undefined}
                    $disabled={!canOrder}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={!canOrder}
                    onClick={(e) => {
                      if (!canOrder) e.preventDefault();
                    }}
                  >
                    <FaWhatsapp />
                    {canOrder
                      ? "Commander sur WhatsApp"
                      : "Choisissez une taille et une couleur"}
                    <FiArrowUpRight />
                  </WhatsAppButton>
                </WhatsAppSection>

                <ModalFooter>L'élégance dans chaque détail</ModalFooter>
              </ModalContent>
            </Modal>
          </ModalOverlay>,
          document.body,
        )}

      {/* MODAL GUIDE DES TAILLES */}

      {isSizeGuideOpen &&
        createPortal(
          <ModalOverlay
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <Modal
              role="dialog"
              aria-modal="true"
              aria-labelledby="size-guide-title"
            >
              <ModalHeader>
                <div>
                  <ModalEyebrow>NUMA · Bien choisir</ModalEyebrow>
                  <ModalTitle id="size-guide-title">
                    Guide des tailles
                  </ModalTitle>
                </div>

                <CloseButton
                  type="button"
                  onClick={closeModal}
                  aria-label="Fermer"
                >
                  <FiX />
                </CloseButton>
              </ModalHeader>

              <ModalContent>
                <ContentSection>
                  <ContentHeading>
                    <span>01</span>
                    <h3>Tableau des mesures</h3>
                  </ContentHeading>

                  <SizeGuideTable>
                    <table>
                      <thead>
                        <tr>
                          <th>Taille</th>
                          <th>Poitrine</th>
                          <th>Taille</th>
                          <th>Hanches</th>
                          <th>Longueur</th>
                        </tr>
                      </thead>

                      <tbody>
                        {sizeGuide.map((item) => (
                          <tr key={item.size}>
                            <td>{item.size}</td>
                            <td>{item.measurements?.poitrine ?? "—"}</td>
                            <td>{item.measurements?.taille ?? "—"}</td>
                            <td>{item.measurements?.hanches ?? "—"}</td>
                            <td>{item.measurements?.longueur ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </SizeGuideTable>

                  <SizeGuideNote>
                    Les mesures sont exprimées en centimètres. Elles sont
                    indicatives et peuvent légèrement varier selon le modèle.
                  </SizeGuideNote>
                </ContentSection>
              </ModalContent>
            </Modal>
          </ModalOverlay>,
          document.body,
        )}
    </Wrapper>
  );
}
