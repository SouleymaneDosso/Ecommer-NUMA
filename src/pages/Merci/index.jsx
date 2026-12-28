
import { useEffect, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import {
  FaBox,
  FaCheckCircle,
  FaRegCircle,
  FaArrowRight,
  FaShieldAlt,
  FaLocationArrow,
  FaClock,
} from "react-icons/fa";
import { ThemeContext } from "../../Utils/Context";

/* =========================================================
   ANIMATIONS
========================================================= */

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const reveal = keyframes`
  from { opacity:0; transform:translateY(18px); }
  to { opacity:1; transform:translateY(0); }
`;

const scaleIn = keyframes`
  from { opacity:0; transform:scale(.85); }
  to { opacity:1; transform:scale(1); }
`;

/* =========================================================
   GLOBAL
========================================================= */

const Page = styled.main`
  --paper: ${({ $isdark }) => $isdark ? "#080808" : "#FFFFFF"};
  --surface: ${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
  --soft: ${({ $isdark }) => $isdark ? "#171717" : "#F7F7F7"};
  --ink: ${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  --muted: ${({ $isdark }) => $isdark ? "#929292" : "#777777"};
  --line: ${({ $isdark }) => $isdark ? "#292929" : "#E7E7E7"};
  --strong-line: ${({ $isdark }) => $isdark ? "#3A3A3A" : "#D5D5D5"};

  min-height:100vh;
  padding:30px 24px 90px;
  box-sizing:border-box;
  background:var(--paper);
  color:var(--ink);
  font-family:"Inter",system-ui,sans-serif;
  transition:background .3s ease,color .3s ease;

  * { box-sizing:border-box; }

  @media(max-width:700px) {
    padding:20px 14px 55px;
  }
`;

const Container = styled.div`
  width:100%;
  max-width:1120px;
  margin:0 auto;
`;

/* =========================================================
   LOADER
========================================================= */

const LoaderWrapper = styled.div`
  min-height:100vh;
  display:grid;
  place-items:center;
  background:${({ $isdark }) => $isdark ? "#080808" : "#FFFFFF"};
`;

const Loader = styled.div`
  width:34px;
  height:34px;
  border-radius:50%;
  border:2px solid ${({ $isdark }) => $isdark ? "#333333" : "#E5E5E5"};
  border-top-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  animation:${spin} .8s linear infinite;
`;

/* =========================================================
   HERO
========================================================= */

const Hero = styled.section`
  position:relative;
  overflow:hidden;
  min-height:330px;
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:center;
  text-align:center;
  padding:65px 25px;
  background:${({ $isdark }) => $isdark ? "#111111" : "#F8F8F8"};
  border:1px solid ${({ $isdark }) => $isdark ? "#292929" : "#EAEAEA"};
  animation:${reveal} .7s ease both;

  @media(max-width:600px) {
    min-height:285px;
    padding:45px 18px;
  }
`;

const LuxuryLine = styled.div`
  width:38px;
  height:1px;
  margin-bottom:25px;
  background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
`;

const SuccessIcon = styled.div`
  width:58px;
  height:58px;
  display:grid;
  place-items:center;
  margin-bottom:24px;
  border:1px solid ${({ $isdark }) => $isdark ? "#555555" : "#CCCCCC"};
  border-radius:50%;
  color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  animation:${scaleIn} .6s .1s ease both;

  svg { font-size:22px; }
`;

const Eyebrow = styled.div`
  color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#777777"};
  font-size:9px;
  font-weight:600;
  letter-spacing:3px;
  text-transform:uppercase;
  margin-bottom:17px;
`;

const Title = styled.h1`
  max-width:760px;
  margin:0;
  font-family:"Times New Roman",serif;
  font-size:clamp(2.3rem,5.5vw,4.5rem);
  line-height:1.04;
  font-weight:400;
  letter-spacing:-1.5px;

  @media(max-width:600px) {
    letter-spacing:-.5px;
  }
`;

const Subtitle = styled.p`
  max-width:570px;
  margin:20px auto 0;
  font-size:12px;
  line-height:1.9;
  color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
`;

const OrderReference = styled.div`
  display:inline-flex;
  align-items:center;
  gap:10px;
  margin-top:25px;
  padding:10px 15px;
  border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};
  color:${({ $isdark }) => $isdark ? "#CCCCCC" : "#444444"};
  font-size:9px;
  font-weight:600;
  letter-spacing:1.4px;

  svg { font-size:10px; }
`;

/* =========================================================
   FIND DRIVER
========================================================= */

const FindDriverButton = styled.button`
  width:100%;
  min-height:62px;
  margin:18px auto 0;
  padding:16px 22px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:13px;
  border:1px solid ${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  color:${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
  font-size:10px;
  font-weight:700;
  letter-spacing:1.7px;
  text-transform:uppercase;
  cursor:pointer;
  transition:background .25s ease,color .25s ease,border .25s ease;

  svg { font-size:14px; }

  &:hover:not(:disabled) {
    background:transparent;
    color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  }

  &:disabled {
    opacity:.55;
    cursor:not-allowed;
  }
`;

/* =========================================================
   CONTENT GRID
========================================================= */

const MainGrid = styled.div`
  display:grid;
  grid-template-columns:minmax(0,1.35fr) minmax(300px,.85fr);
  align-items:start;
  gap:20px;
  margin-top:20px;
  animation:${reveal} .7s .12s ease both;

  @media(max-width:850px) {
    grid-template-columns:1fr;
  }
`;

const LeftColumn = styled.div`
  display:flex;
  flex-direction:column;
  gap:18px;
`;

const RightColumn = styled.div`
  display:flex;
  flex-direction:column;
  gap:18px;
`;

/* =========================================================
   CARDS
========================================================= */

const Card = styled.section`
  padding:28px;
  background:${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
  border:1px solid ${({ $isdark }) => $isdark ? "#292929" : "#E7E7E7"};

  @media(max-width:600px) {
    padding:21px 17px;
  }
`;

const CardTop = styled.div`
  display:flex;
  align-items:center;
  gap:14px;
  padding-bottom:20px;
  margin-bottom:8px;
  border-bottom:1px solid ${({ $isdark }) => $isdark ? "#292929" : "#EEEEEE"};
`;

const CardIcon = styled.div`
  width:38px;
  height:38px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#E5E5E5"};
  color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};

  svg { font-size:15px; }
`;

const CardTitleBox = styled.div`
  display:flex;
  flex-direction:column;
  gap:5px;
`;

const CardTitle = styled.h2`
  margin:0;
  font-family:"Times New Roman",serif;
  font-size:21px;
  font-weight:400;
`;

const CardLabel = styled.span`
  color:${({ $isdark }) => $isdark ? "#888888" : "#888888"};
  font-size:8px;
  letter-spacing:1.8px;
  text-transform:uppercase;
`;

/* =========================================================
   PRODUCTS
========================================================= */

const Line = styled.div`
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:20px;
  padding:17px 0;
  border-bottom:1px solid ${({ $isdark }) => $isdark ? "#252525" : "#EEEEEE"};

  &:last-child { border-bottom:none; }
`;

const ItemInfo = styled.div`
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:6px;
`;

const ItemName = styled.span`
  font-size:12px;
  font-weight:600;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
`;

const ItemQuantity = styled.span`
  color:${({ $isdark }) => $isdark ? "#888888" : "#888888"};
  font-size:10px;
`;

const ItemPrice = styled.span`
  white-space:nowrap;
  font-size:11px;
  font-weight:600;
`;

const TotalBox = styled.div`
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:15px;
  margin-top:16px;
  padding-top:22px;
  border-top:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#CCCCCC"};
`;

const TotalLabel = styled.span`
  font-size:9px;
  text-transform:uppercase;
  letter-spacing:1.7px;
  font-weight:600;
`;

const TotalPrice = styled.span`
  font-family:"Times New Roman",serif;
  font-size:25px;
  font-weight:400;
`;

/* =========================================================
   PAYMENT SUMMARY
========================================================= */

const PaymentSummary = styled.div`
  margin-top:20px;
  padding:17px 18px;
  background:${({ $isdark }) => $isdark ? "#181818" : "#F7F7F7"};
  border:1px solid ${({ $isdark }) => $isdark ? "#292929" : "#EEEEEE"};
`;

const PaymentRow = styled.div`
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:15px;
  padding:8px 0;

  span {
    color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
    font-size:10px;
  }

  strong {
    font-size:11px;
    font-weight:600;
    text-align:right;
  }
`;

const Remaining = styled(PaymentRow)`
  margin-top:8px;
  padding-top:15px;
  border-top:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};

  strong { color:inherit; }
`;

/* =========================================================
   COFFRE / PAYMENT PROGRESS
========================================================= */

const Coffre = styled.div`
  padding:24px;
  background:${({ $isdark }) => $isdark ? "#111111" : "#F7F7F7"};
  color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  border:1px solid ${({ $isdark }) => $isdark ? "#292929" : "#E7E7E7"};
`;

const CoffreTop = styled.div`
  display:flex;
  align-items:center;
  gap:14px;
`;

const CoffreIcon = styled.div`
  width:42px;
  height:42px;
  display:grid;
  place-items:center;
  border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#D8D8D8"};
  color:inherit;

  svg { font-size:16px; }
`;

const CoffreText = styled.div`
  display:flex;
  flex-direction:column;
  gap:5px;

  span {
    color:${({ $isdark }) => $isdark ? "#888888" : "#777777"};
    font-size:8px;
    text-transform:uppercase;
    letter-spacing:1.8px;
  }

  strong {
    font-family:"Times New Roman",serif;
    font-size:17px;
    font-weight:400;
  }
`;

const ProgressBar = styled.div`
  width:100%;
  height:3px;
  margin-top:22px;
  background:${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};
  overflow:hidden;
`;

const CoffreProgress = styled.div`
  height:100%;
  width:${({ $percent }) => `${$percent}%`};
  background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  transition:width .6s ease;
`;

/* =========================================================
   PAYMENT STEPS
========================================================= */

const Steps = styled.div`
  display:flex;
  flex-direction:column;
`;

const Step = styled.div`
  position:relative;
  display:flex;
  align-items:center;
  gap:13px;
  padding:15px 0;

  &:not(:last-child)::after {
    content:"";
    position:absolute;
    left:11px;
    top:39px;
    width:1px;
    height:calc(100% - 10px);
    background:${({ $isdark }) => $isdark ? "#333333" : "#E5E5E5"};
  }
`;

const StepIcon = styled.div`
  position:relative;
  z-index:2;
  flex-shrink:0;
  width:24px;
  height:24px;
  display:grid;
  place-items:center;
  border:1px solid ${({ $paid,$isdark }) =>
    $paid ? ($isdark ? "#FFFFFF" : "#111111") :
    ($isdark ? "#444444" : "#DDDDDD")};
  border-radius:50%;
  background:${({ $paid,$isdark }) =>
    $paid ? ($isdark ? "#FFFFFF" : "#111111") : "transparent"};
  color:${({ $paid,$isdark }) =>
    $paid ? ($isdark ? "#000000" : "#FFFFFF") :
    ($isdark ? "#888888" : "#888888")};

  svg { font-size:11px; }
`;

const StepInfo = styled.div`
  flex:1;
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:5px;
`;

const StepTitle = styled.span`
  font-size:11px;
  font-weight:600;
`;

const StepAmount = styled.span`
  color:${({ $isdark }) => $isdark ? "#888888" : "#888888"};
  font-size:10px;
`;

const Badge = styled.span`
  flex-shrink:0;
  padding:6px 8px;
  border:1px solid ${({ $isdark }) => $isdark ? "#383838" : "#DDDDDD"};
  background:${({ $status,$isdark }) => {
    if ($status === "PAID") return $isdark ? "#252525" : "#F0F0F0";
    if ($status === "PENDING") return $isdark ? "#1D1D1D" : "#F7F7F7";
    return "transparent";
  }};
  color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#333333"};
  font-size:8px;
  font-weight:600;
  letter-spacing:.7px;
  text-transform:uppercase;
`;

/* =========================================================
   SECURITY
========================================================= */

const Security = styled.div`
  display:flex;
  align-items:flex-start;
  gap:11px;
  margin-top:20px;
  padding:15px;
  border:1px solid ${({ $isdark }) => $isdark ? "#292929" : "#EAEAEA"};
  background:${({ $isdark }) => $isdark ? "#171717" : "#F8F8F8"};
  color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
  font-size:10px;
  line-height:1.7;

  svg {
    flex-shrink:0;
    color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
    margin-top:2px;
    font-size:13px;
  }
`;

/* =========================================================
   ACCOUNT BUTTON
========================================================= */

const Button = styled.button`
  width:100%;
  min-height:56px;
  display:flex;
  justify-content:center;
  align-items:center;
  gap:12px;
  padding:15px 18px;
  border:1px solid ${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  color:${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
  font-size:9px;
  font-weight:700;
  letter-spacing:1.5px;
  text-transform:uppercase;
  cursor:pointer;
  transition:all .25s ease;

  svg { transition:transform .25s ease; }

  &:hover {
    background:transparent;
    color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};

    svg { transform:translateX(4px); }
  }
`;

/* =========================================================
   MODAL
========================================================= */

const Modal = styled.div`
  position:fixed;
  inset:0;
  z-index:9999;
  display:flex;
  align-items:center;
  justify-content:center;
  padding:20px;
  background:rgba(0,0,0,.72);
  backdrop-filter:blur(8px);
`;

const ModalContent = styled.div`
  position:relative;
  width:100%;
  max-width:440px;
  padding:38px;
  text-align:center;
  background:${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
  color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#E5E5E5"};
  animation:${reveal} .35s ease both;

  @media(max-width:500px) {
    padding:28px 20px;
  }
`;

const ModalIcon = styled.div`
  width:54px;
  height:54px;
  display:grid;
  place-items:center;
  margin:0 auto 22px;
  border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
  border-radius:50%;
  color:inherit;

  svg { font-size:19px; }
`;

const ModalTitle = styled.h2`
  margin:0 0 13px;
  font-family:"Times New Roman",serif;
  font-size:25px;
  font-weight:400;
`;

const ModalText = styled.p`
  margin:0;
  color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#777777"};
  font-size:11px;
  line-height:1.9;
`;

const CloseModal = styled.button`
  width:100%;
  min-height:48px;
  margin-top:25px;
  padding:13px;
  border:1px solid ${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  color:${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
  font-size:9px;
  font-weight:700;
  letter-spacing:1.2px;
  text-transform:uppercase;
  cursor:pointer;
  transition:.2s ease;

  &:hover:not(:disabled) {
    background:transparent;
    color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  }

  &:disabled { opacity:.5; cursor:not-allowed; }
`;

const SecondaryModalButton = styled.button`
  width:100%;
  margin-top:10px;
  padding:13px;
  border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#E0E0E0"};
  background:transparent;
  color:${({ $isdark }) => $isdark ? "#BBBBBB" : "#555555"};
  font-size:9px;
  font-weight:600;
  letter-spacing:.8px;
  text-transform:uppercase;
  cursor:pointer;
  transition:.2s ease;

  &:hover {
    border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
    color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#111111"};
  }
`;

/* =========================================================
   COMPONENT
========================================================= */

export default function Merci() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { theme } = useContext(ThemeContext);

  const $isdark = theme !== "dark";

  const [commande, setCommande] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [token, setToken] = useState(null);
  const [rechercheLivreur, setRechercheLivreur] = useState(false);
  const [actualisation, setActualisation] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;

  /* AUTH */

  useEffect(() => {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) {
      navigate("/login");
      return;
    }

    setToken(savedToken);
  }, [navigate]);

  /* RECUPERER LA COMMANDE */

  const recupererCommande = async ({
    afficherLoader = false,
    ouvrirErreur = true,
  } = {}) => {
    if (!id || !token) return null;

    if (afficherLoader) setActualisation(true);

    try {
      const res = await fetch(`${API_URL}/api/commandes/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur serveur");
      }

      const commandeActualisee = data.commande || data;
      setCommande(commandeActualisee);

      return commandeActualisee;
    } catch (err) {
      console.error("RECUPERATION COMMANDE ERROR:", err);

      if (ouvrirErreur) {
        alert(err.message || "Impossible de récupérer la commande");
      }

      return null;
    } finally {
      if (afficherLoader) setActualisation(false);
    }
  };

  /* PREMIER CHARGEMENT */

  useEffect(() => {
    if (!id || !token) return;

    const charger = async () => {
      const resultat = await recupererCommande({
        afficherLoader: false,
        ouvrirErreur: true,
      });

      if (!resultat) navigate("/");

      setLoading(false);
    };

    charger();
  }, [id, token]);

  /* ACTUALISATION AUTOMATIQUE */

  useEffect(() => {
    if (!id || !token) return;

    const interval = setInterval(async () => {
      const commandeActualisee = await recupererCommande({
        afficherLoader: false,
        ouvrirErreur: false,
      });

      if (commandeActualisee) {
        const status = commandeActualisee.statusCommande;
        const confirmee = status === "PAID" || status === "CONFIRMED";

        if (confirmee) setShowModal(false);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [id, token]);

  /* STATUT DE CONFIRMATION */

  const estCommandeConfirmee = (commandeData) => {
    if (!commandeData) return false;

    return (
      commandeData.statusCommande === "PAID" ||
      commandeData.statusCommande === "CONFIRMED"
    );
  };

  /* ACTUALISER MANUELLEMENT */

  const actualiserCommande = async () => {
    const commandeActualisee = await recupererCommande({
      afficherLoader: true,
      ouvrirErreur: true,
    });

    if (!commandeActualisee) return;

    if (estCommandeConfirmee(commandeActualisee)) {
      setShowModal(false);
      return;
    }

    setShowModal(true);
  };

  /* RECHERCHER UN LIVREUR */

  const chercherLivreur = async () => {
    if (!id || !token) {
      alert("Commande introuvable ou utilisateur non authentifié.");
      return;
    }

    const commandeActualisee = await recupererCommande({
      afficherLoader: true,
      ouvrirErreur: true,
    });

    if (!commandeActualisee) return;

    if (!estCommandeConfirmee(commandeActualisee)) {
      setShowModal(true);
      return;
    }

    setRechercheLivreur(true);

    try {
      const res = await fetch(
        `${API_URL}/api/livreurs/commande/${id}/rechercher-livreur`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Impossible de rechercher un livreur.");
        return;
      }

      setCommande(data.commande || data);
      navigate(`/suivi-commande/${id}`);
    } catch (error) {
      console.error("RECHERCHE LIVREUR ERROR:", error);
      alert("Impossible de contacter le serveur.");
    } finally {
      setRechercheLivreur(false);
    }
  };

  /* LOADING */

  if (loading) {
    return (
      <LoaderWrapper $isdark={$isdark}>
        <Loader $isdark={$isdark} />
      </LoaderWrapper>
    );
  }

  /* COMMANDE INTROUVABLE */

  if (!commande) {
    return (
      <Page $isdark={$isdark}>
        <Container>
          <Card $isdark={$isdark}>Commande introuvable</Card>
        </Container>
      </Page>
    );
  }

  /* DATA */

  const paiements = Array.isArray(commande.paiements)
    ? commande.paiements
    : [];

  const panier = Array.isArray(commande.panier)
    ? commande.panier
    : [];

  const paidSteps = paiements.filter(
    (p) => p.status === "PAID"
  ).length;

  const totalSteps = paiements.length;

  const totalPaid = paiements
    .filter((p) => p.status === "PAID")
    .reduce(
      (acc, p) => acc + Number(p.amountExpected || 0),
      0
    );

  const remaining = Math.max(
    0,
    Number(commande.total || 0) - totalPaid
  );

  const progress = totalSteps > 0
    ? Math.round((paidSteps / totalSteps) * 100)
    : commande.statusCommande === "CONFIRMED"
      ? 100
      : 0;

  const statusCommande = commande.statusCommande || "PENDING";

  const commandeConfirmee =
    statusCommande === "PAID" ||
    statusCommande === "CONFIRMED";

  /* UI */

  return (
    <Page $isdark={$isdark}>
      <Container>

        {/* HERO */}

        <Hero $isdark={$isdark}>
          <LuxuryLine $isdark={$isdark} />

          <SuccessIcon $isdark={$isdark}>
            <FaCheckCircle />
          </SuccessIcon>

          <Eyebrow $isdark={$isdark}>
            Confirmation de commande
          </Eyebrow>

          <Title>
            Merci pour votre confiance
          </Title>

          <Subtitle $isdark={$isdark}>
            Votre commande est officiellement enregistrée.
            Retrouvez ci-dessous son récapitulatif ainsi que
            l'avancement de votre commande.
          </Subtitle>

          {id && (
            <OrderReference $isdark={$isdark}>
              <FaBox />
              COMMANDE #{String(id).slice(-8).toUpperCase()}
            </OrderReference>
          )}
        </Hero>

        {/* FIND DRIVER */}

        <FindDriverButton
          $isdark={$isdark}
          onClick={chercherLivreur}
          disabled={rechercheLivreur || actualisation}
        >
          {rechercheLivreur || actualisation
            ? <FaClock />
            : <FaLocationArrow />}

          <span>
            {rechercheLivreur
              ? "Recherche en cours..."
              : actualisation
                ? "Actualisation..."
                : "Chercher un livreur maintenant"}
          </span>

          {!rechercheLivreur && !actualisation && <FaArrowRight />}
        </FindDriverButton>

        {/* CONTENT */}

        <MainGrid>

          {/* LEFT COLUMN */}

          <LeftColumn>

            <Card $isdark={$isdark}>
              <CardTop $isdark={$isdark}>
                <CardIcon $isdark={$isdark}>
                  <FaBox />
                </CardIcon>

                <CardTitleBox>
                  <CardTitle>Votre commande</CardTitle>
                  <CardLabel $isdark={$isdark}>Récapitulatif</CardLabel>
                </CardTitleBox>
              </CardTop>

              {panier.length > 0 ? (
                panier.map((item, index) => (
                  <Line
                    key={item.produitId || item._id || index}
                    $isdark={$isdark}
                  >
                    <ItemInfo>
                      <ItemName>
                        {item.nom || item.produitId?.nom || "Produit"}
                      </ItemName>

                      <ItemQuantity $isdark={$isdark}>
                        Quantité : {item.quantite || 0}
                      </ItemQuantity>
                    </ItemInfo>

                    <ItemPrice>
                      {(
                        Number(item.prix || 0) *
                        Number(item.quantite || 0)
                      ).toLocaleString()} FCFA
                    </ItemPrice>
                  </Line>
                ))
              ) : (
                <Line $isdark={$isdark}>
                  <ItemInfo>
                    <ItemName>Commande enregistrée</ItemName>
                    <ItemQuantity $isdark={$isdark}>
                      Votre commande a bien été enregistrée.
                    </ItemQuantity>
                  </ItemInfo>
                </Line>
              )}

              <TotalBox $isdark={$isdark}>
                <TotalLabel>Total commande</TotalLabel>
                <TotalPrice>
                  {Number(commande.total || 0).toLocaleString()} FCFA
                </TotalPrice>
              </TotalBox>

              <PaymentSummary $isdark={$isdark}>
                <PaymentRow $isdark={$isdark}>
                  <span>Montant déjà confirmé</span>
                  <strong>{totalPaid.toLocaleString()} FCFA</strong>
                </PaymentRow>

                <Remaining $isdark={$isdark}>
                  <span>Solde restant</span>
                  <strong>{remaining.toLocaleString()} FCFA</strong>
                </Remaining>
              </PaymentSummary>
            </Card>

            {/* COFFRE */}

            <Coffre $isdark={$isdark}>
              <CoffreTop>
                <CoffreIcon $isdark={$isdark}>
                  <FaBox />
                </CoffreIcon>

                <CoffreText $isdark={$isdark}>
                  <span>Votre coffre</span>

                  <strong>
                    {totalSteps > 0
                      ? `${paidSteps} / ${totalSteps} étapes payées`
                      : commande.modePaiement === "cod"
                        ? "Paiement à la livraison"
                        : commandeConfirmee
                          ? "Paiement confirmé"
                          : "Paiement en vérification"}
                  </strong>
                </CoffreText>
              </CoffreTop>

              {(totalSteps > 0 ||
                commande.modePaiement === "cod") && (
                <ProgressBar $isdark={$isdark}>
                  <CoffreProgress
                    $percent={
                      totalSteps > 0
                        ? progress
                        : commandeConfirmee ? 100 : 0
                    }
                    $isdark={$isdark}
                  />
                </ProgressBar>
              )}
            </Coffre>

          </LeftColumn>

          {/* RIGHT COLUMN */}

          <RightColumn>

            <Card $isdark={$isdark}>
              <CardTop $isdark={$isdark}>
                <CardIcon $isdark={$isdark}>
                  <FaCheckCircle />
                </CardIcon>

                <CardTitleBox>
                  <CardTitle>Progression</CardTitle>
                  <CardLabel $isdark={$isdark}>
                    Suivi du paiement
                  </CardLabel>
                </CardTitleBox>
              </CardTop>

              {paiements.length > 0 ? (
                <Steps>
                  {paiements.map((p, index) => {
                    const paid = p.status === "PAID";
                    const pending = p.status === "PENDING";

                    return (
                      <Step
                        key={p._id || `${p.step}-${index}`}
                        $isdark={$isdark}
                      >
                        <StepIcon
                          $paid={paid}
                          $isdark={$isdark}
                        >
                          {paid
                            ? <FaCheckCircle />
                            : pending
                              ? <FaClock />
                              : <FaRegCircle />}
                        </StepIcon>

                        <StepInfo>
                          <StepTitle>Étape {p.step}</StepTitle>

                          <StepAmount $isdark={$isdark}>
                            {Number(
                              p.amountExpected || 0
                            ).toLocaleString()} FCFA
                          </StepAmount>
                        </StepInfo>

                        <Badge
                          $status={p.status}
                          $isdark={$isdark}
                        >
                          {paid
                            ? "PAYÉ"
                            : pending
                              ? "EN VÉRIFICATION"
                              : "EN ATTENTE"}
                        </Badge>
                      </Step>
                    );
                  })}
                </Steps>
              ) : (
                <Security
                  $isdark={$isdark}
                  style={{ marginTop:0 }}
                >
                  <FaClock />
                  <span>
                    {commande.modePaiement === "cod"
                      ? "Votre commande sera réglée à la livraison."
                      : "Les informations de paiement sont en cours de traitement."}
                  </span>
                </Security>
              )}

              <Security $isdark={$isdark}>
                <FaShieldAlt />
                <span>
                  Vos paiements sont suivis par notre équipe.
                  Une étape affichée « EN VÉRIFICATION » doit
                  encore être confirmée avant d'être considérée
                  comme payée.
                </span>
              </Security>
            </Card>

            {/* ACCOUNT */}

            <Button
              $isdark={$isdark}
              onClick={() => navigate("/compte")}
            >
              Accéder à mon espace compte
              <FaArrowRight />
            </Button>

          </RightColumn>
        </MainGrid>

        {/* MODAL */}

        {showModal && (
          <Modal>
            <ModalContent $isdark={$isdark}>
              <ModalIcon $isdark={$isdark}>
                <FaClock />
              </ModalIcon>

              <ModalTitle>
                Commande en cours de vérification
              </ModalTitle>

              <ModalText $isdark={$isdark}>
                Votre commande est bien enregistrée, mais elle
                n'est pas encore confirmée par notre équipe.
                <br />
                <br />
                La page vérifie automatiquement votre commande.
                Dès que l'administration confirme votre paiement,
                vous pourrez rechercher un livreur.
              </ModalText>

              <CloseModal
                $isdark={$isdark}
                onClick={actualiserCommande}
                disabled={actualisation}
              >
                {actualisation
                  ? "Actualisation..."
                  : "Actualiser la commande"}
              </CloseModal>

              <SecondaryModalButton
                $isdark={$isdark}
                onClick={() => navigate("/compte")}
              >
                Accéder à mon espace compte
              </SecondaryModalButton>

              <SecondaryModalButton
                $isdark={$isdark}
                onClick={() => setShowModal(false)}
              >
                Rester sur cette page
              </SecondaryModalButton>
            </ModalContent>
          </Modal>
        )}

      </Container>
    </Page>
  );
}
