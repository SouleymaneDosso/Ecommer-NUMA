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
    transform: translateY(15px);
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
  margin-top: 45px;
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
  padding-bottom: 18px;
  border-bottom: 1px solid #eceae5;

  span {
    color: #a08b6b;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  h3 {
    margin: 7px 0 0;
    font-size: 20px;
    font-weight: 500;
    letter-spacing: -0.5px;
  }
`;

const SectionNumber = styled.span`
  font-size: 30px !important;
  font-weight: 300 !important;
  color: #dedbd5 !important;
  letter-spacing: -2px !important;
`;

/* ============================
   OPEN BUTTON
============================ */

const DescriptionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
  padding: 13px 17px;
  border: 1px solid #e8e5df;
  background: #fff;
  color: #191919;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition: 0.25s;

  svg {
    font-size: 15px;
  }

  &:hover {
    border-color: #a08b6b;
    color: #a08b6b;
  }
`;

const SizeGuideButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 12px;
  padding: 13px 17px;
  border: 1px solid #e8e5df;
  background: #f8f7f4;
  color: #191919;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  transition: 0.25s;

  &:hover {
    border-color: #a08b6b;
    color: #a08b6b;
  }
`;

const SizeGuideTable = styled.div`
  width: 100%;
  overflow-x: auto;

  table {
    width: 100%;
    min-width: 380px;
    border-collapse: collapse;
    text-align: left;
  }

  th,
  td {
    padding: 14px 12px;
    border-bottom: 1px solid #eeeae4;
    font-size: 11px;
    white-space: nowrap;
  }

  th {
    background: #f8f7f4;
    color: #a08b6b;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  td {
    color: #555;
  }

  td:first-child {
    color: #191919;
    font-weight: 600;
  }
`;

const SizeGuideNote = styled.p`
  margin-top: 17px;
  color: #888;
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
  padding: 16px;
  background: rgba(18, 18, 18, 0.55);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  animation: ${fadeIn} 0.2s ease;

  @media (max-width: 600px) {
    padding: 0;
    align-items: flex-end;
  }
`;

/* ============================
   MODAL
============================ */

const Modal = styled.div`
  width: 100%;
  max-width: 540px;
  max-height: 85vh;
  max-height: 85dvh;
  display: flex;
  flex-direction: column;
  background: #fff;
  overflow: hidden;
  box-shadow: 0 20px 80px rgba(0, 0, 0, 0.15);
  animation: ${modalIn} 0.3s ease;

  @media (max-width: 600px) {
    max-width: 100%;
    max-height: 88vh;
    max-height: 88dvh;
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
  padding: 22px 26px;
  border-bottom: 1px solid #eeeae4;

  @media (max-width: 480px) {
    padding: 19px 20px;
  }
`;

const ModalEyebrow = styled.span`
  display: block;
  margin-bottom: 6px;
  color: #a08b6b;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 19px;
  font-weight: 500;
  letter-spacing: -0.5px;
  color: #191919;
`;

const CloseButton = styled.button`
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 1px solid #eeeae4;
  background: #fff;
  color: #555;
  cursor: pointer;
  transition: 0.2s;

  svg {
    font-size: 16px;
  }

  &:hover {
    background: #191919;
    color: #fff;
    border-color: #191919;
  }
`;

/* ============================
   SCROLLABLE CONTENT
============================ */

const ModalContent = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 25px 26px 28px;

  scrollbar-width: thin;
  scrollbar-color: #d8d2c8 transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d8d2c8;
    border-radius: 10px;
  }

  @media (max-width: 480px) {
    padding: 22px 20px 25px;
  }
`;

/* ============================
   CONTENT SECTIONS
============================ */

const ContentSection = styled.section`
  & + & {
    margin-top: 32px;
    padding-top: 27px;
    border-top: 1px solid #eeeae4;
  }
`;

const ContentHeading = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;

  span {
    color: #a08b6b;
    font-size: 8px;
    font-weight: 600;
    letter-spacing: 1.7px;
    text-transform: uppercase;
  }

  h3 {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: #222;
  }
`;

const DescriptionText = styled.p`
  margin: 0;
  color: #737373;
  font-size: 12px;
  line-height: 2;
  font-weight: 400;
  white-space: pre-line;
  overflow-wrap: anywhere;
`;

/* ============================
   DELIVERY
============================ */

const DeliveryCard = styled.div`
  padding: 20px;
  background: #f8f7f4;

  @media (max-width: 480px) {
    padding: 17px;
  }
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
  background: #fff;
  color: #9c8056;

  svg {
    font-size: 17px;
  }
`;

const DeliveryTitle = styled.div`
  h4 {
    margin: 2px 0 6px;
    font-size: 12px;
    font-weight: 600;
  }

  p {
    margin: 0;
    color: #777;
    font-size: 11px;
    line-height: 1.8;
  }

  strong {
    color: #222;
    font-weight: 600;
  }
`;

const FreeDelivery = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 7px 9px;
  background: #e9efe7;
  color: #416d48;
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
  margin-top: 21px;
  padding-top: 17px;
  border-top: 1px solid #e8e5df;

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
    color: #a08b6b;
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
  margin-top: 30px;
  padding-top: 25px;
  border-top: 1px solid #eeeae4;
`;

const WhatsAppInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 17px;

  .icon {
    width: 37px;
    height: 37px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #eaf5ec;
    color: #25864c;
    font-size: 19px;
  }

  h4 {
    margin: 0 0 4px;
    color: #222;
    font-size: 11px;
    font-weight: 600;
  }

  p {
    margin: 0;
    color: #888;
    font-size: 10px;
  }
`;

const WhatsAppButton = styled.a`
  width: 100%;
  min-height: 45px;
  padding: 0 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  background: ${({ $disabled }) => ($disabled ? "#aaa" : "#191919")};
  color: #fff;
  text-decoration: none;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  transition: 0.25s;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  pointer-events: ${({ $disabled }) => ($disabled ? "none" : "auto")};

  svg {
    font-size: 16px;
  }

  &:hover {
    background: ${({ $disabled }) => ($disabled ? "#aaa" : "#a08b6b")};
  }
`;

const ModalFooter = styled.div`
  padding-top: 18px;
  margin-top: 22px;
  border-top: 1px solid #eeeae4;
  color: #aaa;
  font-size: 8px;
  letter-spacing: 1.5px;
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

    const previousOverflow = document.body.style.overflow;
    const previousTouchAction = document.body.style.touchAction;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.touchAction = previousTouchAction;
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
      <SectionHeader>
        <div>
          <span>En savoir plus</span>
          <h3>Description du produit</h3>
        </div>

        <SectionNumber>01</SectionNumber>
      </SectionHeader>

      <DescriptionButton
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <FiEye />
        Voir la description
      </DescriptionButton>

      {sizeGuide.length > 0 && (
        <SizeGuideButton
          type="button"
          onClick={() => setIsSizeGuideOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isSizeGuideOpen}
        >
          <FiEye />
          Consulter le guide des tailles
        </SizeGuideButton>
      )}

      {/* MODAL COMPLET */}

      {isOpen &&
        createPortal(
          <ModalOverlay onMouseDown={closeModal}>
            <Modal
              role="dialog"
              aria-modal="true"
              aria-labelledby="description-modal-title"
              onMouseDown={(e) => e.stopPropagation()}
            >
              {/* HEADER FIXE */}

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

              {/* CONTENU SCROLLABLE */}

              <ModalContent>
                {/* DESCRIPTION */}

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

                {/* LIVRAISON */}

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

                {/* WHATSAPP */}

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

      {isSizeGuideOpen &&
        createPortal(
          <ModalOverlay onMouseDown={() => setIsSizeGuideOpen(false)}>
            <Modal
              role="dialog"
              aria-modal="true"
              aria-labelledby="size-guide-title"
              onMouseDown={(e) => e.stopPropagation()}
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
                  onClick={() => setIsSizeGuideOpen(false)}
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
