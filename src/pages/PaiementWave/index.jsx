
// import { useContext, useState, useEffect, useMemo } from "react";
// import styled, { keyframes } from "styled-components";
// import * as Context from "../../Utils/Context";
// import { ThemeContext } from "../../Utils/Context";
// import { useNavigate } from "react-router-dom";
// import {
//   FiArrowLeft, FiArrowRight, FiCheck, FiLock, FiMapPin,
//   FiCreditCard, FiTruck, FiShield, FiShoppingBag
// } from "react-icons/fi";

// import countries from "i18n-iso-countries";
// import fr from "i18n-iso-countries/langs/fr.json";
// import { City } from "country-state-city";
// import { parsePhoneNumberFromString } from "libphonenumber-js";

// countries.registerLocale(fr);

// /* ==========================
//    PAYS ET ZONES
// ========================== */

// const paysOptions = Object.entries(
//   countries.getNames("fr", { select: "official" })
// )
//   .map(([code, nom]) => ({ code, nom }))
//   .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

// const paysAfricains = new Set([
//   "DZ", "AO", "BJ", "BW", "BF", "BI", "CV", "CM", "CF", "TD",
//   "KM", "CG", "CD", "CI", "DJ", "EG", "GQ", "ER", "SZ", "ET",
//   "GA", "GM", "GH", "GN", "GW", "KE", "LS", "LR", "LY", "MG",
//   "MW", "ML", "MR", "MU", "MA", "MZ", "NA", "NE", "NG", "RW",
//   "ST", "SN", "SC", "SL", "SO", "ZA", "SS", "SD", "TZ", "TG",
//   "TN", "UG", "ZM", "ZW"
// ]);

// const villesCI = [
//   "Abidjan",
//   "Abobo",
//   "Adjamé",
//   "Attécoubé",
//   "Cocody",
//   "Koumassi",
//   "Marcory",
//   "Plateau",
//   "Port-Bouët",
//   "Treichville",
//   "Yopougon",
//   "Anyama",
//   "Bingerville",
//   "Songon",
//   "Brofodoumé",
//   "Bouaké",
//   "Daloa",
//   "Yamoussoukro",
//   "San-Pédro",
//   "Korhogo",
//   "Man",
//   "Gagnoa",
//   "Abengourou",
//   "Bondoukou",
//   "Soubré",
//   "Divo",
//   "Grand-Bassam",
//   "Issia",
//   "Tiassalé",
//   "Oumé",
//   "Toumodi",
//   "Dimbokro",
//   "Sinfra",
//   "Adzopé",
//   "Ferkessédougou",
//   "Séguéla",
//   "Guiglo",
//   "Danané",
//   "Aboisso",
//   "Agboville",
//   "Dabou",
//   "Grand-Lahou",
//   "Sassandra",
//   "Tingréla"
// ];

// /* ==========================
//    ANIMATIONS
// ========================== */

// const fadeUp = keyframes`
//   from { opacity: 0; transform: translateY(18px); }
//   to { opacity: 1; transform: translateY(0); }
// `;

// /* ==========================
//    STYLES
// ========================== */


// const Page = styled.main`
//   min-height: 100vh;
//   padding: 30px 24px 70px;
//   background: ${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
//   color: ${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   font-family: "Inter", system-ui, sans-serif;
//   transition: background .3s ease, color .3s ease;

//   @media(max-width:768px)
//   { padding: 20px 14px 45px; }
// `;

// const Container = styled.div`
//   max-width:1180px;
//   margin:auto;
//   animation:${fadeUp} .7s ease both;
// `;

// const Intro = styled.div`
//   text-align:center;
//   margin-bottom:45px;
// `;

// const Eyebrow = styled.div`
//   display:flex;
//   align-items:center;
//   justify-content:center;
//   gap:12px;
//   color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   font-size:10px;
//   letter-spacing:4px;
//   text-transform:uppercase;
//   margin-bottom:15px;

//   &::before,&::after {
//     content:"";
//     width:35px;
//     height:1px;
//     background:currentColor;
//   }
// `;

// const Title = styled.h1`
//   font-family:"Times New Roman",serif;
//   font-size:clamp(36px,5vw,58px);
//   font-weight:400;
//   letter-spacing:1px;
//   margin:0 0 12px;

//   span { color:inherit; font-style:italic; }
// `;

// const Subtitle = styled.p`
//   font-size:13px;
//   color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
//   letter-spacing:.5px;
//   line-height:1.8;
// `;

// const Progress = styled.div`
//   display:flex;
//   align-items:center;
//   justify-content:center;
//   gap:18px;
//   margin:35px auto 45px;

//   @media(max-width:500px) { gap:9px; }
// `;

// const ProgressStep = styled.div`
//   display:flex;
//   align-items:center;
//   gap:9px;
//   color:${({ $active,$isdark }) =>
//     $active ? ($isdark ? "#FFFFFF" : "#000000") :
//     ($isdark ? "#777777" : "#999999")};
//   font-size:10px;
//   letter-spacing:1.5px;
//   text-transform:uppercase;

//   span:first-child {
//     width:28px;
//     height:28px;
//     border-radius:50%;
//     display:grid;
//     place-items:center;
//     border:1px solid ${({ $active,$isdark }) =>
//       $active ? ($isdark ? "#FFFFFF" : "#000000") :
//       ($isdark ? "#555555" : "#BBBBBB")};
//     background:${({ $active,$isdark }) =>
//       $active ? ($isdark ? "#FFFFFF" : "#000000") : "transparent"};
//     color:${({ $active,$isdark }) =>
//       $active ? ($isdark ? "#000000" : "#FFFFFF") : "inherit"};
//   }

//   @media(max-width:500px) {
//     font-size:8px;
//     letter-spacing:.5px;
//     gap:5px;
//   }
// `;

// const ProgressLine = styled.div`
//   width:65px;
//   height:1px;
//   background:${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};

//   @media(max-width:500px) { width:20px; }
// `;

// const Grid = styled.div`
//   display:grid;
//   grid-template-columns:minmax(0,1.55fr) minmax(300px,.85fr);
//   align-items:start;
//   gap:28px;

//   @media(max-width:900px) { grid-template-columns:1fr; }
// `;

// const MainColumn = styled.div`
//   display:flex;
//   flex-direction:column;
//   gap:22px;
// `;

// const Section = styled.section`
//   background:${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
//   border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};
//   padding:30px;
//   border-radius:3px;
//   box-shadow:${({ $isdark }) => $isdark ? "none" : "0 12px 40px rgba(0,0,0,.035)"};

//   @media(max-width:600px) { padding:22px 17px; }
// `;

// const SectionHeader = styled.div`
//   display:flex;
//   align-items:center;
//   gap:14px;
//   padding-bottom:20px;
//   margin-bottom:24px;
//   border-bottom:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#EEEEEE"};
// `;

// const SectionIcon = styled.div`
//   width:40px;
//   height:40px;
//   flex-shrink:0;
//   display:grid;
//   place-items:center;
//   background:${({ $isdark }) => $isdark ? "#222222" : "#F5F5F5"};
//   color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   font-size:17px;
// `;

// const SectionHeading = styled.div`
//   h2 {
//     font-family:"Times New Roman",serif;
//     font-size:23px;
//     font-weight:400;
//     margin:0 0 5px;
//   }

//   p {
//     font-size:11px;
//     color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
//     margin:0;
//     letter-spacing:.3px;
//   }
// `;

// const FormGrid = styled.div`
//   display:grid;
//   grid-template-columns:1fr 1fr;
//   gap:18px;

//   @media(max-width:550px) {
//     grid-template-columns:1fr;
//     gap:14px;
//   }
// `;

// const Field = styled.div`
//   display:flex;
//   flex-direction:column;
//   gap:9px;
//   ${({ $full }) => $full && "grid-column:1/-1;"}

//   label {
//     font-size:10px;
//     font-weight:600;
//     letter-spacing:1.4px;
//     text-transform:uppercase;
//     color:${({ $isdark }) => $isdark ? "#CCCCCC" : "#555555"};
//   }

//   small {
//     font-size:10px;
//     line-height:1.5;
//     color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
//   }
// `;

// const Input = styled.input`
//   width:100%;
//   min-width:0;
//   box-sizing:border-box;
//   padding:15px 16px;
//   border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
//   border-radius:2px;
//   outline:none;
//   background:${({ $isdark }) => $isdark ? "#222222" : "#F7F7F7"};
//   color:inherit;
//   font-size:16px;
//   transition:border .25s ease,background .25s ease;

//   &:focus {
//     border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//     background:${({ $isdark }) => $isdark ? "#292929" : "#FFFFFF"};
//   }

//   &::placeholder {
//     color:${({ $isdark }) => $isdark ? "#777777" : "#999999"};
//   }
// `;

// const Select = styled.select`
//   width:100%;
//   box-sizing:border-box;
//   padding:15px 16px;
//   border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
//   border-radius:2px;
//   outline:none;
//   background:${({ $isdark }) => $isdark ? "#222222" : "#F7F7F7"};
//   color:inherit;
//   font-size:16px;
//   cursor:pointer;

//   &:focus {
//     border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   }
// `;

// const PaymentOptions = styled.div`
//   display:grid;
//   grid-template-columns:repeat(2,minmax(0,1fr));
//   gap:12px;

//   @media(max-width:520px) { grid-template-columns:1fr; }
// `;

// const PaymentCard = styled.label`
//   position:relative;
//   min-height:90px;
//   padding:17px;
//   display:flex;
//   align-items:flex-start;
//   gap:12px;
//   border:1px solid ${({ $active,$isdark }) =>
//     $active ? ($isdark ? "#FFFFFF" : "#000000") :
//     ($isdark ? "#444444" : "#DDDDDD")};
//   background:${({ $active,$isdark }) =>
//     $active ? ($isdark ? "#292929" : "#F0F0F0") :
//     ($isdark ? "#181818" : "#FFFFFF")};
//   cursor:pointer;
//   transition:all .25s ease;

//   &:hover {
//     border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   }

//   input { position:absolute; opacity:0; pointer-events:none; }
// `;

// const RadioMark = styled.span`
//   width:17px;
//   height:17px;
//   flex-shrink:0;
//   margin-top:2px;
//   border:1px solid ${({ $active,$isdark }) =>
//     $active ? ($isdark ? "#FFFFFF" : "#000000") :
//     ($isdark ? "#777777" : "#999999")};
//   border-radius:50%;
//   display:grid;
//   place-items:center;

//   &::after {
//     content:"";
//     width:8px;
//     height:8px;
//     border-radius:50%;
//     background:${({ $active,$isdark }) =>
//       $active ? ($isdark ? "#FFFFFF" : "#000000") : "transparent"};
//   }
// `;

// const PaymentText = styled.div`
//   flex:1;

//   strong {
//     display:block;
//     font-size:12px;
//     font-weight:600;
//     margin-bottom:6px;
//   }

//   small {
//     display:block;
//     color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#777777"};
//     font-size:10px;
//     line-height:1.5;
//   }
// `;

// const PaymentBadge = styled.span`
//   position:absolute;
//   right:10px;
//   top:-9px;
//   padding:5px 8px;
//   background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   color:${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
//   font-size:8px;
//   letter-spacing:1px;
//   text-transform:uppercase;
// `;

// const ProviderCard = styled.label`
//   min-height:65px;
//   padding:13px 15px;
//   display:flex;
//   align-items:center;
//   gap:12px;
//   border:1px solid ${({ $active,$isdark }) =>
//     $active ? ($isdark ? "#FFFFFF" : "#000000") :
//     ($isdark ? "#444444" : "#DDDDDD")};
//   background:${({ $active,$isdark }) =>
//     $active ? ($isdark ? "#292929" : "#F0F0F0") : "transparent"};
//   cursor:pointer;
//   transition:.25s ease;

//   input { position:absolute; opacity:0; }
//   strong { font-size:12px; font-weight:600; }

//   &:hover {
//     border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   }
// `;

// const ProviderLogo = styled.span`
//   width:32px;
//   height:32px;
//   display:grid;
//   place-items:center;
//   background:${({ $isdark }) => $isdark ? "#333333" : "#EEEEEE"};
//   color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   font-size:10px;
//   font-weight:800;
//   border-radius:50%;
// `;

// const InstallmentInfo = styled.div`
//   margin-top:20px;
//   padding:20px;
//   border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
//   background:${({ $isdark }) => $isdark ? "#181818" : "#F5F5F5"};
//   animation:${fadeUp} .35s ease both;

//   .top {
//     display:flex;
//     align-items:center;
//     justify-content:space-between;
//     gap:10px;
//     margin-bottom:18px;
//   }

//   .top strong {
//     color:inherit;
//     font-size:11px;
//     letter-spacing:1px;
//     text-transform:uppercase;
//   }

//   .top span,.details {
//     font-size:10px;
//     color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#777777"};
//   }

//   .amount {
//     font-family:"Times New Roman",serif;
//     font-size:30px;
//     color:inherit;
//   }

//   .details { margin-top:5px; }
// `;

// const Notice = styled.div`
//   margin-top:20px;
//   padding:18px;
//   border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
//   background:${({ $isdark }) => $isdark ? "#181818" : "#F5F5F5"};
//   color:${({ $isdark }) => $isdark ? "#DDDDDD" : "#444444"};
//   font-size:12px;
//   line-height:1.7;

//   strong {
//     display:block;
//     margin-bottom:5px;
//     color:inherit;
//     font-size:11px;
//     letter-spacing:1px;
//     text-transform:uppercase;
//   }
// `;

// const Summary = styled.aside`
//   position:sticky;
//   top:120px;
//   background:${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
//   border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};
//   padding:28px;
//   box-shadow:${({ $isdark }) => $isdark ? "none" : "0 12px 40px rgba(0,0,0,.035)"};

//   @media(max-width:900px) { position:static; }
//   @media(max-width:550px) { padding:22px 17px; }
// `;

// const SummaryTitle = styled.h2`
//   font-family:"Times New Roman",serif;
//   font-size:25px;
//   font-weight:400;
//   margin:0 0 8px;
// `;

// const SummarySubtitle = styled.p`
//   color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
//   font-size:10px;
//   letter-spacing:1px;
//   text-transform:uppercase;
//   margin:0 0 25px;
// `;

// const ProductList = styled.div`
//   display:flex;
//   flex-direction:column;
//   gap:17px;
//   padding-bottom:22px;
//   border-bottom:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#EEEEEE"};
// `;

// const ProductRow = styled.div`
//   display:flex;
//   justify-content:space-between;
//   align-items:flex-start;
//   gap:15px;

//   .name { font-size:12px; font-weight:600; margin-bottom:6px; }

//   .detail {
//     color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
//     font-size:10px;
//     line-height:1.6;
//   }

//   .price { white-space:nowrap; font-size:12px; font-weight:600; }
// `;

// const SummaryLine = styled.div`
//   display:flex;
//   justify-content:space-between;
//   gap:12px;
//   padding:12px 0;
//   font-size:11px;

//   span:first-child {
//     color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
//   }

//   strong { font-weight:600; }
// `;

// const TotalLine = styled.div`
//   display:flex;
//   justify-content:space-between;
//   align-items:center;
//   gap:10px;
//   padding:20px 0;
//   margin-top:7px;
//   border-top:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};

//   span { font-size:11px; letter-spacing:1px; text-transform:uppercase; }

//   strong {
//     font-family:"Times New Roman",serif;
//     font-size:26px;
//     color:inherit;
//     font-weight:400;
//     text-align:right;
//   }
// `;

// const Button = styled.button`
//   width:100%;
//   min-height:56px;
//   padding:16px;
//   display:flex;
//   justify-content:center;
//   align-items:center;
//   gap:12px;
//   border:1px solid ${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   background:${({ disabled,$isdark }) =>
//     disabled ? "#777777" : ($isdark ? "#FFFFFF" : "#000000")};
//   color:${({ disabled,$isdark }) =>
//     disabled ? "#FFFFFF" : ($isdark ? "#000000" : "#FFFFFF")};
//   font-size:10px;
//   font-weight:700;
//   letter-spacing:2px;
//   text-transform:uppercase;
//   cursor:${({ disabled }) => disabled ? "not-allowed" : "pointer"};
//   transition:all .3s ease;

//   &:hover:not(:disabled) {
//     background:${({ $isdark }) => $isdark ? "#CCCCCC" : "#333333"};
//     border-color:${({ $isdark }) => $isdark ? "#CCCCCC" : "#333333"};
//   }

//   &:disabled { opacity:.7; }
// `;

// const BackLink = styled.button`
//   display:flex;
//   align-items:center;
//   gap:9px;
//   border:none;
//   background:transparent;
//   color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
//   font-size:10px;
//   letter-spacing:1px;
//   text-transform:uppercase;
//   cursor:pointer;
//   margin:0 auto 25px 0;
//   padding:0;

//   &:hover { color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"}; }
// `;

// const Trust = styled.div`
//   display:flex;
//   flex-direction:column;
//   gap:14px;
//   margin-top:25px;
//   padding-top:20px;
//   border-top:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#EEEEEE"};

//   div {
//     display:flex;
//     align-items:center;
//     gap:11px;
//     color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
//     font-size:10px;
//   }

//   svg {
//     color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//     font-size:15px;
//   }
// `;

// const EmptyState = styled.div`
//   max-width:600px;
//   margin:50px auto;
//   padding:60px 25px;
//   text-align:center;
//   background:${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
//   border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};

//   svg {
//     font-size:35px;
//     color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//     margin-bottom:20px;
//   }

//   h2 {
//     font-family:"Times New Roman",serif;
//     font-size:30px;
//     font-weight:400;
//   }

//   p {
//     color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#777777"};
//     font-size:12px;
//     margin-bottom:25px;
//   }
// `;

// const EmptyButton = styled.button`
//   padding:15px 25px;
//   border:1px solid ${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
//   color:${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
//   font-size:10px;
//   letter-spacing:1.5px;
//   text-transform:uppercase;
//   cursor:pointer;
//   transition:all .25s ease;

//   &:hover {
//     background:${({ $isdark }) => $isdark ? "#CCCCCC" : "#333333"};
//     border-color:${({ $isdark }) => $isdark ? "#CCCCCC" : "#333333"};
//   }
// `;

// const obtenirPositionGPS = () =>
//   new Promise((resolve, reject) => {
//     if (!navigator.geolocation) {
//       reject(new Error("La géolocalisation n'est pas prise en charge."));
//       return;
//     }

//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         resolve({
//           latitude: position.coords.latitude,
//           longitude: position.coords.longitude,
//         });
//       },
//       (error) => {
//         let message = "Impossible de récupérer votre position.";

//         switch (error.code) {
//           case error.PERMISSION_DENIED:
//             message = "Vous avez refusé l'accès à votre position GPS.";
//             break;
//           case error.POSITION_UNAVAILABLE:
//             message = "Votre position GPS est momentanément indisponible.";
//             break;
//           case error.TIMEOUT:
//             message = "La récupération de votre position a expiré.";
//             break;
//           default:
//             break;
//         }

//         reject(new Error(message));
//       },
//       {
//         enableHighAccuracy: true,
//         timeout: 15000,
//         maximumAge: 0,
//       }
//     );
//   });


// /* ==========================
//    COMPONENT
// ========================== */

// export default function PageCheckout() {
//   const { ajouter, fraisLivraison, total, toutSupprimer } = useContext(
//     Context.PanierContext
//   );

//   const { theme } = useContext(ThemeContext);
//   const $isdark = theme === "light";
//   const navigate = useNavigate();

//   const [nom, setNom] = useState("");
//   const [prenom, setPrenom] = useState("");
//   const [adresse, setAdresse] = useState("");
//   const [ville, setVille] = useState("");
//   const [numero, setNumero] = useState("");
//   const [codePostal, setCodePostal] = useState("");
//   const [paysCode, setPaysCode] = useState("CI");

//   const [modePaiement, setModePaiement] = useState("full");
//   const [servicePaiement, setServicePaiement] = useState("orange");

//   const [loading, setLoading] = useState(false);
//   const [token, setToken] = useState(null);

//   const API_URL = import.meta.env.VITE_API_URL;

//   const paysSelectionne = paysOptions.find(
//     (p) => p.code === paysCode
//   );

//   const pays = paysSelectionne?.nom || "Côte d'Ivoire";
//   const estAfricain = paysAfricains.has(paysCode);
//   const estCoteIvoire = paysCode === "CI";
//   const paiementBientot = !estAfricain;

//   const villesDisponibles = useMemo(() => {
//     if (estCoteIvoire) return villesCI;

//     try {
//       const result = City.getCitiesOfCountry(paysCode) || [];
//       return [...new Set(result.map((v) => v.name))].sort((a, b) =>
//         a.localeCompare(b, "fr")
//       );
//     } catch (error) {
//       console.error("Erreur chargement villes :", error);
//       return [];
//     }
//   }, [paysCode, estCoteIvoire]);

//   useEffect(() => {
//     const savedToken = localStorage.getItem("token");

//     if (!savedToken) {
//       navigate("/login");
//       return;
//     }

//     setToken(savedToken);
//   }, [navigate]);

//   useEffect(() => {
//     // Le paiement à la livraison est réservé à la Côte d'Ivoire.
//     if (!estCoteIvoire && modePaiement === "cod") {
//       setModePaiement("full");
//     }
//   }, [estCoteIvoire, modePaiement]);

//   const peutTroisFois = Number(total) >= 3000;

//   const montantParMois =
//     modePaiement === "installments"
//       ? Math.ceil(Number(total) / 3)
//       : Number(total);

//   const montantLivraison = Number(fraisLivraison) || 0;
//   const montantTotal = Number(total) || 0;

//   const telephoneValide = () => {
//     try {
//       const phone = parsePhoneNumberFromString(numero, paysCode);
//       return phone && phone.isValid() ? phone : null;
//     } catch {
//       return null;
//     }
//   };


// const handlePaiement = async (e) => {
//   e.preventDefault();

//   if (loading) return;

//   if (
//     !nom.trim() ||
//     !prenom.trim() ||
//     !adresse.trim() ||
//     !ville.trim() ||
//     !paysCode
//   ) {
//     alert("Remplissez tous les champs de livraison.");
//     return;
//   }

//   if (!telephoneValide()) {
//     alert(
//       "Veuillez entrer un numéro de téléphone valide pour le pays sélectionné."
//     );
//     return;
//   }

//   if (!Array.isArray(ajouter) || ajouter.length === 0) {
//     alert("Votre panier est vide.");
//     return;
//   }

//   if (!estAfricain) {
//     alert("Le paiement pour ce pays sera disponible bientôt.");
//     return;
//   }

//   if (modePaiement === "installments" && !peutTroisFois) {
//     alert("Le paiement en 3 tranches est disponible à partir de 3 000 FCFA.");
//     return;
//   }

//   if (modePaiement === "cod" && !estCoteIvoire) {
//     alert("Le paiement à la livraison est uniquement disponible en Côte d'Ivoire.");
//     return;
//   }

//   if (!token) {
//     navigate("/login");
//     return;
//   }

//   setLoading(true);

//   try {
//     const phone = telephoneValide();

//     // Récupération de la position GPS réelle du client.
//     let localisation = {
//       latitude: null,
//       longitude: null,
//     };

//     try {
//       localisation = await obtenirPositionGPS();

//       console.log("Position GPS récupérée :", localisation);
//     } catch (gpsError) {
//       console.warn("Géolocalisation indisponible :", gpsError.message);

//       const continuer = window.confirm(
//         `${gpsError.message}\n\n` +
//         "Votre adresse de livraison sera conservée, mais le livreur " +
//         "ne disposera pas de votre position GPS précise.\n\n" +
//         "Voulez-vous continuer sans GPS ?"
//       );

//       if (!continuer) return;
//     }

//     const panierBackend = ajouter.map((item) => ({
//       produitId: item.id.split("_")[0],
//       quantite: item.quantite,
//       couleur: item.couleur || "",
//       taille: item.taille || "",
//     }));

//     const commande = {
//       client: {
//         nom,
//         prenom,
//         adresse,
//         ville,
//         codePostal: codePostal.trim() || "N/A",
//         pays,
//         numero: phone.number,

//         // Coordonnées GPS du client.
//         localisation,
//       },

//       panier: panierBackend,
//       modePaiement,

//       servicePaiement:
//         modePaiement === "cod" ? "livraison" : servicePaiement,

//       fraisLivraison,
//       total,
//     };

//     const res = await fetch(`${API_URL}/api/commandes`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//       body: JSON.stringify(commande),
//     });

//     const data = await res.json();

//     if (!res.ok) {
//       alert(data.message || "Erreur lors de la commande.");
//       return;
//     }

//     console.log("Commande créée :", data.commande);

//     console.log(
//       "GPS enregistré :",
//       data.commande?.client?.localisation
//     );

//     toutSupprimer();

//     if (modePaiement === "cod") {
//       navigate(`/merci/${data.commande._id}`);
//     } else {
//       navigate(`/paiement-semi/${data.commande._id}`);
//     }

//   } catch (err) {
//     console.error("Erreur commande :", err);
//     alert("Erreur serveur. Veuillez réessayer.");
//   } finally {
//     setLoading(false);
//   }
// };


//   if (!Array.isArray(ajouter) || ajouter.length === 0) {
//     return (
//       <Page $isdark={$isdark}>
//         <Container>
//           <EmptyState $isdark={$isdark}>
//             <FiShoppingBag />
//             <h2>Votre panier est vide</h2>
//             <p>Votre prochaine pièce coup de cœur vous attend.</p>
//             <EmptyButton onClick={() => navigate("/collections")}>
//               Découvrir nos collections
//             </EmptyButton>
//           </EmptyState>
//         </Container>
//       </Page>
//     );
//   }

//   return (
//     <Page $isdark={$isdark}>
//       <Container>
//         <BackLink
//           type="button"
//           $isdark={$isdark}
//           onClick={() => navigate("/panier")}
//         >
//           <FiArrowLeft />
//           Retour au panier
//         </BackLink>

//         <Intro>
//           <Eyebrow>NUMA PRIVILEGE</Eyebrow>
//           <Title>
//             Finaliser votre <span>commande.</span>
//           </Title>
//           <Subtitle $isdark={$isdark}>
//             Quelques dernières informations avant de recevoir vos pièces préférées.
//           </Subtitle>
//         </Intro>

//         <Progress>
//           <ProgressStep $active $isdark={$isdark}>
//             <span><FiCheck /></span>
//             Panier
//           </ProgressStep>
//           <ProgressLine $isdark={$isdark} />
//           <ProgressStep $active $isdark={$isdark}>
//             <span>2</span>
//             Livraison
//           </ProgressStep>
//           <ProgressLine $isdark={$isdark} />
//           <ProgressStep $isdark={$isdark}>
//             <span>3</span>
//             Confirmation
//           </ProgressStep>
//         </Progress>

//         <Grid>
//           <MainColumn>
//             <Section $isdark={$isdark}>
//               <SectionHeader $isdark={$isdark}>
//                 <SectionIcon $isdark={$isdark}><FiMapPin /></SectionIcon>
//                 <SectionHeading $isdark={$isdark}>
//                   <h2>Adresse de livraison</h2>
//                   <p>Où souhaitez-vous recevoir votre commande ?</p>
//                 </SectionHeading>
//               </SectionHeader>

//               <form id="checkout-form" onSubmit={handlePaiement}>
//                 <FormGrid>
//                   <Field $isdark={$isdark}>
//                     <label>Nom</label>
//                     <Input
//                       $isdark={$isdark}
//                       placeholder="Votre nom"
//                       value={nom}
//                       onChange={(e) => setNom(e.target.value)}
//                       autoComplete="family-name"
//                       required
//                     />
//                   </Field>

//                   <Field $isdark={$isdark}>
//                     <label>Prénom</label>
//                     <Input
//                       $isdark={$isdark}
//                       placeholder="Votre prénom"
//                       value={prenom}
//                       onChange={(e) => setPrenom(e.target.value)}
//                       autoComplete="given-name"
//                       required
//                     />
//                   </Field>

//                   <Field $full $isdark={$isdark}>
//                     <label>Pays</label>
//                     <Select
//                       $isdark={$isdark}
//                       value={paysCode}
//                       onChange={(e) => {
//                         setPaysCode(e.target.value);
//                         setVille("");
//                         setCodePostal("");
//                       }}
//                       required
//                     >
//                       {paysOptions.map((p) => (
//                         <option key={p.code} value={p.code}>
//                           {p.nom}
//                         </option>
//                       ))}
//                     </Select>
//                   </Field>

//                   <Field $full $isdark={$isdark}>
//                     <label>Adresse complète</label>
//                     <Input
//                       $isdark={$isdark}
//                       placeholder="Quartier, rue, numéro, appartement, repère..."
//                       value={adresse}
//                       onChange={(e) => setAdresse(e.target.value)}
//                       autoComplete="street-address"
//                       required
//                     />
//                   </Field>

//                   <Field $isdark={$isdark}>
//                     <label>Ville / Commune</label>
//                     <Input
//                       $isdark={$isdark}
//                       list="checkout-cities"
//                       placeholder="Saisissez ou recherchez votre ville"
//                       value={ville}
//                       onChange={(e) => setVille(e.target.value)}
//                       autoComplete="address-level2"
//                       required
//                     />
//                     <datalist id="checkout-cities">
//                       {villesDisponibles.map((v, index) => (
//                         <option key={`${v}-${index}`} value={v} />
//                       ))}
//                     </datalist>
//                     <small>
//                       Si votre ville n'apparaît pas, vous pouvez la saisir manuellement.
//                     </small>
//                   </Field>

//                   <Field $isdark={$isdark}>
//                     <label>Téléphone</label>
//                     <Input
//                       $isdark={$isdark}
//                       type="tel"
//                       placeholder="+225 07 00 00 00 00"
//                       value={numero}
//                       onChange={(e) => setNumero(e.target.value)}
//                       autoComplete="tel"
//                       required
//                     />
//                     <small>
//                       Indiquez votre numéro avec son indicatif pays si possible.
//                     </small>
//                   </Field>

//                   <Field $isdark={$isdark}>
//                     <label>Code postal</label>
//                     <Input
//                       $isdark={$isdark}
//                       placeholder="Votre code postal"
//                       value={codePostal}
//                       onChange={(e) => setCodePostal(e.target.value)}
//                       autoComplete="postal-code"
//                     />
//                   </Field>
//                 </FormGrid>
//               </form>
//             </Section>

//             <Section $isdark={$isdark}>
//               <SectionHeader $isdark={$isdark}>
//                 <SectionIcon $isdark={$isdark}><FiCreditCard /></SectionIcon>
//                 <SectionHeading $isdark={$isdark}>
//                   <h2>Mode de paiement</h2>
//                   <p>Les solutions actuellement proposées par NUMA.</p>
//                 </SectionHeading>
//               </SectionHeader>

//               {paiementBientot ? (
//                 <Notice $isdark={$isdark}>
//                   <strong>Paiement disponible bientôt</strong>
//                   Nous préparons l'ouverture des paiements internationaux pour votre pays.
//                   Vous pouvez consulter nos collections, mais la validation des commandes
//                   depuis cette destination n'est pas encore disponible.
//                 </Notice>
//               ) : (
//                 <>
//                   <PaymentOptions>
//                     <PaymentCard
//                       $isdark={$isdark}
//                       $active={modePaiement === "full"}
//                     >
//                       <input
//                         type="radio"
//                         name="mode"
//                         value="full"
//                         checked={modePaiement === "full"}
//                         onChange={(e) => setModePaiement(e.target.value)}
//                       />
//                       <RadioMark $active={modePaiement === "full"} />
//                       <PaymentText $isdark={$isdark}>
//                         <strong>Paiement comptant</strong>
//                         <small>Réglez la totalité de votre commande.</small>
//                       </PaymentText>
//                     </PaymentCard>

//                     <PaymentCard
//                       $isdark={$isdark}
//                       $active={modePaiement === "installments"}
//                     >
//                       {peutTroisFois && <PaymentBadge>Flexibilité</PaymentBadge>}
//                       <input
//                         type="radio"
//                         name="mode"
//                         value="installments"
//                         checked={modePaiement === "installments"}
//                         onChange={(e) => setModePaiement(e.target.value)}
//                         disabled={!peutTroisFois}
//                       />
//                       <RadioMark $active={modePaiement === "installments"} />
//                       <PaymentText $isdark={$isdark}>
//                         <strong>Paiement en 3 tranches</strong>
//                         <small>
//                           {peutTroisFois
//                             ? "Répartissez votre paiement en trois."
//                             : "Disponible dès 3 000 FCFA d'achat."}
//                         </small>
//                       </PaymentText>
//                     </PaymentCard>

//                     {estCoteIvoire && (
//                       <PaymentCard
//                         $isdark={$isdark}
//                         $active={modePaiement === "cod"}
//                       >
//                         <input
//                           type="radio"
//                           name="mode"
//                           value="cod"
//                           checked={modePaiement === "cod"}
//                           onChange={(e) => setModePaiement(e.target.value)}
//                         />
//                         <RadioMark $active={modePaiement === "cod"} />
//                         <PaymentText $isdark={$isdark}>
//                           <strong>Paiement à la livraison</strong>
//                           <small>Réglez votre commande à la réception.</small>
//                         </PaymentText>
//                       </PaymentCard>
//                     )}
//                   </PaymentOptions>

//                   {modePaiement !== "cod" && (
//                     <>
//                       <div style={{ marginTop:30, marginBottom:15 }}>
//                         <h3 style={{
//                           fontFamily:"Times New Roman,serif",
//                           fontWeight:400,
//                           fontSize:20,
//                           margin:0
//                         }}>
//                           Service de paiement
//                         </h3>
//                         <p style={{ fontSize:10, opacity:.65, marginTop:6 }}>
//                           Sélectionnez votre portefeuille mobile.
//                         </p>
//                       </div>

//                       <PaymentOptions>
//                         <ProviderCard
//                           $isdark={$isdark}
//                           $active={servicePaiement === "orange"}
//                         >
//                           <input
//                             type="radio"
//                             name="service"
//                             value="orange"
//                             checked={servicePaiement === "orange"}
//                             onChange={(e) => setServicePaiement(e.target.value)}
//                           />
//                           <ProviderLogo>OM</ProviderLogo>
//                           <strong>Orange Money</strong>
//                           <RadioMark $active={servicePaiement === "orange"} />
//                         </ProviderCard>

//                         <ProviderCard
//                           $isdark={$isdark}
//                           $active={servicePaiement === "wave"}
//                         >
//                           <input
//                             type="radio"
//                             name="service"
//                             value="wave"
//                             checked={servicePaiement === "wave"}
//                             onChange={(e) => setServicePaiement(e.target.value)}
//                           />
//                           <ProviderLogo $wave>W</ProviderLogo>
//                           <strong>Wave</strong>
//                           <RadioMark $active={servicePaiement === "wave"} />
//                         </ProviderCard>
//                       </PaymentOptions>

//                       {!estCoteIvoire && (
//                         <Notice $isdark={$isdark}>
//                           <strong>À vérifier avant paiement</strong>
//                           Les paiements Orange Money et Wave hors Côte d'Ivoire
//                           dépendent de la disponibilité des transferts dans votre pays.
//                           Vérifiez que votre portefeuille peut effectuer le transfert
//                           vers le compte NUMA avant de poursuivre.
//                         </Notice>
//                       )}
//                     </>
//                   )}

//                   {modePaiement === "installments" && (
//                     <InstallmentInfo $isdark={$isdark}>
//                       <div className="top">
//                         <strong>Votre paiement en 3 fois</strong>
//                         <span>Sans changer votre commande</span>
//                       </div>
//                       <div className="amount">
//                         {montantParMois.toLocaleString("fr-FR")} FCFA
//                       </div>
//                       <div className="details">
//                         Montant indicatif par tranche. Les modalités exactes
//                         sont celles prévues par votre service de paiement.
//                       </div>
//                     </InstallmentInfo>
//                   )}
//                 </>
//               )}
//             </Section>
//           </MainColumn>

//           <Summary $isdark={$isdark}>
//             <SummaryTitle>Votre commande</SummaryTitle>
//             <SummarySubtitle $isdark={$isdark}>
//               Récapitulatif de vos articles
//             </SummarySubtitle>

//             <ProductList $isdark={$isdark}>
//               {ajouter.map((item) => (
//                 <ProductRow key={item.id} $isdark={$isdark}>
//                   <div>
//                     <div className="name">{item.nom}</div>
//                     <div className="detail">
//                       Quantité : {item.quantite}
//                       {item.taille ? ` · Taille : ${item.taille}` : ""}
//                       {item.couleur ? ` · ${item.couleur}` : ""}
//                     </div>
//                   </div>
//                   <div className="price">
//                     {(Number(item.prix) * Number(item.quantite)).toLocaleString("fr-FR")} FCFA
//                   </div>
//                 </ProductRow>
//               ))}
//             </ProductList>

//             <div style={{ paddingTop:15 }}>
//               <SummaryLine $isdark={$isdark}>
//                 <span>Sous-total</span>
//                 <strong>{montantTotal.toLocaleString("fr-FR")} FCFA</strong>
//               </SummaryLine>

//               <SummaryLine $isdark={$isdark}>
//                 <span>Livraison</span>
//                 <strong>Communiquée par le livreur.</strong>
//               </SummaryLine>
//             </div>

//             <TotalLine $isdark={$isdark}>
//               <span>Total</span>
//               <strong>
//                 {(montantTotal + montantLivraison).toLocaleString("fr-FR")} FCFA
//               </strong>
//             </TotalLine>

//             <Button
//               type="submit"
//               form="checkout-form"
//               disabled={loading || !token || paiementBientot}
//             >
//               {paiementBientot
//                 ? "Paiement bientôt disponible"
//                 : loading
//                   ? "Traitement en cours..."
//                   : <>Confirmer ma commande <FiArrowRight /></>}
//             </Button>

//             <Trust $isdark={$isdark}>
//               <div><FiLock /> Vos informations sont protégées.</div>
//               <div><FiShield /> Commande traitée en toute sécurité.</div>
//               <div><FiTruck /> Livraison selon la destination choisie.</div>
//             </Trust>
//           </Summary>
//         </Grid>
//       </Container>
//     </Page>
//   );
// }


import { useContext, useState, useEffect, useMemo, useRef, useCallback } from "react";
import styled, { keyframes } from "styled-components";
import * as Context from "../../Utils/Context";
import { ThemeContext } from "../../Utils/Context";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft, FiArrowRight, FiCheck, FiLock, FiMapPin,
  FiCreditCard, FiTruck, FiShield, FiShoppingBag
} from "react-icons/fi";

import countries from "i18n-iso-countries";
import fr from "i18n-iso-countries/langs/fr.json";
import { City } from "country-state-city";
import { parsePhoneNumberFromString } from "libphonenumber-js";

countries.registerLocale(fr);

/* ==========================
   PAYS ET ZONES
========================== */

const paysOptions = Object.entries(
  countries.getNames("fr", { select: "official" })
)
  .map(([code, nom]) => ({ code, nom }))
  .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

const paysAfricains = new Set([
  "DZ", "AO", "BJ", "BW", "BF", "BI", "CV", "CM", "CF", "TD",
  "KM", "CG", "CD", "CI", "DJ", "EG", "GQ", "ER", "SZ", "ET",
  "GA", "GM", "GH", "GN", "GW", "KE", "LS", "LR", "LY", "MG",
  "MW", "ML", "MR", "MU", "MA", "MZ", "NA", "NE", "NG", "RW",
  "ST", "SN", "SC", "SL", "SO", "ZA", "SS", "SD", "TZ", "TG",
  "TN", "UG", "ZM", "ZW"
]);

const communesAbidjan = [
  "Abobo", "Adjamé", "Attécoubé", "Cocody", "Koumassi", "Marcory",
  "Plateau", "Port-Bouët", "Treichville", "Yopougon", "Anyama",
  "Bingerville", "Songon", "Brofodoumé"
];

const villesCI = [
  "Abidjan",
  ...communesAbidjan,
  "Bouaké", "Daloa", "Yamoussoukro", "San-Pédro", "Korhogo", "Man",
  "Gagnoa", "Abengourou", "Bondoukou", "Soubré", "Divo",
  "Grand-Bassam", "Issia", "Tiassalé", "Oumé", "Toumodi", "Dimbokro",
  "Sinfra", "Adzopé", "Ferkessédougou", "Séguéla", "Guiglo", "Danané",
  "Aboisso", "Agboville", "Dabou", "Grand-Lahou", "Sassandra",
  "Tingréla"
];

/* ==========================
   ANIMATIONS
========================== */

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
`;

/* ==========================
   STYLES
========================== */

const Page = styled.main`
  min-height: 100vh;
  padding: 30px 24px 70px;
  background: ${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
  color: ${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  font-family: "Inter", system-ui, sans-serif;
  transition: background .3s ease, color .3s ease;

  @media(max-width:768px) { padding: 20px 14px 45px; }
`;

const Container = styled.div`
  max-width:1180px;
  margin:auto;
  animation:${fadeUp} .7s ease both;
`;

const Intro = styled.div`
  text-align:center;
  margin-bottom:45px;
`;

const Eyebrow = styled.div`
  display:flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  font-size:10px;
  letter-spacing:4px;
  text-transform:uppercase;
  margin-bottom:15px;

  &::before,&::after {
    content:"";
    width:35px;
    height:1px;
    background:currentColor;
  }
`;

const Title = styled.h1`
  font-family:"Times New Roman",serif;
  font-size:clamp(36px,5vw,58px);
  font-weight:400;
  letter-spacing:1px;
  margin:0 0 12px;

  span { color:inherit; font-style:italic; }
`;

const Subtitle = styled.p`
  font-size:13px;
  color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
  letter-spacing:.5px;
  line-height:1.8;
`;

const Progress = styled.div`
  display:flex;
  align-items:center;
  justify-content:center;
  gap:18px;
  margin:35px auto 45px;

  @media(max-width:500px) { gap:9px; }
`;

const ProgressStep = styled.div`
  display:flex;
  align-items:center;
  gap:9px;
  color:${({ $active,$isdark }) =>
    $active ? ($isdark ? "#FFFFFF" : "#000000") :
    ($isdark ? "#777777" : "#999999")};
  font-size:10px;
  letter-spacing:1.5px;
  text-transform:uppercase;

  span:first-child {
    width:28px;
    height:28px;
    border-radius:50%;
    display:grid;
    place-items:center;
    border:1px solid ${({ $active,$isdark }) =>
      $active ? ($isdark ? "#FFFFFF" : "#000000") :
      ($isdark ? "#555555" : "#BBBBBB")};
    background:${({ $active,$isdark }) =>
      $active ? ($isdark ? "#FFFFFF" : "#000000") : "transparent"};
    color:${({ $active,$isdark }) =>
      $active ? ($isdark ? "#000000" : "#FFFFFF") : "inherit"};
  }

  @media(max-width:500px) {
    font-size:8px;
    letter-spacing:.5px;
    gap:5px;
  }
`;

const ProgressLine = styled.div`
  width:65px;
  height:1px;
  background:${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};

  @media(max-width:500px) { width:20px; }
`;

const Grid = styled.div`
  display:grid;
  grid-template-columns:minmax(0,1.55fr) minmax(300px,.85fr);
  align-items:start;
  gap:28px;

  @media(max-width:900px) { grid-template-columns:1fr; }
`;

const MainColumn = styled.div`
  display:flex;
  flex-direction:column;
  gap:22px;
`;

const Section = styled.section`
  background:${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
  border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};
  padding:30px;
  border-radius:3px;
  box-shadow:${({ $isdark }) => $isdark ? "none" : "0 12px 40px rgba(0,0,0,.035)"};

  @media(max-width:600px) { padding:22px 17px; }
`;

const SectionHeader = styled.div`
  display:flex;
  align-items:center;
  gap:14px;
  padding-bottom:20px;
  margin-bottom:24px;
  border-bottom:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#EEEEEE"};
`;

const SectionIcon = styled.div`
  width:40px;
  height:40px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  background:${({ $isdark }) => $isdark ? "#222222" : "#F5F5F5"};
  color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  font-size:17px;
`;

const SectionHeading = styled.div`
  h2 {
    font-family:"Times New Roman",serif;
    font-size:23px;
    font-weight:400;
    margin:0 0 5px;
  }

  p {
    font-size:11px;
    color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
    margin:0;
    letter-spacing:.3px;
  }
`;

const FormGrid = styled.div`
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:18px;

  @media(max-width:550px) {
    grid-template-columns:1fr;
    gap:14px;
  }
`;

const Field = styled.div`
  display:flex;
  flex-direction:column;
  gap:9px;
  ${({ $full }) => $full && "grid-column:1/-1;"}

  label {
    font-size:10px;
    font-weight:600;
    letter-spacing:1.4px;
    text-transform:uppercase;
    color:${({ $isdark }) => $isdark ? "#CCCCCC" : "#555555"};
  }

  small {
    font-size:10px;
    line-height:1.5;
    color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
  }
`;

const Input = styled.input`
  width:100%;
  min-width:0;
  box-sizing:border-box;
  padding:15px 16px;
  border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
  border-radius:2px;
  outline:none;
  background:${({ $isdark }) => $isdark ? "#222222" : "#F7F7F7"};
  color:inherit;
  font-size:16px;
  transition:border .25s ease,background .25s ease;

  &:focus {
    border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
    background:${({ $isdark }) => $isdark ? "#292929" : "#FFFFFF"};
  }

  &::placeholder {
    color:${({ $isdark }) => $isdark ? "#777777" : "#999999"};
  }
`;

const Select = styled.select`
  width:100%;
  box-sizing:border-box;
  padding:15px 16px;
  border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
  border-radius:2px;
  outline:none;
  background:${({ $isdark }) => $isdark ? "#222222" : "#F7F7F7"};
  color:inherit;
  font-size:16px;
  cursor:pointer;

  &:focus {
    border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  }
`;

const GpsBox = styled.div`
  grid-column:1/-1;
  display:flex;
  flex-direction:column;
  gap:12px;
  padding:16px;
  border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
  background:${({ $isdark }) => $isdark ? "#181818" : "#F5F5F5"};
  font-size:12px;
  line-height:1.6;

  div { display:flex; flex-wrap:wrap; gap:10px; }
  small { font-size:10px; opacity:.7; }
  a { color:inherit; }
`;

const GpsButton = styled.button`
  padding:10px 14px;
  border:1px solid currentColor;
  background:transparent;
  color:inherit;
  font-size:11px;
  cursor:pointer;

  &:disabled { opacity:.5; cursor:wait; }
`;

const PaymentOptions = styled.div`
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:12px;

  @media(max-width:520px) { grid-template-columns:1fr; }
`;

const PaymentCard = styled.label`
  position:relative;
  min-height:90px;
  padding:17px;
  display:flex;
  align-items:flex-start;
  gap:12px;
  border:1px solid ${({ $active,$isdark }) =>
    $active ? ($isdark ? "#FFFFFF" : "#000000") :
    ($isdark ? "#444444" : "#DDDDDD")};
  background:${({ $active,$isdark }) =>
    $active ? ($isdark ? "#292929" : "#F0F0F0") :
    ($isdark ? "#181818" : "#FFFFFF")};
  cursor:pointer;
  transition:all .25s ease;

  &:hover {
    border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  }

  input { position:absolute; opacity:0; pointer-events:none; }
`;

const RadioMark = styled.span`
  width:17px;
  height:17px;
  flex-shrink:0;
  margin-top:2px;
  border:1px solid ${({ $active,$isdark }) =>
    $active ? ($isdark ? "#FFFFFF" : "#000000") :
    ($isdark ? "#777777" : "#999999")};
  border-radius:50%;
  display:grid;
  place-items:center;

  &::after {
    content:"";
    width:8px;
    height:8px;
    border-radius:50%;
    background:${({ $active,$isdark }) =>
      $active ? ($isdark ? "#FFFFFF" : "#000000") : "transparent"};
  }
`;

const PaymentText = styled.div`
  flex:1;

  strong {
    display:block;
    font-size:12px;
    font-weight:600;
    margin-bottom:6px;
  }

  small {
    display:block;
    color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#777777"};
    font-size:10px;
    line-height:1.5;
  }
`;

const PaymentBadge = styled.span`
  position:absolute;
  right:10px;
  top:-9px;
  padding:5px 8px;
  background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  color:${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
  font-size:8px;
  letter-spacing:1px;
  text-transform:uppercase;
`;

const ProviderCard = styled.label`
  min-height:65px;
  padding:13px 15px;
  display:flex;
  align-items:center;
  gap:12px;
  border:1px solid ${({ $active,$isdark }) =>
    $active ? ($isdark ? "#FFFFFF" : "#000000") :
    ($isdark ? "#444444" : "#DDDDDD")};
  background:${({ $active,$isdark }) =>
    $active ? ($isdark ? "#292929" : "#F0F0F0") : "transparent"};
  cursor:pointer;
  transition:.25s ease;

  input { position:absolute; opacity:0; }
  strong { font-size:12px; font-weight:600; }

  &:hover {
    border-color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  }
`;

const ProviderLogo = styled.span`
  width:32px;
  height:32px;
  display:grid;
  place-items:center;
  background:${({ $isdark }) => $isdark ? "#333333" : "#EEEEEE"};
  color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  font-size:10px;
  font-weight:800;
  border-radius:50%;
`;

const InstallmentInfo = styled.div`
  margin-top:20px;
  padding:20px;
  border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
  background:${({ $isdark }) => $isdark ? "#181818" : "#F5F5F5"};
  animation:${fadeUp} .35s ease both;

  .top {
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:10px;
    margin-bottom:18px;
  }

  .top strong {
    color:inherit;
    font-size:11px;
    letter-spacing:1px;
    text-transform:uppercase;
  }

  .top span,.details {
    font-size:10px;
    color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#777777"};
  }

  .amount {
    font-family:"Times New Roman",serif;
    font-size:30px;
    color:inherit;
  }

  .details { margin-top:5px; }
`;

const Notice = styled.div`
  margin-top:20px;
  padding:18px;
  border:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};
  background:${({ $isdark }) => $isdark ? "#181818" : "#F5F5F5"};
  color:${({ $isdark }) => $isdark ? "#DDDDDD" : "#444444"};
  font-size:12px;
  line-height:1.7;

  strong {
    display:block;
    margin-bottom:5px;
    color:inherit;
    font-size:11px;
    letter-spacing:1px;
    text-transform:uppercase;
  }
`;

const Summary = styled.aside`
  position:sticky;
  top:120px;
  background:${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
  border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};
  padding:28px;
  box-shadow:${({ $isdark }) => $isdark ? "none" : "0 12px 40px rgba(0,0,0,.035)"};

  @media(max-width:900px) { position:static; }
  @media(max-width:550px) { padding:22px 17px; }
`;

const SummaryTitle = styled.h2`
  font-family:"Times New Roman",serif;
  font-size:25px;
  font-weight:400;
  margin:0 0 8px;
`;

const SummarySubtitle = styled.p`
  color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
  font-size:10px;
  letter-spacing:1px;
  text-transform:uppercase;
  margin:0 0 25px;
`;

const ProductList = styled.div`
  display:flex;
  flex-direction:column;
  gap:17px;
  padding-bottom:22px;
  border-bottom:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#EEEEEE"};
`;

const ProductRow = styled.div`
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:15px;

  .name { font-size:12px; font-weight:600; margin-bottom:6px; }

  .detail {
    color:${({ $isdark }) => $isdark ? "#999999" : "#777777"};
    font-size:10px;
    line-height:1.6;
  }

  .price { white-space:nowrap; font-size:12px; font-weight:600; }
`;

const SummaryLine = styled.div`
  display:flex;
  justify-content:space-between;
  gap:12px;
  padding:12px 0;
  font-size:11px;

  span:first-child {
    color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
  }

  strong { font-weight:600; }
`;

const TotalLine = styled.div`
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:10px;
  padding:20px 0;
  margin-top:7px;
  border-top:1px solid ${({ $isdark }) => $isdark ? "#444444" : "#DDDDDD"};

  span { font-size:11px; letter-spacing:1px; text-transform:uppercase; }

  strong {
    font-family:"Times New Roman",serif;
    font-size:26px;
    color:inherit;
    font-weight:400;
    text-align:right;
  }
`;

const Button = styled.button`
  width:100%;
  min-height:56px;
  padding:16px;
  display:flex;
  justify-content:center;
  align-items:center;
  gap:12px;
  border:1px solid ${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  background:${({ disabled,$isdark }) =>
    disabled ? "#777777" : ($isdark ? "#FFFFFF" : "#000000")};
  color:${({ disabled,$isdark }) =>
    disabled ? "#FFFFFF" : ($isdark ? "#000000" : "#FFFFFF")};
  font-size:10px;
  font-weight:700;
  letter-spacing:2px;
  text-transform:uppercase;
  cursor:${({ disabled }) => disabled ? "not-allowed" : "pointer"};
  transition:all .3s ease;

  &:hover:not(:disabled) {
    background:${({ $isdark }) => $isdark ? "#CCCCCC" : "#333333"};
    border-color:${({ $isdark }) => $isdark ? "#CCCCCC" : "#333333"};
  }

  &:disabled { opacity:.7; }
`;

const BackLink = styled.button`
  display:flex;
  align-items:center;
  gap:9px;
  border:none;
  background:transparent;
  color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
  font-size:10px;
  letter-spacing:1px;
  text-transform:uppercase;
  cursor:pointer;
  margin:0 auto 25px 0;
  padding:0;

  &:hover { color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"}; }
`;

const Trust = styled.div`
  display:flex;
  flex-direction:column;
  gap:14px;
  margin-top:25px;
  padding-top:20px;
  border-top:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#EEEEEE"};

  div {
    display:flex;
    align-items:center;
    gap:11px;
    color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#666666"};
    font-size:10px;
  }

  svg {
    color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
    font-size:15px;
  }
`;

const EmptyState = styled.div`
  max-width:600px;
  margin:50px auto;
  padding:60px 25px;
  text-align:center;
  background:${({ $isdark }) => $isdark ? "#111111" : "#FFFFFF"};
  border:1px solid ${({ $isdark }) => $isdark ? "#333333" : "#DDDDDD"};

  svg {
    font-size:35px;
    color:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
    margin-bottom:20px;
  }

  h2 {
    font-family:"Times New Roman",serif;
    font-size:30px;
    font-weight:400;
  }

  p {
    color:${({ $isdark }) => $isdark ? "#AAAAAA" : "#777777"};
    font-size:12px;
    margin-bottom:25px;
  }
`;

const EmptyButton = styled.button`
  padding:15px 25px;
  border:1px solid ${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  background:${({ $isdark }) => $isdark ? "#FFFFFF" : "#000000"};
  color:${({ $isdark }) => $isdark ? "#000000" : "#FFFFFF"};
  font-size:10px;
  letter-spacing:1.5px;
  text-transform:uppercase;
  cursor:pointer;
  transition:all .25s ease;

  &:hover {
    background:${({ $isdark }) => $isdark ? "#CCCCCC" : "#333333"};
    border-color:${({ $isdark }) => $isdark ? "#CCCCCC" : "#333333"};
  }
`;

/* ==========================
   GPS
========================== */

const PRECISION_VOULUE = 30; // mètres
const DUREE_MAX_GPS = 15000; // millisecondes

// Écoute le GPS quelques secondes et garde la mesure la plus précise.
const obtenirPositionGPS = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("La géolocalisation n'est pas prise en charge."));
      return;
    }

    let meilleure = null;
    let termine = false;
    let watchId = null;
    let minuteur = null;

    const terminer = (message) => {
      if (termine) return;
      termine = true;
      clearTimeout(minuteur);
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);

      if (meilleure) resolve(meilleure);
      else reject(new Error(message || "La récupération de votre position a expiré."));
    };

    minuteur = setTimeout(() => terminer(), DUREE_MAX_GPS);

    watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (!meilleure || coords.accuracy < meilleure.precision) {
          meilleure = {
            latitude: coords.latitude,
            longitude: coords.longitude,
            precision: coords.accuracy,
          };
        }

        if (coords.accuracy <= PRECISION_VOULUE) terminer();
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          terminer("Vous avez refusé l'accès à votre position GPS.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          terminer("Votre position GPS est momentanément indisponible.");
        }
      },
      { enableHighAccuracy: true, timeout: DUREE_MAX_GPS, maximumAge: 0 }
    );
  });

const normaliser = (texte) =>
  String(texte || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^commune (de |d'|du )?/, "")
    .replace(/^le /, "")
    .replace(/-/g, " ")
    .trim();

const trouverCommune = (resultat) => {
  const a = resultat.address || {};

  if (a.country_code === "ci") {
    const candidats = [
      a.city_district, a.suburb, a.borough, a.municipality,
      a.town, a.village, a.county, a.city,
      ...String(resultat.display_name || "").split(","),
    ]
      .filter(Boolean)
      .map(normaliser);

    const chercher = (liste) => {
      for (const candidat of candidats) {
        const trouve = liste.find((nom) => normaliser(nom) === candidat);
        if (trouve) return trouve;
      }
      return "";
    };

    // Les communes d'Abidjan passent avant "Abidjan".
    return chercher(communesAbidjan) || chercher(villesCI);
  }

  return a.city || a.town || a.village || a.municipality || a.suburb || "";
};

// Service gratuit OpenStreetMap, soumis à des limites d'usage :
// https://operations.osmfoundation.org/policies/nominatim/
const chercherAdresse = async ({ latitude, longitude }) => {
  const params = new URLSearchParams({
    format: "jsonv2",
    addressdetails: "1",
    zoom: "16",
    "accept-language": "fr",
    lat: latitude,
    lon: longitude,
  });

  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?${params}`
  );

  if (!res.ok) throw new Error("Service d'adresse indisponible.");

  return res.json();
};

/* ==========================
   COMPONENT
========================== */

export default function PageCheckout() {
  const { ajouter, fraisLivraison, total, toutSupprimer } = useContext(
    Context.PanierContext
  );

  const { theme } = useContext(ThemeContext);
  const $isdark = theme === "light";
  const navigate = useNavigate();

  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [ville, setVille] = useState("");
  const [numero, setNumero] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [paysCode, setPaysCode] = useState("CI");

  // GPS
  const [position, setPosition] = useState(null);
  const [gpsEnCours, setGpsEnCours] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");
  const [villeAuto, setVilleAuto] = useState(false);
  const [livrerAilleurs, setLivrerAilleurs] = useState(false);
  const demandeGps = useRef(0);
  const gpsDejaLance = useRef(false);

  const [modePaiement, setModePaiement] = useState("full");
  const [servicePaiement, setServicePaiement] = useState("orange");

  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL;

  const paysSelectionne = paysOptions.find(
    (p) => p.code === paysCode
  );

  const pays = paysSelectionne?.nom || "Côte d'Ivoire";
  const estAfricain = paysAfricains.has(paysCode);
  const estCoteIvoire = paysCode === "CI";
  const paiementBientot = !estAfricain;

  const villesDisponibles = useMemo(() => {
    if (estCoteIvoire) return villesCI;

    try {
      const result = City.getCitiesOfCountry(paysCode) || [];
      return [...new Set(result.map((v) => v.name))].sort((a, b) =>
        a.localeCompare(b, "fr")
      );
    } catch (error) {
      console.error("Erreur chargement villes :", error);
      return [];
    }
  }, [paysCode, estCoteIvoire]);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) {
      navigate("/login");
      return;
    }

    setToken(savedToken);
  }, [navigate]);

  useEffect(() => {
    // Le paiement à la livraison est réservé à la Côte d'Ivoire.
    if (!estCoteIvoire && modePaiement === "cod") {
      setModePaiement("full");
    }
  }, [estCoteIvoire, modePaiement]);

  const localiser = useCallback(async () => {
    const numeroDemande = ++demandeGps.current;
    const perimee = () => numeroDemande !== demandeGps.current;

    setLivrerAilleurs(false);
    setGpsEnCours(true);
    setGpsMessage("Recherche de votre position...");

    try {
      const mesure = await obtenirPositionGPS();
      if (perimee()) return;
      setPosition(mesure);

      const resultat = await chercherAdresse(mesure);
      if (perimee()) return;

      const commune = trouverCommune(resultat);
      const code = resultat.address?.country_code?.toUpperCase();

      if (code) {
        setPaysCode(code);
        setCodePostal(resultat.address?.postcode || "");
      }

      setVille(commune);
      setVilleAuto(Boolean(commune));

      const marge = Math.round(mesure.precision);

      if (!commune) {
        setGpsMessage("Position trouvée, mais pas la commune. Saisissez-la.");
      } else if (marge > 200) {
        setGpsMessage(
          `Commune détectée : ${commune}. Position peu précise (environ ${marge} m), vérifiez la commune.`
        );
      } else {
        setGpsMessage(`Commune détectée : ${commune} (précision d'environ ${marge} m).`);
      }
    } catch (error) {
      if (perimee()) return;
      setVilleAuto(false);
      setGpsMessage(`${error.message} Vous pouvez saisir la commune.`);
    } finally {
      if (!perimee()) setGpsEnCours(false);
    }
  }, []);

  // Localisation automatique à l'ouverture de la page.
  useEffect(() => {
    if (gpsDejaLance.current) return;
    gpsDejaLance.current = true;
    localiser();
  }, [localiser]);

  // Annule la recherche en cours pour ne pas écraser la saisie du client.
  const arreterRecherche = () => {
    demandeGps.current += 1;
    setGpsEnCours(false);
    setVilleAuto(false);
  };

  const livrerAUneAutreAdresse = () => {
    arreterRecherche();
    setLivrerAilleurs(true);
    setVille("");
    setGpsMessage("Saisissez la commune de livraison. Votre position GPS ne sera pas envoyée.");
  };

  const peutTroisFois = Number(total) >= 3000;

  const montantParMois =
    modePaiement === "installments"
      ? Math.ceil(Number(total) / 3)
      : Number(total);

  const montantLivraison = Number(fraisLivraison) || 0;
  const montantTotal = Number(total) || 0;

  const telephoneValide = () => {
    try {
      const phone = parsePhoneNumberFromString(numero, paysCode);
      return phone && phone.isValid() ? phone : null;
    } catch {
      return null;
    }
  };

  const handlePaiement = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (gpsEnCours) {
      alert("Localisation en cours, patientez quelques secondes.");
      return;
    }

    if (
      !nom.trim() ||
      !prenom.trim() ||
      !adresse.trim() ||
      !ville.trim() ||
      !paysCode
    ) {
      alert("Remplissez tous les champs de livraison.");
      return;
    }

    if (!telephoneValide()) {
      alert(
        "Veuillez entrer un numéro de téléphone valide pour le pays sélectionné."
      );
      return;
    }

    if (!Array.isArray(ajouter) || ajouter.length === 0) {
      alert("Votre panier est vide.");
      return;
    }

    if (!estAfricain) {
      alert("Le paiement pour ce pays sera disponible bientôt.");
      return;
    }

    if (modePaiement === "installments" && !peutTroisFois) {
      alert("Le paiement en 3 tranches est disponible à partir de 3 000 FCFA.");
      return;
    }

    if (modePaiement === "cod" && !estCoteIvoire) {
      alert("Le paiement à la livraison est uniquement disponible en Côte d'Ivoire.");
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    if (!position && !livrerAilleurs) {
      const continuer = window.confirm(
        "Votre position GPS n'a pas été récupérée. Le livreur ne disposera " +
        "que de votre adresse.\n\nVoulez-vous continuer sans GPS ?"
      );

      if (!continuer) return;
    }

    setLoading(true);

    try {
      const phone = telephoneValide();

      const localisation =
        position && !livrerAilleurs
          ? { latitude: position.latitude, longitude: position.longitude }
          : { latitude: null, longitude: null };

      const panierBackend = ajouter.map((item) => ({
        produitId: item.id.split("_")[0],
        quantite: item.quantite,
        couleur: item.couleur || "",
        taille: item.taille || "",
      }));

      const commande = {
        client: {
          nom,
          prenom,
          adresse,
          ville,
          codePostal: codePostal.trim() || "N/A",
          pays,
          numero: phone.number,
          localisation,
        },

        panier: panierBackend,
        modePaiement,

        servicePaiement:
          modePaiement === "cod" ? "livraison" : servicePaiement,

        fraisLivraison,
        total,
      };

      const res = await fetch(`${API_URL}/api/commandes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(commande),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Erreur lors de la commande.");
        return;
      }

      toutSupprimer();

      if (modePaiement === "cod") {
        navigate(`/merci/${data.commande._id}`);
      } else {
        navigate(`/paiement-semi/${data.commande._id}`);
      }
    } catch (err) {
      console.error("Erreur commande :", err);
      alert("Erreur serveur. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  if (!Array.isArray(ajouter) || ajouter.length === 0) {
    return (
      <Page $isdark={$isdark}>
        <Container>
          <EmptyState $isdark={$isdark}>
            <FiShoppingBag />
            <h2>Votre panier est vide</h2>
            <p>Votre prochaine pièce coup de cœur vous attend.</p>
            <EmptyButton onClick={() => navigate("/collections")}>
              Découvrir nos collections
            </EmptyButton>
          </EmptyState>
        </Container>
      </Page>
    );
  }

  return (
    <Page $isdark={$isdark}>
      <Container>
        <BackLink
          type="button"
          $isdark={$isdark}
          onClick={() => navigate("/panier")}
        >
          <FiArrowLeft />
          Retour au panier
        </BackLink>

        <Intro>
          <Eyebrow>NUMA PRIVILEGE</Eyebrow>
          <Title>
            Finaliser votre <span>commande.</span>
          </Title>
          <Subtitle $isdark={$isdark}>
            Quelques dernières informations avant de recevoir vos pièces préférées.
          </Subtitle>
        </Intro>

        <Progress>
          <ProgressStep $active $isdark={$isdark}>
            <span><FiCheck /></span>
            Panier
          </ProgressStep>
          <ProgressLine $isdark={$isdark} />
          <ProgressStep $active $isdark={$isdark}>
            <span>2</span>
            Livraison
          </ProgressStep>
          <ProgressLine $isdark={$isdark} />
          <ProgressStep $isdark={$isdark}>
            <span>3</span>
            Confirmation
          </ProgressStep>
        </Progress>

        <Grid>
          <MainColumn>
            <Section $isdark={$isdark}>
              <SectionHeader $isdark={$isdark}>
                <SectionIcon $isdark={$isdark}><FiMapPin /></SectionIcon>
                <SectionHeading $isdark={$isdark}>
                  <h2>Adresse de livraison</h2>
                  <p>Où souhaitez-vous recevoir votre commande ?</p>
                </SectionHeading>
              </SectionHeader>

              <form id="checkout-form" onSubmit={handlePaiement}>
                <FormGrid>
                  <GpsBox $isdark={$isdark}>
                    <span aria-live="polite">{gpsMessage}</span>
                    <div>
                      <GpsButton type="button" onClick={localiser} disabled={gpsEnCours}>
                        {gpsEnCours ? "Localisation..." : "Actualiser ma position"}
                      </GpsButton>
                      {villeAuto && (
                        <GpsButton type="button" onClick={() => setVilleAuto(false)}>
                          Corriger la commune
                        </GpsButton>
                      )}
                      {!livrerAilleurs && (
                        <GpsButton type="button" onClick={livrerAUneAutreAdresse}>
                          Livrer à une autre adresse
                        </GpsButton>
                      )}
                    </div>
                    <small>
                      Adresse : ©{" "}
                      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                        OpenStreetMap
                      </a>
                    </small>
                  </GpsBox>

                  <Field $isdark={$isdark}>
                    <label>Nom</label>
                    <Input
                      $isdark={$isdark}
                      placeholder="Votre nom"
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      autoComplete="family-name"
                      required
                    />
                  </Field>

                  <Field $isdark={$isdark}>
                    <label>Prénom</label>
                    <Input
                      $isdark={$isdark}
                      placeholder="Votre prénom"
                      value={prenom}
                      onChange={(e) => setPrenom(e.target.value)}
                      autoComplete="given-name"
                      required
                    />
                  </Field>

                  <Field $full $isdark={$isdark}>
                    <label>Pays</label>
                    <Select
                      $isdark={$isdark}
                      value={paysCode}
                      onChange={(e) => {
                        arreterRecherche();
                        setPaysCode(e.target.value);
                        setVille("");
                        setCodePostal("");
                      }}
                      required
                    >
                      {paysOptions.map((p) => (
                        <option key={p.code} value={p.code}>
                          {p.nom}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <Field $full $isdark={$isdark}>
                    <label>Adresse complète</label>
                    <Input
                      $isdark={$isdark}
                      placeholder="Quartier, rue, numéro, appartement, repère..."
                      value={adresse}
                      onChange={(e) => setAdresse(e.target.value)}
                      autoComplete="street-address"
                      required
                    />
                  </Field>

                  <Field $isdark={$isdark}>
                    <label>Ville / Commune</label>
                    <Input
                      $isdark={$isdark}
                      list="checkout-cities"
                      placeholder={gpsEnCours ? "Détection en cours..." : "Votre commune"}
                      value={ville}
                      onChange={(e) => {
                        arreterRecherche();
                        setVille(e.target.value);
                      }}
                      readOnly={villeAuto}
                      autoComplete="off"
                      required
                    />
                    <datalist id="checkout-cities">
                      {villesDisponibles.map((v, index) => (
                        <option key={`${v}-${index}`} value={v} />
                      ))}
                    </datalist>
                    <small>
                      {villeAuto
                        ? "Remplie automatiquement par le GPS."
                        : "Saisie manuelle."}
                    </small>
                  </Field>

                  <Field $isdark={$isdark}>
                    <label>Téléphone</label>
                    <Input
                      $isdark={$isdark}
                      type="tel"
                      placeholder="+225 07 00 00 00 00"
                      value={numero}
                      onChange={(e) => setNumero(e.target.value)}
                      autoComplete="tel"
                      required
                    />
                    <small>
                      Indiquez votre numéro avec son indicatif pays si possible.
                    </small>
                  </Field>

                  <Field $isdark={$isdark}>
                    <label>Code postal</label>
                    <Input
                      $isdark={$isdark}
                      placeholder="Votre code postal"
                      value={codePostal}
                      onChange={(e) => setCodePostal(e.target.value)}
                      autoComplete="postal-code"
                    />
                  </Field>
                </FormGrid>
              </form>
            </Section>

            <Section $isdark={$isdark}>
              <SectionHeader $isdark={$isdark}>
                <SectionIcon $isdark={$isdark}><FiCreditCard /></SectionIcon>
                <SectionHeading $isdark={$isdark}>
                  <h2>Mode de paiement</h2>
                  <p>Les solutions actuellement proposées par NUMA.</p>
                </SectionHeading>
              </SectionHeader>

              {paiementBientot ? (
                <Notice $isdark={$isdark}>
                  <strong>Paiement disponible bientôt</strong>
                  Nous préparons l'ouverture des paiements internationaux pour votre pays.
                  Vous pouvez consulter nos collections, mais la validation des commandes
                  depuis cette destination n'est pas encore disponible.
                </Notice>
              ) : (
                <>
                  <PaymentOptions>
                    <PaymentCard
                      $isdark={$isdark}
                      $active={modePaiement === "full"}
                    >
                      <input
                        type="radio"
                        name="mode"
                        value="full"
                        checked={modePaiement === "full"}
                        onChange={(e) => setModePaiement(e.target.value)}
                      />
                      <RadioMark $active={modePaiement === "full"} />
                      <PaymentText $isdark={$isdark}>
                        <strong>Paiement comptant</strong>
                        <small>Réglez la totalité de votre commande.</small>
                      </PaymentText>
                    </PaymentCard>

                    <PaymentCard
                      $isdark={$isdark}
                      $active={modePaiement === "installments"}
                    >
                      {peutTroisFois && <PaymentBadge>Flexibilité</PaymentBadge>}
                      <input
                        type="radio"
                        name="mode"
                        value="installments"
                        checked={modePaiement === "installments"}
                        onChange={(e) => setModePaiement(e.target.value)}
                        disabled={!peutTroisFois}
                      />
                      <RadioMark $active={modePaiement === "installments"} />
                      <PaymentText $isdark={$isdark}>
                        <strong>Paiement en 3 tranches</strong>
                        <small>
                          {peutTroisFois
                            ? "Répartissez votre paiement en trois."
                            : "Disponible dès 3 000 FCFA d'achat."}
                        </small>
                      </PaymentText>
                    </PaymentCard>

                    {estCoteIvoire && (
                      <PaymentCard
                        $isdark={$isdark}
                        $active={modePaiement === "cod"}
                      >
                        <input
                          type="radio"
                          name="mode"
                          value="cod"
                          checked={modePaiement === "cod"}
                          onChange={(e) => setModePaiement(e.target.value)}
                        />
                        <RadioMark $active={modePaiement === "cod"} />
                        <PaymentText $isdark={$isdark}>
                          <strong>Paiement à la livraison</strong>
                          <small>Réglez votre commande à la réception.</small>
                        </PaymentText>
                      </PaymentCard>
                    )}
                  </PaymentOptions>

                  {modePaiement !== "cod" && (
                    <>
                      <div style={{ marginTop:30, marginBottom:15 }}>
                        <h3 style={{
                          fontFamily:"Times New Roman,serif",
                          fontWeight:400,
                          fontSize:20,
                          margin:0
                        }}>
                          Service de paiement
                        </h3>
                        <p style={{ fontSize:10, opacity:.65, marginTop:6 }}>
                          Sélectionnez votre portefeuille mobile.
                        </p>
                      </div>

                      <PaymentOptions>
                        <ProviderCard
                          $isdark={$isdark}
                          $active={servicePaiement === "orange"}
                        >
                          <input
                            type="radio"
                            name="service"
                            value="orange"
                            checked={servicePaiement === "orange"}
                            onChange={(e) => setServicePaiement(e.target.value)}
                          />
                          <ProviderLogo>OM</ProviderLogo>
                          <strong>Orange Money</strong>
                          <RadioMark $active={servicePaiement === "orange"} />
                        </ProviderCard>

                        <ProviderCard
                          $isdark={$isdark}
                          $active={servicePaiement === "wave"}
                        >
                          <input
                            type="radio"
                            name="service"
                            value="wave"
                            checked={servicePaiement === "wave"}
                            onChange={(e) => setServicePaiement(e.target.value)}
                          />
                          <ProviderLogo $wave>W</ProviderLogo>
                          <strong>Wave</strong>
                          <RadioMark $active={servicePaiement === "wave"} />
                        </ProviderCard>
                      </PaymentOptions>

                      {!estCoteIvoire && (
                        <Notice $isdark={$isdark}>
                          <strong>À vérifier avant paiement</strong>
                          Les paiements Orange Money et Wave hors Côte d'Ivoire
                          dépendent de la disponibilité des transferts dans votre pays.
                          Vérifiez que votre portefeuille peut effectuer le transfert
                          vers le compte NUMA avant de poursuivre.
                        </Notice>
                      )}
                    </>
                  )}

                  {modePaiement === "installments" && (
                    <InstallmentInfo $isdark={$isdark}>
                      <div className="top">
                        <strong>Votre paiement en 3 fois</strong>
                        <span>Sans changer votre commande</span>
                      </div>
                      <div className="amount">
                        {montantParMois.toLocaleString("fr-FR")} FCFA
                      </div>
                      <div className="details">
                        Montant indicatif par tranche. Les modalités exactes
                        sont celles prévues par votre service de paiement.
                      </div>
                    </InstallmentInfo>
                  )}
                </>
              )}
            </Section>
          </MainColumn>

          <Summary $isdark={$isdark}>
            <SummaryTitle>Votre commande</SummaryTitle>
            <SummarySubtitle $isdark={$isdark}>
              Récapitulatif de vos articles
            </SummarySubtitle>

            <ProductList $isdark={$isdark}>
              {ajouter.map((item) => (
                <ProductRow key={item.id} $isdark={$isdark}>
                  <div>
                    <div className="name">{item.nom}</div>
                    <div className="detail">
                      Quantité : {item.quantite}
                      {item.taille ? ` · Taille : ${item.taille}` : ""}
                      {item.couleur ? ` · ${item.couleur}` : ""}
                    </div>
                  </div>
                  <div className="price">
                    {(Number(item.prix) * Number(item.quantite)).toLocaleString("fr-FR")} FCFA
                  </div>
                </ProductRow>
              ))}
            </ProductList>

            <div style={{ paddingTop:15 }}>
              <SummaryLine $isdark={$isdark}>
                <span>Sous-total</span>
                <strong>{montantTotal.toLocaleString("fr-FR")} FCFA</strong>
              </SummaryLine>

              <SummaryLine $isdark={$isdark}>
                <span>Livraison</span>
                <strong>Communiquée par le livreur.</strong>
              </SummaryLine>
            </div>

            <TotalLine $isdark={$isdark}>
              <span>Total</span>
              <strong>
                {(montantTotal + montantLivraison).toLocaleString("fr-FR")} FCFA
              </strong>
            </TotalLine>

            <Button
              type="submit"
              form="checkout-form"
              disabled={loading || gpsEnCours || !token || paiementBientot}
            >
              {paiementBientot
                ? "Paiement bientôt disponible"
                : loading
                  ? "Traitement en cours..."
                  : gpsEnCours
                    ? "Localisation en cours..."
                    : <>Confirmer ma commande <FiArrowRight /></>}
            </Button>

            <Trust $isdark={$isdark}>
              <div><FiLock /> Vos informations sont protégées.</div>
              <div><FiShield /> Commande traitée en toute sécurité.</div>
              <div><FiTruck /> Livraison selon la destination choisie.</div>
            </Trust>
          </Summary>
        </Grid>
      </Container>
    </Page>
  );
}