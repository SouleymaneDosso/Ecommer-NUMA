
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import {
  FiSend,
  FiFacebook,
  FiInstagram,
  FiChevronDown,
  FiX,
  FiArrowUpRight,
} from "react-icons/fi";
import { FaTiktok } from "react-icons/fa6";
import { useTranslation } from "react-i18next";

const API = import.meta.env.VITE_API_URL;

/* =========================================================
   ANIMATIONS
========================================================= */

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const slideUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(100%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

/* =========================================================
   FOOTER ENTRY — NORMAL PAGE FLOW
========================================================= */

const FooterEntry = styled.div`
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 35px 20px 45px;
background: linear-gradient(145deg, #ffffff, #f5f5f7 60%, #e8eaed);
  display: flex;
  justify-content: center;
  align-items: center;
`;

const FooterEntryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;

  padding: 12px 0;

  border: none;
  border-bottom: 1px solid black;

  background: transparent;
  color: black;

  font-size: 9px;
  font-weight: 800;
  letter-spacing: 3px;
  text-transform: uppercase;

  cursor: pointer;

  transition:
    color 0.3s ease,
    border-color 0.3s ease,
    gap 0.3s ease;

  &:hover {
    color: #000;
    border-color: #000;
    gap: 18px;
  }

  &:focus-visible {
    outline: 2px solid #000;
    outline-offset: 5px;
  }

  svg {
    font-size: 14px;
  }
`;

/* =========================================================
   FOOTER OVERLAY
========================================================= */

const FooterOverlay = styled.div`
  position: fixed;
  z-index: 10000;
  inset: 0;

  display: flex;
  align-items: flex-end;
  justify-content: center;

  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(5px);

  animation: ${fadeIn} 0.3s ease both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const FooterPanel = styled.div`
  position: relative;

  width: 100%;
  max-height: 90svh;

  display: flex;
  flex-direction: column;

  overflow: hidden;

  background: #fff;
  color: #080808;

  border-top: 2px solid #000;

  box-shadow: 0 -20px 80px rgba(0, 0, 0, 0.12);

  animation: ${slideUp} 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;

  @media (max-width: 600px) {
    max-height: 94svh;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/* =========================================================
   FOOTER HEADER
========================================================= */

const FooterHeader = styled.div`
  flex: 0 0 62px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 0 clamp(20px, 5vw, 75px);

  border-bottom: 1px solid #e8e8e8;

  background: #fff;
`;

const HeaderBrand = styled.span`
  font-size: 17px;
  font-weight: 900;
  letter-spacing: -1.5px;
`;

const HeaderLabel = styled.span`
  margin-left: 15px;

  color: #888;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;

  @media (max-width: 450px) {
    display: none;
  }
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
`;

const CloseFooterButton = styled.button`
  width: 36px;
  height: 36px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid #ddd;
  border-radius: 50%;

  background: #fff;
  color: #000;

  font-size: 17px;
  cursor: pointer;

  transition: all 0.3s ease;

  &:hover {
    background: #000;
    border-color: #000;
    color: #fff;
    transform: rotate(90deg);
  }

  &:focus-visible {
    outline: 2px solid #000;
    outline-offset: 3px;
  }
`;

/* =========================================================
   FOOTER CONTENT
========================================================= */

const FooterContent = styled.div`
  flex: 1;
  min-height: 0;

  overflow-y: auto;
  overscroll-behavior: contain;

  scrollbar-width: thin;
  scrollbar-color: #999 transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #aaa;
  }
`;

/* =========================================================
   NEWSLETTER
========================================================= */

const NewsletterSection = styled.div`
  max-width: 1100px;
  margin: 0 auto 5rem;

  padding: 5rem 20px 4rem;

  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: end;
  gap: 3rem;

  border-bottom: 1px solid #ddd;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
    margin: 0 20px 3rem;
    padding: 3rem 0;
  }
`;

const NewsletterContent = styled.div`
  display: flex;
  flex-direction: column;
`;

const Eyebrow = styled.span`
  margin-bottom: 1rem;

  font-size: 9px;
  font-weight: 800;
  letter-spacing: 3px;
  text-transform: uppercase;

  color: #888;
`;

const NewsletterTitle = styled.h3`
  margin: 0;

  max-width: 600px;

  font-family: Georgia, serif;
  font-size: clamp(2.2rem, 5vw, 4.5rem);
  font-weight: 400;
  letter-spacing: -0.065em;
  line-height: 0.98;
`;

const NewsletterSubtitle = styled.p`
  max-width: 400px;

  margin: 1.2rem 0 0;

  color: #777;
  font-size: 0.85rem;
  line-height: 1.8;
`;

const NewsletterForm = styled.form`
  display: flex;
  width: 100%;

  border-bottom: 1px solid #000;
  padding-bottom: 8px;

  &:focus-within {
    border-bottom-width: 2px;
  }

  @media (max-width: 500px) {
    flex-direction: column;
    gap: 10px;
    border-bottom: none;
  }
`;

const EmailInput = styled.input`
  flex: 1;
  min-width: 0;

  padding: 14px 4px;

  border: none;
  outline: none;

  background: transparent;
  color: #000;
  font-size: 16px;

  &::placeholder {
    color: #999;
  }

  @media (max-width: 500px) {
    border-bottom: 1px solid #000;
    padding: 14px 4px;
  }
`;

const SubmitButton = styled.button`
  min-height: 46px;
  padding: 0 22px;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  border: 1px solid #000;
  background: #000;
  color: #fff;

  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;

  cursor: pointer;

  transition:
    background 0.3s ease,
    color 0.3s ease;

  &:hover:not(:disabled) {
    background: #fff;
    color: #000;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 500px) {
    width: 100%;
  }
`;

const Spinner = styled.div`
  width: 17px;
  height: 17px;

  border: 2px solid #777;
  border-top-color: #fff;
  border-radius: 50%;

  animation: ${spin} 0.7s linear infinite;
`;

const ConfirmationText = styled.p`
  margin-top: 12px;
  color: #299b62;
  font-size: 12px;
`;

/* =========================================================
   FOOTER GRID
========================================================= */

const FooterGrid = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 20px;

  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 4rem;

  @media (max-width: 800px) {
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 0;
  }
`;

const BrandColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;

  @media (max-width: 600px) {
    padding-bottom: 2rem;
  }
`;

const Brand = styled.div`
  font-size: clamp(3.5rem, 8vw, 6rem);
  font-weight: 900;
  line-height: 0.8;
  letter-spacing: -0.11em;
`;

const BrandText = styled.p`
  max-width: 300px;
  margin: 0;

  color: #777;
  font-size: 0.82rem;
  line-height: 1.8;
`;

const SocialRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 0.5rem;
`;

const IconWrapper = styled.a`
  width: 38px;
  height: 38px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  border: 1px solid #ddd;
  color: #000;

  font-size: 16px;

  transition: all 0.3s ease;

  &:hover {
    background: #000;
    color: #fff;
    border-color: #000;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;

  animation: ${({ $visible }) => ($visible ? fadeIn : "none")} 0.6s ease both;

  @media (max-width: 600px) {
    border-top: 1px solid #ddd;
  }
`;

const TitleButton = styled.button`
  width: 100%;

  display: flex;
  align-items: center;
  justify-content: space-between;

  padding: 0;

  border: none;
  background: transparent;
  color: #000;

  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
  text-transform: uppercase;

  cursor: pointer;

  svg {
    display: none;
    transition: transform 0.3s ease;

    @media (max-width: 600px) {
      display: block;
    }
  }

  @media (max-width: 600px) {
    padding: 1.25rem 0;
  }
`;

const LinksContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;

  @media (max-width: 600px) {
    max-height: ${({ $open }) => ($open ? "300px" : "0")};
    overflow: hidden;

    transition:
      max-height 0.4s ease,
      padding 0.4s ease;

    padding-bottom: ${({ $open }) => ($open ? "1.2rem" : "0")};
  }
`;

const FooterLink = styled(Link)`
  width: fit-content;

  color: #777;
  font-size: 0.85rem;
  text-decoration: none;

  transition:
    color 0.25s ease,
    transform 0.25s ease;

  &:hover {
    color: #000;
    transform: translateX(4px);
  }
`;

const ExternalFooterLink = styled.a`
  width: fit-content;

  display: flex;
  align-items: center;
  gap: 9px;

  color: #777;
  font-size: 0.85rem;
  text-decoration: none;

  transition: color 0.25s ease;

  &:hover {
    color: #000;
  }
`;

/* =========================================================
   FOOTER BOTTOM
========================================================= */

const FooterExtras = styled.div`
  max-width: 1100px;
  margin: 5rem auto 0;
  padding: 1.5rem 20px;

  border-top: 1px solid #ddd;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;

  @media (max-width: 600px) {
    margin: 3rem 20px 0;
    padding-left: 0;
    padding-right: 0;

    flex-direction: column;
    align-items: flex-start;
  }
`;

const BottomText = styled.div`
  color: #888;
  font-size: 10px;
  letter-spacing: 1px;
`;

const CookiePreferences = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  color: #888;
  font-size: 10px;

  button {
    padding: 0;
    border: none;
    background: none;
    color: #000;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
`;

/* =========================================================
   COOKIE BANNER
========================================================= */

const CookieBanner = styled.div`
  position: fixed;
  z-index: 20000;

  left: 50%;
  bottom: 20px;
  transform: translateX(-50%);

  width: min(94vw, 420px);
  padding: 1.5rem;

  display: ${({ $visible }) => ($visible ? "flex" : "none")};
  flex-direction: column;
  gap: 1rem;

  background: #fff;
  color: #000;

  border: 1px solid #000;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.15);
`;

const CookieText = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: #666;
`;

const CookieButtons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const CookieButton = styled.button`
  padding: 12px;
  border: 1px solid #000;

  background: ${({ $primary }) => ($primary ? "#000" : "#fff")};
  color: ${({ $primary }) => ($primary ? "#fff" : "#000")};

  font-size: 11px;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    background: ${({ $primary }) => ($primary ? "#333" : "#eee")};
  }
`;

/* =========================================================
   NEWSLETTER MODAL
========================================================= */

const ModalOverlay = styled.div`
  position: fixed;
  z-index: 30000;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;

  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(5px);
`;

const ModalBox = styled.div`
  width: min(92vw, 460px);
  max-height: 90svh;
  overflow-y: auto;

  padding: 2rem;

  display: flex;
  flex-direction: column;
  gap: 1rem;

  background: #fff;
  color: #000;
`;

const ModalTitle = styled.h3`
  margin: 0;
  font-family: Georgia, serif;
  font-size: 2rem;
  font-weight: 400;
`;

const ModalText = styled.p`
  margin: 0;
  color: #777;
  font-size: 13px;
  line-height: 1.7;
`;

const CloseBtn = styled.button`
  padding: 13px;

  border: 1px solid #000;
  background: #fff;
  color: #000;

  cursor: pointer;

  &:hover {
    background: #000;
    color: #fff;
  }
`;

/* =========================================================
   FOOTER COMPONENT
========================================================= */

export default function Footer() {
  const { t } = useTranslation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);
  const [visible, setVisible] = useState([]);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [newsletterVisible, setNewsletterVisible] = useState(false);
  const [cookieVisible, setCookieVisible] = useState(false);
  const [consent, setConsent] = useState(null);
  const [messagevue, setMessagevue] = useState(false);

  const sectionRefs = useRef([]);
  const triggerRef = useRef(null);

  /* =======================================================
     FOOTER OVERLAY CONTROLS
  ======================================================= */

  const openFooter = () => {
    setDrawerOpen(true);
    setOpenIndex(null);
  };

  const closeFooter = () => {
    setDrawerOpen(false);
    setOpenIndex(null);
  };

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeFooter();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [drawerOpen]);

  /* =======================================================
     SECTION REVEAL
  ======================================================= */

  useEffect(() => {
    if (!drawerOpen) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = entry.target.dataset.index;

            setVisible((prev) =>
              prev.includes(index) ? prev : [...prev, index]
            );
          }
        });
      },
      { threshold: 0.1 }
    );

    sectionRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [drawerOpen]);

  /* =======================================================
     COOKIES / NEWSLETTER INITIALIZATION
  ======================================================= */

  useEffect(() => {
    const storedConsent = localStorage.getItem("marketingConsent");

    setConsent(storedConsent);

    if (!storedConsent) {
      setCookieVisible(true);
    } else if (storedConsent === "true") {
      const newsletterSeen = localStorage.getItem("seenNewsletterModal");
      const subscribed = localStorage.getItem("newsletterSubscribed");

      if (!newsletterSeen && !subscribed) {
        const timer = setTimeout(() => {
          setNewsletterVisible(true);
        }, 1500);

        return () => clearTimeout(timer);
      }
    }
  }, []);

  /* =======================================================
     NEWSLETTER SUCCESS MESSAGE
  ======================================================= */

  useEffect(() => {
    if (!success) return;

    setMessagevue(true);

    const timer = setTimeout(() => {
      setMessagevue(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [success]);

  /* =======================================================
     NEWSLETTER SUBMIT
  ======================================================= */

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    if (consent !== "true") {
      alert("Vous devez accepter les cookies marketing.");
      return;
    }

    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch(`${API}/api/newsletter`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          marketingConsent: consent === "true",
        }),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("newsletterSubscribed", "true");

        setSuccess(true);
        setEmail("");

        setTimeout(() => {
          setNewsletterVisible(false);
        }, 1200);
      } else {
        alert(data.message || "Une erreur est survenue.");
      }
    } catch (err) {
      console.error(err);
      alert("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseNewsletter = () => {
    localStorage.setItem("seenNewsletterModal", "true");

    setSuccess(false);
    setEmail("");
    setNewsletterVisible(false);
  };

  /* =======================================================
     COOKIE CONSENT
  ======================================================= */

  const handleCookieConsent = (accepted) => {
    const value = accepted ? "true" : "false";

    localStorage.setItem("marketingConsent", value);

    setConsent(value);
    setCookieVisible(false);

    if (accepted) {
      const newsletterSeen = localStorage.getItem("seenNewsletterModal");
      const subscribed = localStorage.getItem("newsletterSubscribed");

      if (!newsletterSeen && !subscribed) {
        setTimeout(() => {
          setNewsletterVisible(true);
        }, 500);
      }
    }
  };

  /* =======================================================
     FOOTER LINKS
  ======================================================= */

  const sections = [
    {
      title: t("about"),
      links: [
        { text: t("ourStory"), to: "/apropo" },
        { text: t("faqLabel"), to: "/faq" },
        { text: t("contact"), to: "/contact" },
      ],
    },
    {
      title: t("services"),
      links: [
        { text: t("returnPolicy"), to: "/politiqueretour" },
        { text: t("shipping"), to: "/livraison" },
        { text: t("terms"), to: "/conditionUtilisation" },
      ],
    },
    {
      title: t("social"),
      links: [
        {
          text: "Facebook",
          href: "https://www.facebook.com/share/1B6q48Xg3h/?mibextid=wwXIfr",
          icon: <FiFacebook />,
        },
        {
          text: "Instagram",
          href: "https://www.instagram.com/numa12472?igsh=MXUyeDFrM2kzbDczdQ%3D%3D&utm_source=qr",
          icon: <FiInstagram />,
        },
        {
          text: "TikTok",
          href: "https://www.tiktok.com/@numa2255",
          icon: <FaTiktok />,
        },
      ],
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      {/* =================================================
          FOOTER ENTRY
          Visible uniquement dans le flux normal de la page
      ================================================= */}

      <FooterEntry>
        <FooterEntryButton
          ref={triggerRef}
          type="button"
          onClick={openFooter}
          aria-haspopup="dialog"
          aria-expanded={drawerOpen}
        >
          EXPLORER L'UNIVERS NUMA
          <FiArrowUpRight />
        </FooterEntryButton>
      </FooterEntry>

      {/* =================================================
          FOOTER OVERLAY
      ================================================= */}

      {drawerOpen && (
        <FooterOverlay
          onClick={closeFooter}
          aria-label="Fermeture du footer"
        >
          <FooterPanel
            role="dialog"
            aria-modal="true"
            aria-label="Footer NUMA"
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER */}

            <FooterHeader>
              <HeaderLeft>
                <HeaderBrand>NUMA</HeaderBrand>
                <HeaderLabel>Notre univers</HeaderLabel>
              </HeaderLeft>

              <CloseFooterButton
                type="button"
                onClick={closeFooter}
                aria-label="Fermer le footer"
              >
                <FiX />
              </CloseFooterButton>
            </FooterHeader>

            {/* CONTENT */}

            <FooterContent>
              {/* NEWSLETTER */}

              <NewsletterSection>
                <NewsletterContent>
                  <Eyebrow>NUMA COMMUNITY</Eyebrow>

                  <NewsletterTitle>
                    Entrez dans l’univers NUMA.
                  </NewsletterTitle>

                  <NewsletterSubtitle>
                    Recevez nos nouvelles collections, nos inspirations et nos
                    offres exclusives directement dans votre boîte mail.
                  </NewsletterSubtitle>
                </NewsletterContent>

                <div>
                  <NewsletterForm onSubmit={handleNewsletterSubmit}>
                    <EmailInput
                      type="email"
                      placeholder="Votre adresse email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-label="Adresse email"
                      required
                    />

                    <SubmitButton type="submit" disabled={loading}>
                      {loading ? (
                        <Spinner />
                      ) : (
                        <>
                          S’inscrire <FiSend />
                        </>
                      )}
                    </SubmitButton>
                  </NewsletterForm>

                  {messagevue && (
                    <ConfirmationText>
                      ✓ Inscription réussie
                    </ConfirmationText>
                  )}
                </div>
              </NewsletterSection>

              {/* FOOTER GRID */}

              <FooterGrid>
                <BrandColumn>
                  <Brand>NUMA</Brand>

                  <BrandText>
                    Une vision contemporaine de la mode, pensée pour celles et
                    ceux qui aiment les pièces fortes, simples et intemporelles.
                  </BrandText>

                  <SocialRow>
                    {sections[2].links.map((link) => (
                      <IconWrapper
                        key={link.text}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.text}
                        title={link.text}
                      >
                        {link.icon}
                      </IconWrapper>
                    ))}
                  </SocialRow>
                </BrandColumn>

                {sections.slice(0, 2).map((section, index) => (
                  <Section
                    key={section.title}
                    $visible={visible.includes(index.toString())}
                    ref={(el) => {
                      sectionRefs.current[index] = el;
                    }}
                    data-index={index}
                  >
                    <TitleButton
                      type="button"
                      onClick={() =>
                        setOpenIndex(
                          openIndex === index ? null : index
                        )
                      }
                      aria-expanded={openIndex === index}
                    >
                      {section.title}

                      <FiChevronDown
                        style={{
                          transform:
                            openIndex === index
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                        }}
                      />
                    </TitleButton>

                    <LinksContainer $open={openIndex === index}>
                      {section.links.map((link) => (
                        <FooterLink
                          key={link.to}
                          to={link.to}
                          onClick={closeFooter}
                        >
                          {link.text}
                        </FooterLink>
                      ))}
                    </LinksContainer>
                  </Section>
                ))}
              </FooterGrid>

              {/* FOOTER BOTTOM */}

              <FooterExtras>
                <BottomText>
                  © {new Date().getFullYear()} NUMA — {t("fashion")}
                </BottomText>

                <CookiePreferences>
                  <span>Confidentialité & cookies</span>

                  <button
                    type="button"
                    onClick={() => setCookieVisible(true)}
                  >
                    Modifier les préférences
                  </button>
                </CookiePreferences>
              </FooterExtras>
            </FooterContent>
          </FooterPanel>
        </FooterOverlay>
      )}

      {/* =================================================
          COOKIE BANNER
      ================================================= */}

      <CookieBanner $visible={cookieVisible}>
        <CookieText>
          Nous utilisons des cookies pour améliorer votre expérience et, avec
          votre accord, envoyer des communications marketing.
        </CookieText>

        <CookieButtons>
          <CookieButton
            $primary
            type="button"
            onClick={() => handleCookieConsent(true)}
          >
            Accepter
          </CookieButton>

          <CookieButton
            type="button"
            onClick={() => handleCookieConsent(false)}
          >
            Refuser
          </CookieButton>
        </CookieButtons>
      </CookieBanner>

      {/* =================================================
          NEWSLETTER MODAL
      ================================================= */}

      {newsletterVisible && (
        <ModalOverlay>
          <ModalBox>
            <Eyebrow>NUMA EXCLUSIVE</Eyebrow>

            <ModalTitle>Newsletter exclusive.</ModalTitle>

            <ModalText>
              Recevez nos nouvelles collections, nos inspirations et nos offres
              privées.
            </ModalText>

            <NewsletterForm onSubmit={handleNewsletterSubmit}>
              <EmailInput
                type="email"
                placeholder="Votre adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                required
              />

              <SubmitButton type="submit" disabled={loading}>
                {loading ? (
                  <Spinner />
                ) : (
                  <>
                    S’inscrire <FiSend />
                  </>
                )}
              </SubmitButton>
            </NewsletterForm>

            {messagevue && (
              <ConfirmationText>
                ✓ Inscription réussie
              </ConfirmationText>
            )}

            <CloseBtn
              type="button"
              onClick={handleCloseNewsletter}
            >
              Fermer
            </CloseBtn>
          </ModalBox>
        </ModalOverlay>
      )}
    </>
  );
}
