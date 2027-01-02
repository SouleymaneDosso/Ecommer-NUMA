// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import axios from "axios";

// const AdminCommandes = () => {
//   const API_URL = import.meta.env.VITE_API_URL;

//   const [commandes, setCommandes] = useState([]);
//   const [demandes, setDemandes] = useState([]);
//   const [chargement, setChargement] = useState(true);
//   const [actionEnCours, setActionEnCours] = useState(null);

//   const [section, setSection] = useState("livreurs");
//   const [recherche, setRecherche] = useState("");
//   const [filtreStatut, setFiltreStatut] = useState("TOUS");
//   const [dateFiltre, setDateFiltre] = useState("");

//   const [detailsOuverts, setDetailsOuverts] = useState({});
//   const [livreursOuverts, setLivreursOuverts] = useState({});
//   const [demandesOuvertes, setDemandesOuvertes] = useState(true);

//   const [pageLivreurs, setPageLivreurs] = useState(1);
//   const [pageAdmin, setPageAdmin] = useState(1);

//   const ELEMENTS_PAR_PAGE = 10;

//   // ==========================================
//   // AUTHENTIFICATION
//   // ==========================================

//   const getAdminHeaders = useCallback(() => {
//     const token = localStorage.getItem("adminToken");

//     if (!token) {
//       throw new Error("Session administrateur expirée.");
//     }

//     return {
//       Authorization: `Bearer ${token}`,
//     };
//   }, []);

//   // ==========================================
//   // FORMATAGE
//   // ==========================================

//   const formatMontant = (montant) =>
//     `${Number(montant || 0).toLocaleString("fr-FR")} FCFA`;

//   const formatDate = (date) => {
//     if (!date) return "-";

//     const d = new Date(date);

//     if (Number.isNaN(d.getTime())) return "-";

//     return d.toLocaleString("fr-FR", {
//       dateStyle: "medium",
//       timeStyle: "short",
//     });
//   };

//   const formatJour = (date) => {
//     if (!date) return "Date inconnue";

//     const d = new Date(date);

//     if (Number.isNaN(d.getTime())) return "Date inconnue";

//     return d.toLocaleDateString("fr-FR", {
//       weekday: "long",
//       day: "numeric",
//       month: "long",
//       year: "numeric",
//     });
//   };

//   const getStatut = (commande) => {
//     if (commande.statusCommande === "CANCELLED") return "CANCELLED";

//     if (
//       commande.statusCommande === "DELIVERED" ||
//       commande.livraison?.statut === "DELIVERED"
//     ) {
//       return "DELIVERED";
//     }

//     if (commande.livraison?.statut === "IN_DELIVERY") return "IN_DELIVERY";

//     if (commande.statusCommande === "SHIPPED") return "SHIPPED";

//     return commande.statusCommande || "INCONNU";
//   };

//   const statutLabel = (statut) => {
//     const labels = {
//       PENDING: "En attente",
//       PARTIALLY_PAID: "Partiellement payé",
//       PAID: "Payé",
//       CONFIRMED: "Confirmée",
//       SHIPPED: "En livraison (admin)",
//       IN_DELIVERY: "En livraison (livreur)",
//       DELIVERED: "Livrée",
//       CANCELLED: "Annulée",
//       SEARCHING: "Recherche livreur",
//       ACCEPTED: "Acceptée par livreur",
//       PICKING_UP: "Récupération",
//       NOT_STARTED: "Non démarrée",
//       REQUESTED: "Demandée",
//     };

//     return labels[statut] || statut;
//   };

//   const statutStyle = (statut) => {
//     const couleurs = {
//       PENDING: ["#fff3cd", "#856404"],
//       PARTIALLY_PAID: ["#cff4fc", "#055160"],
//       PAID: ["#d1e7dd", "#0f5132"],
//       CONFIRMED: ["#cfe2ff", "#084298"],
//       SHIPPED: ["#dbeafe", "#1d4ed8"],
//       IN_DELIVERY: ["#dbeafe", "#1d4ed8"],
//       DELIVERED: ["#d1e7dd", "#0f5132"],
//       CANCELLED: ["#f8d7da", "#842029"],
//       SEARCHING: ["#fff3cd", "#856404"],
//       ACCEPTED: ["#cff4fc", "#055160"],
//       PICKING_UP: ["#cff4fc", "#055160"],
//     };

//     const [background, color] = couleurs[statut] || ["#eee", "#444"];

//     return {
//       background,
//       color,
//       padding: "5px 10px",
//       borderRadius: "20px",
//       fontSize: "12px",
//       fontWeight: 700,
//       display: "inline-block",
//     };
//   };

//   const getNomLivreur = (commande) => {
//     const livreur = commande.livraison?.livreurId;

//     if (livreur && typeof livreur === "object") {
//       return livreur.username || livreur.nom || "Livreur sans nom";
//     }

//     return "Livreur non identifié";
//   };

//   const getTelephoneLivreur = (commande) => {
//     const livreur = commande.livraison?.livreurId;

//     if (livreur && typeof livreur === "object") {
//       return livreur.telephone || livreur.numero || "-";
//     }

//     return "-";
//   };

//   const getIdentifiantLivreur = (commande) => {
//     const livreur = commande.livraison?.livreurId;

//     if (!livreur) return "inconnu";

//     if (typeof livreur === "object") {
//       return livreur._id || livreur.id || "inconnu";
//     }

//     return livreur;
//   };

//   const totalArticles = (commande) =>
//     (commande.panier || []).reduce(
//       (total, item) => total + Number(item.quantite || 0),
//       0
//     );

//   const totalPaye = (commande) =>
//     (commande.paiementsRecus || [])
//       .filter((p) => p.status === "CONFIRMED")
//       .reduce(
//         (total, p) => total + Number(p.montantEnvoye || 0),
//         0
//       );

//   // ==========================================
//   // CHARGEMENT DES COMMANDES
//   // ==========================================

//   const fetchCommandes = useCallback(async () => {
//     try {
//       setChargement(true);

//       const headers = getAdminHeaders();
//       const limite = 100;

//       // Charger toutes les pages pour que les statistiques
//       // et la recherche portent sur toutes les commandes.
//       const premiereReponse = await axios.get(
//         `${API_URL}/api/admin/commandes?page=1&limit=${limite}`,
//         { headers }
//       );

//       let toutesLesCommandes = premiereReponse.data.commandes || [];
//       const nombrePages = premiereReponse.data.pages || 1;

//       for (let p = 2; p <= nombrePages; p++) {
//         const reponse = await axios.get(
//           `${API_URL}/api/admin/commandes?page=${p}&limit=${limite}`,
//           { headers }
//         );

//         toutesLesCommandes = [
//           ...toutesLesCommandes,
//           ...(reponse.data.commandes || []),
//         ];
//       }

//       setCommandes(toutesLesCommandes);
//     } catch (error) {
//       console.error("Chargement commandes :", error);

//       alert(
//         error.response?.data?.message ||
//           error.message ||
//           "Impossible de charger les commandes."
//       );
//     } finally {
//       setChargement(false);
//     }
//   }, [API_URL, getAdminHeaders]);

//   // ==========================================
//   // CHARGEMENT DES DEMANDES DES LIVREURS
//   // ==========================================

//   const fetchDemandes = useCallback(async () => {
//     try {
//       const response = await axios.get(
//         `${API_URL}/api/admin/commandes/demandes-annulation`,
//         {
//           headers: getAdminHeaders(),
//         }
//       );

//       setDemandes(response.data.demandes || []);
//     } catch (error) {
//       console.error("Chargement demandes :", error);

//       // On conserve le reste du tableau de bord même si
//       // cette route n'est pas encore disponible.
//       setDemandes([]);
//     }
//   }, [API_URL, getAdminHeaders]);

//   const actualiser = async () => {
//     await Promise.all([fetchCommandes(), fetchDemandes()]);
//   };

//   useEffect(() => {
//     actualiser();
//   }, [fetchCommandes, fetchDemandes]);

//   // ==========================================
//   // ACTIONS ADMIN
//   // ==========================================

//   const marquerCommeExpedie = async (id) => {
//     if (!window.confirm("Mettre cette commande en livraison ?")) return;

//     try {
//       setActionEnCours(id);

//       await axios.put(
//         `${API_URL}/api/admin/commandes/${id}/ship`,
//         {},
//         { headers: getAdminHeaders() }
//       );

//       alert("Commande mise en livraison.");
//       await fetchCommandes();
//     } catch (error) {
//       alert(error.response?.data?.message || "Erreur lors de l'expédition.");
//     } finally {
//       setActionEnCours(null);
//     }
//   };

//   const marquerCommeLivre = async (id) => {
//     if (!window.confirm("Confirmer que cette commande est livrée ?")) return;

//     try {
//       setActionEnCours(id);

//       await axios.put(
//         `${API_URL}/api/admin/commandes/${id}/livrer`,
//         {},
//         { headers: getAdminHeaders() }
//       );

//       alert("Commande marquée comme livrée.");
//       await fetchCommandes();
//     } catch (error) {
//       alert(error.response?.data?.message || "Erreur lors de la livraison.");
//     } finally {
//       setActionEnCours(null);
//     }
//   };

//   const annulerCommande = async (id) => {
//     const raison = window.prompt(
//       "Motif de l'annulation (facultatif) :"
//     );

//     if (raison === null) return;

//     if (!window.confirm(
//       "Confirmer l'annulation ? Le stock réservé sera restitué si nécessaire."
//     )) {
//       return;
//     }

//     try {
//       setActionEnCours(id);

//       await axios.put(
//         `${API_URL}/api/admin/commandes/${id}/annuler`,
//         { raison },
//         { headers: getAdminHeaders() }
//       );

//       alert("Commande annulée.");
//       await actualiser();
//     } catch (error) {
//       alert(error.response?.data?.message || "Erreur lors de l'annulation.");
//     } finally {
//       setActionEnCours(null);
//     }
//   };

//   const validerPaiement = async (commandeId, paiementRecuId) => {
//     if (!window.confirm("Confirmer la réception de ce paiement ?")) return;

//     const adminComment = window.prompt("Commentaire (facultatif) :");

//     if (adminComment === null) return;

//     try {
//       setActionEnCours(paiementRecuId);

//       await axios.put(
//         `${API_URL}/api/admin/commandes/${commandeId}/valider-paiement`,
//         { paiementRecuId, adminComment },
//         { headers: getAdminHeaders() }
//       );

//       alert("Paiement confirmé.");
//       await fetchCommandes();
//     } catch (error) {
//       alert(error.response?.data?.message || "Erreur de validation.");
//     } finally {
//       setActionEnCours(null);
//     }
//   };

//   const rejeterPaiement = async (commandeId, paiementRecuId) => {
//     const adminComment = window.prompt("Motif du rejet du paiement :");

//     if (adminComment === null) return;

//     if (!adminComment.trim()) {
//       alert("Veuillez préciser le motif du rejet.");
//       return;
//     }

//     if (!window.confirm("Confirmer le rejet de ce paiement ?")) return;

//     try {
//       setActionEnCours(paiementRecuId);

//       await axios.put(
//         `${API_URL}/api/admin/commandes/${commandeId}/rejeter-paiement`,
//         { paiementRecuId, adminComment },
//         { headers: getAdminHeaders() }
//       );

//       alert("Paiement rejeté.");
//       await fetchCommandes();
//     } catch (error) {
//       alert(error.response?.data?.message || "Erreur lors du rejet.");
//     } finally {
//       setActionEnCours(null);
//     }
//   };

//   // Accepter = annuler la commande et restituer le stock.
//   const accepterDemande = async (commandeId) => {
//     const raison = window.prompt(
//       "Motif ou commentaire de l'administrateur :"
//     );

//     if (raison === null) return;

//     if (
//       !window.confirm(
//         "Accepter le signalement et annuler définitivement cette commande ?"
//       )
//     ) {
//       return;
//     }

//     try {
//       setActionEnCours(commandeId);

//       await axios.put(
//         `${API_URL}/api/admin/commandes/${commandeId}/annuler`,
//         { raison },
//         { headers: getAdminHeaders() }
//       );

//       alert("Demande acceptée. Commande annulée.");
//       await actualiser();
//     } catch (error) {
//       alert(error.response?.data?.message || "Erreur lors de l'acceptation.");
//     } finally {
//       setActionEnCours(null);
//     }
//   };

//   const refuserDemande = async (commandeId) => {
//     const commentaireAdmin = window.prompt(
//       "Pourquoi refusez-vous cette demande ?"
//     );

//     if (commentaireAdmin === null) return;

//     if (!commentaireAdmin.trim()) {
//       alert("Veuillez préciser le motif du refus.");
//       return;
//     }

//     if (
//       !window.confirm(
//         "Refuser la demande et remettre la commande à disposition des livreurs ?"
//       )
//     ) {
//       return;
//     }

//     try {
//       setActionEnCours(commandeId);

//       await axios.put(
//         `${API_URL}/api/admin/commandes/${commandeId}/refuser-annulation`,
//         { commentaireAdmin },
//         { headers: getAdminHeaders() }
//       );

//       alert("Demande refusée. Commande remise à disposition.");
//       await actualiser();
//     } catch (error) {
//       alert(error.response?.data?.message || "Erreur lors du refus.");
//     } finally {
//       setActionEnCours(null);
//     }
//   };

//   // ==========================================
//   // RECHERCHE
//   // ==========================================

//   const correspondRecherche = (commande) => {
//     const terme = recherche.trim().toLowerCase();

//     if (!terme) return true;

//     const valeurs = [
//       commande._id,
//       commande.numeroCommande,
//       commande.client?.nom,
//       commande.client?.prenom,
//       commande.client?.username,
//       commande.client?.numero,
//       commande.client?.telephone,
//       commande.client?.adresse,
//       commande.statusCommande,
//       commande.livraison?.statut,
//       getNomLivreur(commande),
//       getTelephoneLivreur(commande),
//     ];

//     return valeurs.some((valeur) =>
//       String(valeur || "").toLowerCase().includes(terme)
//     );
//   };

//   const correspondStatut = (commande) => {
//     if (filtreStatut === "TOUS") return true;

//     return getStatut(commande) === filtreStatut;
//   };

//   const correspondDate = (commande, date) => {
//     if (!date) return true;

//     const dateCommande = new Date(
//       commande.livraison?.livreAt || commande.createdAt
//     );

//     if (Number.isNaN(dateCommande.getTime())) return false;

//     const annee = dateCommande.getFullYear();
//     const mois = String(dateCommande.getMonth() + 1).padStart(2, "0");
//     const jour = String(dateCommande.getDate()).padStart(2, "0");

//     return `${annee}-${mois}-${jour}` === date;
//   };

//   // ==========================================
//   // SÉPARATION DES COMMANDES
//   // ==========================================

//   const commandesLivreurs = useMemo(() => {
//     return commandes.filter((commande) => {
//       const livreur = commande.livraison?.livreurId;

//       const aUnLivreur = Boolean(livreur);

//       const estLivree =
//         commande.statusCommande === "DELIVERED" ||
//         commande.livraison?.statut === "DELIVERED";

//       return aUnLivreur && estLivree;
//     });
//   }, [commandes]);

//   const commandesAdmin = useMemo(() => {
//     return commandes.filter((commande) => {
//       const livreur = commande.livraison?.livreurId;

//       // Commandes sans livreur affecté.
//       return !livreur;
//     });
//   }, [commandes]);

//   // ==========================================
//   // GROUPEMENT JOUR / LIVREUR
//   // ==========================================

//   const groupesLivreurs = useMemo(() => {
//     const groupes = {};

//     commandesLivreurs.forEach((commande) => {
//       const dateLivraison =
//         commande.livraison?.livreAt || commande.updatedAt || commande.createdAt;

//       const date = new Date(dateLivraison);

//       if (Number.isNaN(date.getTime())) return;

//       const annee = date.getFullYear();
//       const mois = String(date.getMonth() + 1).padStart(2, "0");
//       const jour = String(date.getDate()).padStart(2, "0");

//       const cleJour = `${annee}-${mois}-${jour}`;
//       const idLivreur = getIdentifiantLivreur(commande);
//       const cle = `${cleJour}_${idLivreur}`;

//       if (!groupes[cle]) {
//         groupes[cle] = {
//           cle,
//           date: dateLivraison,
//           nom: getNomLivreur(commande),
//           telephone: getTelephoneLivreur(commande),
//           commandes: [],
//           total: 0,
//           colis: 0,
//         };
//       }

//       groupes[cle].commandes.push(commande);
//       groupes[cle].total += Number(commande.total || 0);
//       groupes[cle].colis += totalArticles(commande);
//     });

//     return Object.values(groupes).sort(
//       (a, b) => new Date(b.date) - new Date(a.date)
//     );
//   }, [commandesLivreurs]);

//   const groupesLivreursFiltres = groupesLivreurs
//     .map((groupe) => ({
//       ...groupe,
//       commandes: groupe.commandes.filter(
//         (commande) =>
//           correspondRecherche(commande) &&
//           correspondDate(commande, dateFiltre)
//       ),
//     }))
//     .map((groupe) => ({
//       ...groupe,
//       total: groupe.commandes.reduce(
//         (total, commande) => total + Number(commande.total || 0),
//         0
//       ),
//       colis: groupe.commandes.reduce(
//         (total, commande) => total + totalArticles(commande),
//         0
//       ),
//     }))
//     .filter((groupe) => groupe.commandes.length > 0);

//   const commandesAdminFiltrees = commandesAdmin.filter(
//     (commande) =>
//       correspondRecherche(commande) &&
//       correspondStatut(commande) &&
//       correspondDate(commande, dateFiltre)
//   );

//   const demandesFiltrees = demandes.filter((commande) =>
//     correspondRecherche(commande)
//   );

//   // ==========================================
//   // PAGINATION
//   // ==========================================

//   const totalPagesLivreurs = Math.max(
//     1,
//     Math.ceil(groupesLivreursFiltres.length / ELEMENTS_PAR_PAGE)
//   );

//   const totalPagesAdmin = Math.max(
//     1,
//     Math.ceil(commandesAdminFiltrees.length / ELEMENTS_PAR_PAGE)
//   );

//   const groupesLivreursPage = groupesLivreursFiltres.slice(
//     (pageLivreurs - 1) * ELEMENTS_PAR_PAGE,
//     pageLivreurs * ELEMENTS_PAR_PAGE
//   );

//   const commandesAdminPage = commandesAdminFiltrees.slice(
//     (pageAdmin - 1) * ELEMENTS_PAR_PAGE,
//     pageAdmin * ELEMENTS_PAR_PAGE
//   );

//   useEffect(() => {
//     setPageLivreurs(1);
//     setPageAdmin(1);
//   }, [recherche, filtreStatut, dateFiltre]);

//   // ==========================================
//   // STATISTIQUES
//   // ==========================================

//   const totalCommandes = commandes.length;

//   const totalLivreesLivreurs = commandesLivreurs.length;

//   const totalValeurLivreurs = commandesLivreurs.reduce(
//     (total, commande) => total + Number(commande.total || 0),
//     0
//   );

//   const totalEnAttente = commandes.filter(
//     (commande) => commande.statusCommande === "PENDING"
//   ).length;

//   const totalDemandes = demandes.length;

//   // ==========================================
//   // COMPOSANT CARTE COMMANDE
//   // ==========================================

//   const afficherCommande = (commande, origine) => {
//     const id = commande._id;
//     const statut = getStatut(commande);
//     const ouverte = Boolean(detailsOuverts[id]);

//     const estAnnulee = statut === "CANCELLED";
//     const estLivree = statut === "DELIVERED";

//     const livreurAffecte = Boolean(commande.livraison?.livreurId);

//     const paiementEnAttente = (commande.paiementsRecus || []).filter(
//       (p) => p.status === "PENDING"
//     );

//     const estEnCours = actionEnCours === id;

//     const commandeAnnulable =
//       !estAnnulee &&
//       !estLivree &&
//       statut !== "SHIPPED" &&
//       !livreurAffecte;

//     return (
//       <article className="ac-order" key={id}>
//         <div className="ac-order-top">
//           <div>
//             <div className="ac-order-number">
//               {commande.numeroCommande || id}
//             </div>

//             <div className="ac-muted">
//               ID : {id}
//             </div>

//             <div className="ac-muted">
//               Créée le {formatDate(commande.createdAt)}
//             </div>
//           </div>

//           <span style={statutStyle(statut)}>
//             {statutLabel(statut)}
//           </span>
//         </div>

//         <div className="ac-info-grid">
//           <div>
//             <span className="ac-label">Client</span>
//             <strong>
//               {commande.client?.prenom || ""}{" "}
//               {commande.client?.nom || commande.client?.username || "-"}
//             </strong>
//           </div>

//           <div>
//             <span className="ac-label">Téléphone</span>
//             <strong>
//               {commande.client?.numero ||
//                 commande.client?.telephone ||
//                 "-"}
//             </strong>
//           </div>

//           <div>
//             <span className="ac-label">Adresse</span>
//             <strong>
//               {commande.client?.adresse || "-"}
//             </strong>
//           </div>

//           <div>
//             <span className="ac-label">Ville / Pays</span>
//             <strong>
//               {[commande.client?.ville, commande.client?.pays]
//                 .filter(Boolean)
//                 .join(", ") || "-"}
//             </strong>
//           </div>

//           <div>
//             <span className="ac-label">Mode de paiement</span>
//             <strong>{commande.modePaiement || "-"}</strong>
//           </div>

//           <div>
//             <span className="ac-label">Nombre d'articles</span>
//             <strong>{totalArticles(commande)}</strong>
//           </div>

//           <div>
//             <span className="ac-label">Montant de la commande</span>
//             <strong className="ac-price">
//               {formatMontant(commande.total)}
//             </strong>
//           </div>

//           <div>
//             <span className="ac-label">Total payé confirmé</span>
//             <strong>
//               {formatMontant(totalPaye(commande))}
//             </strong>
//           </div>
//         </div>

//         {livreurAffecte && (
//           <div className="ac-driver-info">
//             <strong>🚴 Livreur : {getNomLivreur(commande)}</strong>
//             <span>{getTelephoneLivreur(commande)}</span>
//           </div>
//         )}

//         <div className="ac-stock">
//           <span>
//             Stock réservé :{" "}
//             <strong>{commande.stockReserve ? "Oui" : "Non"}</strong>
//           </span>

//           <span>
//             Stock restitué :{" "}
//             <strong>{commande.stockRestitue ? "Oui" : "Non"}</strong>
//           </span>
//         </div>

//         <div className="ac-actions">
//           {origine === "admin" &&
//             commande.statusCommande === "CONFIRMED" &&
//             !estAnnulee &&
//             !estLivree && (
//               <button
//                 className="ac-btn ac-blue"
//                 disabled={estEnCours}
//                 onClick={() => marquerCommeExpedie(id)}
//               >
//                 🚚 Mettre en livraison
//               </button>
//             )}

//           {origine === "admin" &&
//             statut === "SHIPPED" &&
//             !estAnnulee &&
//             !estLivree && (
//               <button
//                 className="ac-btn ac-green"
//                 disabled={estEnCours}
//                 onClick={() => marquerCommeLivre(id)}
//               >
//                 ✓ Marquer comme livrée
//               </button>
//             )}

//           {commandeAnnulable && origine === "admin" && (
//             <button
//               className="ac-btn ac-red"
//               disabled={estEnCours}
//               onClick={() => annulerCommande(id)}
//             >
//               ✕ Annuler
//             </button>
//           )}

//           <button
//             className="ac-btn ac-light"
//             onClick={() =>
//               setDetailsOuverts((prev) => ({
//                 ...prev,
//                 [id]: !prev[id],
//               }))
//             }
//           >
//             {ouverte ? "Masquer les détails" : "Voir les détails"}
//           </button>
//         </div>

//         {ouverte && (
//           <div className="ac-details">
//             <h4>🛍️ Articles de la commande</h4>

//             {commande.panier?.length > 0 ? (
//               <div className="ac-products">
//                 {commande.panier.map((item, index) => (
//                   <div className="ac-product" key={item._id || index}>
//                     <img
//                       src={
//                         item.image ||
//                         "https://via.placeholder.com/100?text=Produit"
//                       }
//                       alt={item.nom || "Produit"}
//                     />

//                     <div>
//                       <strong>{item.nom || "Produit"}</strong>
//                       <p>
//                         {formatMontant(item.prix)} × {item.quantite || 1}
//                       </p>
//                       <p>
//                         Couleur : {item.couleur || "-"} | Taille :{" "}
//                         {item.taille || "-"}
//                       </p>
//                       <strong>
//                         {formatMontant(
//                           Number(item.prix || 0) *
//                             Number(item.quantite || 0)
//                         )}
//                       </strong>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <p>Aucun article enregistré.</p>
//             )}

//             <h4>💳 Paiements reçus</h4>

//             {commande.paiementsRecus?.length > 0 ? (
//               commande.paiementsRecus.map((paiement) => (
//                 <div className="ac-payment" key={paiement._id}>
//                   <div>
//                     <strong>
//                       Étape {paiement.step || "-"} —{" "}
//                       {formatMontant(paiement.montantEnvoye)}
//                     </strong>

//                     <p>Statut : {paiement.status}</p>
//                     <p>Référence : {paiement.reference || "-"}</p>
//                     <p>Numéro : {paiement.numeroClient || "-"}</p>
//                     <p>Service : {paiement.service || "-"}</p>
//                     <p>Soumis le : {formatDate(paiement.submittedAt)}</p>

//                     {paiement.adminComment && (
//                       <p>Commentaire admin : {paiement.adminComment}</p>
//                     )}
//                   </div>

//                   {paiement.status === "PENDING" && (
//                     <div className="ac-payment-actions">
//                       <button
//                         className="ac-btn ac-green"
//                         disabled={actionEnCours === paiement._id}
//                         onClick={() =>
//                           validerPaiement(id, paiement._id)
//                         }
//                       >
//                         Confirmer
//                       </button>

//                       <button
//                         className="ac-btn ac-red"
//                         disabled={actionEnCours === paiement._id}
//                         onClick={() =>
//                           rejeterPaiement(id, paiement._id)
//                         }
//                       >
//                         Rejeter
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               ))
//             ) : (
//               <p>Aucun paiement reçu.</p>
//             )}

//             {commande.demandeAnnulation && (
//               <>
//                 <h4>⚠️ Demande de livraison impossible</h4>
//                 <div className="ac-payment">
//                   <p>
//                     Statut : {commande.demandeAnnulation.statut}
//                   </p>
//                   <p>Motif : {commande.demandeAnnulation.motif || "-"}</p>
//                   <p>
//                     Étape : {commande.demandeAnnulation.etape || "-"}
//                   </p>
//                   <p>
//                     Date : {formatDate(commande.demandeAnnulation.date)}
//                   </p>
//                   <p>
//                     Commentaire admin :{" "}
//                     {commande.demandeAnnulation.commentaireAdmin || "-"}
//                   </p>
//                 </div>
//               </>
//             )}
//           </div>
//         )}
//       </article>
//     );
//   };

//   // ==========================================
//   // RENDU
//   // ==========================================

//   return (
//     <div className="ac-page">
//       <style>{`
//         .ac-page {
//           min-height: 100vh;
//           padding: 24px;
//           background: #f4f6fa;
//           color: #172033;
//           font-family: Inter, Arial, sans-serif;
//           box-sizing: border-box;
//         }

//         .ac-page * { box-sizing: border-box; }

//         .ac-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           gap: 16px;
//           flex-wrap: wrap;
//           margin-bottom: 24px;
//         }

//         .ac-header h1 {
//           margin: 0 0 6px;
//           font-size: 27px;
//         }

//         .ac-muted {
//           color: #7b8495;
//           font-size: 12px;
//           margin-top: 5px;
//           overflow-wrap: anywhere;
//         }

//         .ac-stats {
//           display: grid;
//           grid-template-columns: repeat(4, minmax(0, 1fr));
//           gap: 14px;
//           margin-bottom: 24px;
//         }

//         .ac-stat {
//           background: white;
//           border: 1px solid #e8ebf1;
//           border-radius: 14px;
//           padding: 18px;
//           box-shadow: 0 3px 12px rgba(20,30,50,.035);
//         }

//         .ac-stat span {
//           display: block;
//           color: #788196;
//           font-size: 13px;
//           margin-bottom: 10px;
//         }

//         .ac-stat strong {
//           font-size: 23px;
//           overflow-wrap: anywhere;
//         }

//         .ac-toolbar {
//           display: flex;
//           gap: 12px;
//           flex-wrap: wrap;
//           margin-bottom: 20px;
//           background: white;
//           border: 1px solid #e8ebf1;
//           padding: 15px;
//           border-radius: 14px;
//         }

//         .ac-toolbar input,
//         .ac-toolbar select {
//           min-height: 43px;
//           border: 1px solid #dce1e9;
//           border-radius: 9px;
//           padding: 9px 12px;
//           font-size: 14px;
//           background: white;
//           color: #172033;
//         }

//         .ac-search {
//           flex: 1;
//           min-width: 220px;
//         }

//         .ac-tabs {
//           display: flex;
//           gap: 8px;
//           flex-wrap: wrap;
//           margin-bottom: 20px;
//         }

//         .ac-tab {
//           border: 1px solid #dce1e9;
//           background: white;
//           padding: 12px 16px;
//           border-radius: 10px;
//           cursor: pointer;
//           font-weight: 700;
//           color: #596477;
//         }

//         .ac-tab.active {
//           background: #172b4d;
//           border-color: #172b4d;
//           color: white;
//         }

//         .ac-section-title {
//           display: flex;
//           justify-content: space-between;
//           gap: 12px;
//           align-items: center;
//           flex-wrap: wrap;
//           margin: 20px 0 15px;
//         }

//         .ac-section-title h2 {
//           font-size: 20px;
//           margin: 0;
//         }

//         .ac-order,
//         .ac-group,
//         .ac-request {
//           background: white;
//           border: 1px solid #e6eaf0;
//           border-radius: 14px;
//           padding: 18px;
//           margin-bottom: 15px;
//           box-shadow: 0 3px 12px rgba(20,30,50,.035);
//           min-width: 0;
//         }

//         .ac-order-top {
//           display: flex;
//           justify-content: space-between;
//           gap: 12px;
//           align-items: flex-start;
//           flex-wrap: wrap;
//           margin-bottom: 18px;
//         }

//         .ac-order-number {
//           font-weight: 800;
//           font-size: 17px;
//           overflow-wrap: anywhere;
//         }

//         .ac-info-grid {
//           display: grid;
//           grid-template-columns: repeat(4, minmax(0, 1fr));
//           gap: 15px;
//         }

//         .ac-info-grid > div {
//           min-width: 0;
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//         }

//         .ac-label {
//           font-size: 11px;
//           text-transform: uppercase;
//           letter-spacing: .04em;
//           color: #8891a2;
//         }

//         .ac-info-grid strong {
//           font-size: 13px;
//           overflow-wrap: anywhere;
//         }

//         .ac-price { color: #087b54; }

//         .ac-driver-info {
//           display: flex;
//           justify-content: space-between;
//           flex-wrap: wrap;
//           gap: 8px;
//           background: #f0f6ff;
//           border-radius: 9px;
//           padding: 12px;
//           margin-top: 16px;
//           color: #24518a;
//           font-size: 13px;
//         }

//         .ac-stock {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 20px;
//           color: #687286;
//           font-size: 12px;
//           margin-top: 14px;
//         }

//         .ac-actions {
//           display: flex;
//           gap: 8px;
//           flex-wrap: wrap;
//           margin-top: 17px;
//         }

//         .ac-btn {
//           border: 0;
//           padding: 9px 13px;
//           border-radius: 8px;
//           font-size: 13px;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .ac-btn:disabled {
//           opacity: .55;
//           cursor: not-allowed;
//         }

//         .ac-blue { background: #2563eb; color: white; }
//         .ac-green { background: #12805c; color: white; }
//         .ac-red { background: #dc3545; color: white; }
//         .ac-light { background: #edf1f7; color: #354258; }

//         .ac-details {
//           border-top: 1px solid #e8ebf1;
//           margin-top: 18px;
//           padding-top: 15px;
//         }

//         .ac-details h4 {
//           margin: 17px 0 10px;
//           font-size: 15px;
//         }

//         .ac-products {
//           display: grid;
//           grid-template-columns: repeat(2, minmax(0, 1fr));
//           gap: 10px;
//         }

//         .ac-product {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           border: 1px solid #e8ebf1;
//           border-radius: 10px;
//           padding: 10px;
//           min-width: 0;
//         }

//         .ac-product img {
//           width: 75px;
//           height: 75px;
//           border-radius: 8px;
//           object-fit: cover;
//           flex-shrink: 0;
//         }

//         .ac-product p,
//         .ac-payment p {
//           margin: 5px 0;
//           font-size: 12px;
//           color: #697386;
//           overflow-wrap: anywhere;
//         }

//         .ac-payment {
//           border: 1px solid #e8ebf1;
//           padding: 12px;
//           border-radius: 9px;
//           margin-bottom: 9px;
//           display: flex;
//           justify-content: space-between;
//           gap: 15px;
//           flex-wrap: wrap;
//         }

//         .ac-payment-actions {
//           display: flex;
//           align-items: center;
//           gap: 7px;
//           flex-wrap: wrap;
//         }

//         .ac-group-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 10px;
//           margin-bottom: 14px;
//         }

//         .ac-group-header h3 { margin: 0; }

//         .ac-driver-card {
//           background: #f3f7fd;
//           border-radius: 10px;
//           padding: 14px;
//           margin-bottom: 12px;
//         }

//         .ac-driver-card strong { display: block; }

//         .ac-group-stats {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 10px;
//           margin-top: 13px;
//         }

//         .ac-group-stat {
//           background: white;
//           border: 1px solid #e6eaf0;
//           padding: 12px;
//           border-radius: 9px;
//         }

//         .ac-group-stat span {
//           display: block;
//           color: #778196;
//           font-size: 11px;
//           margin-bottom: 5px;
//         }

//         .ac-group-stat strong { font-size: 17px; }

//         .ac-request {
//           border-left: 4px solid #e5a000;
//         }

//         .ac-request h3 { margin: 0 0 10px; }

//         .ac-empty,
//         .ac-loading {
//           background: white;
//           border: 1px dashed #ccd3df;
//           border-radius: 12px;
//           padding: 30px;
//           text-align: center;
//           color: #788196;
//         }

//         .ac-pagination {
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           gap: 12px;
//           margin: 20px 0;
//         }

//         .ac-pagination button {
//           border: 1px solid #dce1e9;
//           background: white;
//           border-radius: 8px;
//           padding: 8px 13px;
//           cursor: pointer;
//         }

//         .ac-pagination button:disabled {
//           opacity: .4;
//           cursor: not-allowed;
//         }

//         @media (max-width: 900px) {
//           .ac-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
//           .ac-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
//         }

//         @media (max-width: 600px) {
//           .ac-page { padding: 13px; }
//           .ac-header h1 { font-size: 22px; }
//           .ac-stats { gap: 8px; }
//           .ac-stat { padding: 13px; }
//           .ac-stat strong { font-size: 18px; }
//           .ac-info-grid { grid-template-columns: 1fr 1fr; gap: 12px; }
//           .ac-products { grid-template-columns: 1fr; }
//           .ac-group-stats { grid-template-columns: 1fr; }
//           .ac-order, .ac-group, .ac-request { padding: 13px; }
//           .ac-toolbar { padding: 10px; }
//           .ac-toolbar input, .ac-toolbar select { width: 100%; }
//           .ac-search { min-width: 100%; }
//           .ac-tab { flex: 1; font-size: 12px; padding: 10px; }
//         }
//       `}</style>

//       {/* EN-TÊTE */}
//       <header className="ac-header">
//         <div>
//           <h1>Tableau de bord des commandes</h1>
//           <div className="ac-muted">
//             Gestion des livraisons, paiements et commandes
//           </div>
//         </div>

//         <button
//           className="ac-btn ac-blue"
//           onClick={actualiser}
//           disabled={chargement}
//         >
//           ↻ Actualiser
//         </button>
//       </header>

//       {/* STATISTIQUES GÉNÉRALES */}
//       <div className="ac-stats">
//         <div className="ac-stat">
//           <span>Total des commandes</span>
//           <strong>{totalCommandes}</strong>
//         </div>

//         <div className="ac-stat">
//           <span>Commandes livrées par livreurs</span>
//           <strong>{totalLivreesLivreurs}</strong>
//         </div>

//         <div className="ac-stat">
//           <span>Valeur des livraisons livreurs</span>
//           <strong>{formatMontant(totalValeurLivreurs)}</strong>
//         </div>

//         <div className="ac-stat">
//           <span>Demandes en attente</span>
//           <strong>{totalDemandes}</strong>
//         </div>
//       </div>

//       {/* DEMANDES DE LIVRAISON IMPOSSIBLE */}
//       <section>
//         <div
//           className="ac-section-title"
//           onClick={() => setDemandesOuvertes((v) => !v)}
//           style={{ cursor: "pointer" }}
//         >
//           <h2>
//             ⚠️ Signalements des livreurs ({totalDemandes})
//           </h2>

//           <button className="ac-btn ac-light">
//             {demandesOuvertes ? "Masquer" : "Afficher"}
//           </button>
//         </div>

//         {demandesOuvertes && (
//           <>
//             {demandesFiltrees.length === 0 ? (
//               <div className="ac-empty">
//                 Aucune demande de livraison impossible en attente.
//               </div>
//             ) : (
//               demandesFiltrees.map((commande) => (
//                 <div className="ac-request" key={commande._id}>
//                   <h3>
//                     Commande :{" "}
//                     {commande.numeroCommande || commande._id}
//                   </h3>

//                   <div className="ac-info-grid">
//                     <div>
//                       <span className="ac-label">Livreur</span>
//                       <strong>
//                         {commande.demandeAnnulation?.livreurId?.username ||
//                           "Livreur"}
//                       </strong>
//                     </div>

//                     <div>
//                       <span className="ac-label">Téléphone livreur</span>
//                       <strong>
//                         {commande.demandeAnnulation?.livreurId?.telephone ||
//                           "-"}
//                       </strong>
//                     </div>

//                     <div>
//                       <span className="ac-label">Étape du signalement</span>
//                       <strong>
//                         {commande.demandeAnnulation?.etape || "-"}
//                       </strong>
//                     </div>

//                     <div>
//                       <span className="ac-label">Date</span>
//                       <strong>
//                         {formatDate(commande.demandeAnnulation?.date)}
//                       </strong>
//                     </div>
//                   </div>

//                   <p>
//                     <strong>Motif :</strong>{" "}
//                     {commande.demandeAnnulation?.motif || "-"}
//                   </p>

//                   <p>
//                     <strong>Client :</strong>{" "}
//                     {commande.client?.prenom || ""}{" "}
//                     {commande.client?.nom || "-"}
//                   </p>

//                   <p>
//                     <strong>Montant :</strong>{" "}
//                     {formatMontant(commande.total)}
//                   </p>

//                   <div className="ac-actions">
//                     <button
//                       className="ac-btn ac-green"
//                       disabled={actionEnCours === commande._id}
//                       onClick={() => accepterDemande(commande._id)}
//                     >
//                       ✓ Accepter et annuler
//                     </button>

//                     <button
//                       className="ac-btn ac-red"
//                       disabled={actionEnCours === commande._id}
//                       onClick={() => refuserDemande(commande._id)}
//                     >
//                       ✕ Refuser et remettre en recherche
//                     </button>
//                   </div>
//                 </div>
//               ))
//             )}
//           </>
//         )}
//       </section>

//       {/* RECHERCHE */}
//       <div className="ac-toolbar">
//         <input
//           className="ac-search"
//           type="search"
//           placeholder="Rechercher par ID, numéro, client, téléphone, livreur..."
//           value={recherche}
//           onChange={(e) => setRecherche(e.target.value)}
//         />

//         <input
//           type="date"
//           value={dateFiltre}
//           onChange={(e) => setDateFiltre(e.target.value)}
//           title="Filtrer par date"
//         />

//         <select
//           value={filtreStatut}
//           onChange={(e) => setFiltreStatut(e.target.value)}
//         >
//           <option value="TOUS">Tous les statuts</option>
//           <option value="PENDING">En attente</option>
//           <option value="PARTIALLY_PAID">Partiellement payé</option>
//           <option value="CONFIRMED">Confirmée</option>
//           <option value="SHIPPED">En livraison admin</option>
//           <option value="DELIVERED">Livrée</option>
//           <option value="CANCELLED">Annulée</option>
//         </select>
//       </div>

//       {/* ONGLETS */}
//       <div className="ac-tabs">
//         <button
//           className={`ac-tab ${section === "livreurs" ? "active" : ""}`}
//           onClick={() => setSection("livreurs")}
//         >
//           🚴 Livraisons des livreurs
//         </button>

//         <button
//           className={`ac-tab ${section === "admin" ? "active" : ""}`}
//           onClick={() => setSection("admin")}
//         >
//           🏪 Commandes gérées par l'admin
//         </button>
//       </div>

//       {chargement ? (
//         <div className="ac-loading">
//           Chargement des commandes...
//         </div>
//       ) : (
//         <>
//           {/* ================================== */}
//           {/* SECTION 1 : LIVREURS */}
//           {/* ================================== */}

//           {section === "livreurs" && (
//             <section>
//               <div className="ac-section-title">
//                 <h2>Livraisons effectuées par les livreurs</h2>
//                 <span className="ac-muted">
//                   {groupesLivreursFiltres.length} groupe(s) jour / livreur
//                 </span>
//               </div>

//               {groupesLivreursPage.length === 0 ? (
//                 <div className="ac-empty">
//                   Aucune livraison effectuée par un livreur pour ces critères.
//                 </div>
//               ) : (
//                 groupesLivreursPage.map((groupe) => (
//                   <div className="ac-group" key={groupe.cle}>
//                     <div className="ac-group-header">
//                       <h3>
//                         📅 {formatJour(groupe.date)}
//                       </h3>

//                       <button
//                         className="ac-btn ac-light"
//                         onClick={() =>
//                           setLivreursOuverts((prev) => ({
//                             ...prev,
//                             [groupe.cle]: !prev[groupe.cle],
//                           }))
//                         }
//                       >
//                         {livreursOuverts[groupe.cle]
//                           ? "Masquer les commandes"
//                           : `Voir les ${groupe.commandes.length} commandes`}
//                       </button>
//                     </div>

//                     <div className="ac-driver-card">
//                       <strong>🚴 {groupe.nom}</strong>
//                       <span className="ac-muted">
//                         Téléphone : {groupe.telephone}
//                       </span>

//                       <div className="ac-group-stats">
//                         <div className="ac-group-stat">
//                           <span>Commandes livrées</span>
//                           <strong>{groupe.commandes.length}</strong>
//                         </div>

//                         <div className="ac-group-stat">
//                           <span>Articles / colis</span>
//                           <strong>{groupe.colis}</strong>
//                         </div>

//                         <div className="ac-group-stat">
//                           <span>Valeur totale des commandes</span>
//                           <strong className="ac-price">
//                             {formatMontant(groupe.total)}
//                           </strong>
//                         </div>
//                       </div>
//                     </div>

//                     {livreursOuverts[groupe.cle] && (
//                       <div>
//                         {groupe.commandes.map((commande) =>
//                           afficherCommande(commande, "livreur")
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 ))
//               )}

//               {totalPagesLivreurs > 1 && (
//                 <div className="ac-pagination">
//                   <button
//                     disabled={pageLivreurs === 1}
//                     onClick={() => setPageLivreurs((p) => p - 1)}
//                   >
//                     Précédent
//                   </button>

//                   <span>
//                     Page {pageLivreurs} / {totalPagesLivreurs}
//                   </span>

//                   <button
//                     disabled={pageLivreurs === totalPagesLivreurs}
//                     onClick={() => setPageLivreurs((p) => p + 1)}
//                   >
//                     Suivant
//                   </button>
//                 </div>
//               )}
//             </section>
//           )}

//           {/* ================================== */}
//           {/* SECTION 2 : COMMANDES ADMIN */}
//           {/* ================================== */}

//           {section === "admin" && (
//             <section>
//               <div className="ac-section-title">
//                 <h2>Commandes gérées directement par l'administration</h2>

//                 <span className="ac-muted">
//                   {commandesAdminFiltrees.length} commande(s)
//                 </span>
//               </div>

//               {commandesAdminPage.length === 0 ? (
//                 <div className="ac-empty">
//                   Aucune commande ne correspond à cette recherche.
//                 </div>
//               ) : (
//                 commandesAdminPage.map((commande) =>
//                   afficherCommande(commande, "admin")
//                 )
//               )}

//               {totalPagesAdmin > 1 && (
//                 <div className="ac-pagination">
//                   <button
//                     disabled={pageAdmin === 1}
//                     onClick={() => setPageAdmin((p) => p - 1)}
//                   >
//                     Précédent
//                   </button>

//                   <span>
//                     Page {pageAdmin} / {totalPagesAdmin}
//                   </span>

//                   <button
//                     disabled={pageAdmin === totalPagesAdmin}
//                     onClick={() => setPageAdmin((p) => p + 1)}
//                   >
//                     Suivant
//                   </button>
//                 </div>
//               )}
//             </section>
//           )}
//         </>
//       )}
//     </div>
//   );
// };

// export default AdminCommandes;


import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

const AdminCommandes = () => {
  const API_URL = import.meta.env.VITE_API_URL;

  const [commandes, setCommandes] = useState([]);
  const [demandes, setDemandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [actionEnCours, setActionEnCours] = useState(null);

  const [section, setSection] = useState("livreurs");
  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("TOUS");
  const [dateFiltre, setDateFiltre] = useState("");

  const [detailsOuverts, setDetailsOuverts] = useState({});
  const [livreursOuverts, setLivreursOuverts] = useState({});
  const [demandesOuvertes, setDemandesOuvertes] = useState(true);

  const [pageLivreurs, setPageLivreurs] = useState(1);
  const [pageAdmin, setPageAdmin] = useState(1);

  const ELEMENTS_PAR_PAGE = 10;

  // ==========================================
  // AUTHENTIFICATION
  // ==========================================

  const getAdminHeaders = useCallback(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      throw new Error("Session administrateur expirée.");
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  }, []);

  // ==========================================
  // FORMATAGE
  // ==========================================

  const formatMontant = (montant) =>
    `${Number(montant || 0).toLocaleString("fr-FR")} FCFA`;

  const formatDate = (date) => {
    if (!date) return "-";

    const d = new Date(date);

    if (Number.isNaN(d.getTime())) return "-";

    return d.toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatJour = (date) => {
    if (!date) return "Date inconnue";

    const d = new Date(date);

    if (Number.isNaN(d.getTime())) return "Date inconnue";

    return d.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getStatut = (commande) => {
    if (commande.statusCommande === "CANCELLED") return "CANCELLED";

    if (
      commande.statusCommande === "DELIVERED" ||
      commande.livraison?.statut === "DELIVERED"
    ) {
      return "DELIVERED";
    }

    if (commande.livraison?.statut === "IN_DELIVERY") return "IN_DELIVERY";

    if (commande.statusCommande === "SHIPPED") return "SHIPPED";

    return commande.statusCommande || "INCONNU";
  };

  const statutLabel = (statut) => {
    const labels = {
      PENDING: "En attente",
      PARTIALLY_PAID: "Partiellement payé",
      PAID: "Payé",
      CONFIRMED: "Confirmée",
      SHIPPED: "En livraison (admin)",
      IN_DELIVERY: "En livraison (livreur)",
      DELIVERED: "Livrée",
      CANCELLED: "Annulée",
      SEARCHING: "Recherche livreur",
      ACCEPTED: "Acceptée par livreur",
      PICKING_UP: "Récupération",
      NOT_STARTED: "Non démarrée",
      REQUESTED: "Demandée",
    };

    return labels[statut] || statut;
  };

  const statutStyle = (statut) => {
    const couleurs = {
      PENDING: ["#fff3cd", "#856404"],
      PARTIALLY_PAID: ["#cff4fc", "#055160"],
      PAID: ["#d1e7dd", "#0f5132"],
      CONFIRMED: ["#cfe2ff", "#084298"],
      SHIPPED: ["#dbeafe", "#1d4ed8"],
      IN_DELIVERY: ["#dbeafe", "#1d4ed8"],
      DELIVERED: ["#d1e7dd", "#0f5132"],
      CANCELLED: ["#f8d7da", "#842029"],
      SEARCHING: ["#fff3cd", "#856404"],
      ACCEPTED: ["#cff4fc", "#055160"],
      PICKING_UP: ["#cff4fc", "#055160"],
    };

    const [background, color] = couleurs[statut] || ["#eee", "#444"];

    return {
      background,
      color,
      padding: "5px 10px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: 700,
      display: "inline-block",
    };
  };

  const getNomLivreur = (commande) => {
    const livreur = commande.livraison?.livreurId;

    if (livreur && typeof livreur === "object") {
      return livreur.username || livreur.nom || "Livreur sans nom";
    }

    return "Livreur non identifié";
  };

  const getTelephoneLivreur = (commande) => {
    const livreur = commande.livraison?.livreurId;

    if (livreur && typeof livreur === "object") {
      return livreur.telephone || livreur.numero || "-";
    }

    return "-";
  };

  const getIdentifiantLivreur = (commande) => {
    const livreur = commande.livraison?.livreurId;

    if (!livreur) return "inconnu";

    if (typeof livreur === "object") {
      return livreur._id || livreur.id || "inconnu";
    }

    return livreur;
  };

  const totalArticles = (commande) =>
    (commande.panier || []).reduce(
      (total, item) => total + Number(item.quantite || 0),
      0
    );

  const totalPaye = (commande) =>
    (commande.paiementsRecus || [])
      .filter((p) => p.status === "CONFIRMED")
      .reduce(
        (total, p) => total + Number(p.montantEnvoye || 0),
        0
      );

  // ==========================================
  // CHARGEMENT DES COMMANDES
  // ==========================================

  const fetchCommandes = useCallback(async () => {
    try {
      setChargement(true);

      const headers = getAdminHeaders();
      const limite = 100;

      // Charger toutes les pages pour que les statistiques
      // et la recherche portent sur toutes les commandes.
      const premiereReponse = await axios.get(
        `${API_URL}/api/admin/commandes?page=1&limit=${limite}`,
        { headers }
      );

      let toutesLesCommandes = premiereReponse.data.commandes || [];
      const nombrePages = premiereReponse.data.pages || 1;

      for (let p = 2; p <= nombrePages; p++) {
        const reponse = await axios.get(
          `${API_URL}/api/admin/commandes?page=${p}&limit=${limite}`,
          { headers }
        );

        toutesLesCommandes = [
          ...toutesLesCommandes,
          ...(reponse.data.commandes || []),
        ];
      }

      setCommandes(toutesLesCommandes);
    } catch (error) {
      console.error("Chargement commandes :", error);

      alert(
        error.response?.data?.message ||
          error.message ||
          "Impossible de charger les commandes."
      );
    } finally {
      setChargement(false);
    }
  }, [API_URL, getAdminHeaders]);

  // ==========================================
  // CHARGEMENT DES DEMANDES DES LIVREURS
  // ==========================================

  const fetchDemandes = useCallback(async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/admin/commandes/demandes-annulation`,
        {
          headers: getAdminHeaders(),
        }
      );

      setDemandes(response.data.demandes || []);
    } catch (error) {
      console.error("Chargement demandes :", error);

      // On conserve la liste déjà affichée.
    }
  }, [API_URL, getAdminHeaders]);

  const actualiser = async () => {
    await Promise.all([fetchCommandes(), fetchDemandes()]);
  };

  useEffect(() => {
    actualiser();
  }, [fetchCommandes, fetchDemandes]);

  // Vérifie les nouveaux signalements toutes les 20 secondes,
  // sans recharger toute la page.
  useEffect(() => {
    const minuteur = setInterval(fetchDemandes, 20000);

    return () => clearInterval(minuteur);
  }, [fetchDemandes]);

  // ==========================================
  // ACTIONS ADMIN
  // ==========================================

  const marquerCommeExpedie = async (id) => {
    if (!window.confirm("Mettre cette commande en livraison ?")) return;

    try {
      setActionEnCours(id);

      await axios.put(
        `${API_URL}/api/admin/commandes/${id}/ship`,
        {},
        { headers: getAdminHeaders() }
      );

      alert("Commande mise en livraison.");
      await fetchCommandes();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de l'expédition.");
    } finally {
      setActionEnCours(null);
    }
  };

  const marquerCommeLivre = async (id) => {
    if (!window.confirm("Confirmer que cette commande est livrée ?")) return;

    try {
      setActionEnCours(id);

      await axios.put(
        `${API_URL}/api/admin/commandes/${id}/livrer`,
        {},
        { headers: getAdminHeaders() }
      );

      alert("Commande marquée comme livrée.");
      await fetchCommandes();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de la livraison.");
    } finally {
      setActionEnCours(null);
    }
  };

  const annulerCommande = async (id) => {
    const raison = window.prompt(
      "Motif de l'annulation (facultatif) :"
    );

    if (raison === null) return;

    if (!window.confirm(
      "Confirmer l'annulation ? Le stock réservé sera restitué si nécessaire."
    )) {
      return;
    }

    try {
      setActionEnCours(id);

      await axios.put(
        `${API_URL}/api/admin/commandes/${id}/annuler`,
        { raison },
        { headers: getAdminHeaders() }
      );

      alert("Commande annulée.");
      await actualiser();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de l'annulation.");
    } finally {
      setActionEnCours(null);
    }
  };

  const validerPaiement = async (commandeId, paiementRecuId) => {
    if (!window.confirm("Confirmer la réception de ce paiement ?")) return;

    const adminComment = window.prompt("Commentaire (facultatif) :");

    if (adminComment === null) return;

    try {
      setActionEnCours(paiementRecuId);

      await axios.put(
        `${API_URL}/api/admin/commandes/${commandeId}/valider-paiement`,
        { paiementRecuId, adminComment },
        { headers: getAdminHeaders() }
      );

      alert("Paiement confirmé.");
      await fetchCommandes();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur de validation.");
    } finally {
      setActionEnCours(null);
    }
  };

  const rejeterPaiement = async (commandeId, paiementRecuId) => {
    const adminComment = window.prompt("Motif du rejet du paiement :");

    if (adminComment === null) return;

    if (!adminComment.trim()) {
      alert("Veuillez préciser le motif du rejet.");
      return;
    }

    if (!window.confirm("Confirmer le rejet de ce paiement ?")) return;

    try {
      setActionEnCours(paiementRecuId);

      await axios.put(
        `${API_URL}/api/admin/commandes/${commandeId}/rejeter-paiement`,
        { paiementRecuId, adminComment },
        { headers: getAdminHeaders() }
      );

      alert("Paiement rejeté.");
      await fetchCommandes();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors du rejet.");
    } finally {
      setActionEnCours(null);
    }
  };

  // Accepter = annuler la commande et restituer le stock.
  const accepterDemande = async (commandeId) => {
    const raison = window.prompt(
      "Motif ou commentaire de l'administrateur :"
    );

    if (raison === null) return;

    if (
      !window.confirm(
        "Accepter le signalement et annuler définitivement cette commande ?"
      )
    ) {
      return;
    }

    try {
      setActionEnCours(commandeId);

      await axios.put(
        `${API_URL}/api/admin/commandes/${commandeId}/annuler`,
        { raison },
        { headers: getAdminHeaders() }
      );

      alert("Demande acceptée. Commande annulée.");
      await actualiser();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors de l'acceptation.");
    } finally {
      setActionEnCours(null);
    }
  };

  const refuserDemande = async (commandeId) => {
    const commentaireAdmin = window.prompt(
      "Pourquoi refusez-vous cette demande ?"
    );

    if (commentaireAdmin === null) return;

    if (!commentaireAdmin.trim()) {
      alert("Veuillez préciser le motif du refus.");
      return;
    }

    if (
      !window.confirm(
        "Refuser la demande et remettre la commande à disposition des livreurs ?"
      )
    ) {
      return;
    }

    try {
      setActionEnCours(commandeId);

      await axios.put(
        `${API_URL}/api/admin/commandes/${commandeId}/refuser-annulation`,
        { commentaireAdmin },
        { headers: getAdminHeaders() }
      );

      alert("Demande refusée. Commande remise à disposition.");
      await actualiser();
    } catch (error) {
      alert(error.response?.data?.message || "Erreur lors du refus.");
    } finally {
      setActionEnCours(null);
    }
  };

  // ==========================================
  // RECHERCHE
  // ==========================================

  const correspondRecherche = (commande) => {
    const terme = recherche.trim().toLowerCase();

    if (!terme) return true;

    const valeurs = [
      commande._id,
      commande.numeroCommande,
      commande.client?.nom,
      commande.client?.prenom,
      commande.client?.username,
      commande.client?.numero,
      commande.client?.telephone,
      commande.client?.adresse,
      commande.statusCommande,
      commande.livraison?.statut,
      getNomLivreur(commande),
      getTelephoneLivreur(commande),
      commande.demandeAnnulation?.livreurId?.username,
      commande.demandeAnnulation?.livreurId?.telephone,
    ];

    return valeurs.some((valeur) =>
      String(valeur || "").toLowerCase().includes(terme)
    );
  };

  const correspondStatut = (commande) => {
    if (filtreStatut === "TOUS") return true;

    return getStatut(commande) === filtreStatut;
  };

  const correspondDate = (commande, date) => {
    if (!date) return true;

    const dateCommande = new Date(
      commande.livraison?.livreAt || commande.createdAt
    );

    if (Number.isNaN(dateCommande.getTime())) return false;

    const annee = dateCommande.getFullYear();
    const mois = String(dateCommande.getMonth() + 1).padStart(2, "0");
    const jour = String(dateCommande.getDate()).padStart(2, "0");

    return `${annee}-${mois}-${jour}` === date;
  };

  // ==========================================
  // SÉPARATION DES COMMANDES
  // ==========================================

  const commandesLivreurs = useMemo(() => {
    return commandes.filter((commande) => {
      const livreur = commande.livraison?.livreurId;

      const aUnLivreur = Boolean(livreur);

      const estLivree =
        commande.statusCommande === "DELIVERED" ||
        commande.livraison?.statut === "DELIVERED";

      return aUnLivreur && estLivree;
    });
  }, [commandes]);

  const commandesAdmin = useMemo(() => {
    return commandes.filter((commande) => {
      const livreur = commande.livraison?.livreurId;

      // Commandes sans livreur affecté.
      return !livreur;
    });
  }, [commandes]);

  const commandesEnCours = commandes.filter(
    (commande) =>
      Boolean(commande.livraison?.livreurId) &&
      !["DELIVERED", "CANCELLED"].includes(getStatut(commande)),
  );

  // ==========================================
  // GROUPEMENT JOUR / LIVREUR
  // ==========================================

  const groupesLivreurs = useMemo(() => {
    const groupes = {};

    commandesLivreurs.forEach((commande) => {
      const dateLivraison =
        commande.livraison?.livreAt || commande.updatedAt || commande.createdAt;

      const date = new Date(dateLivraison);

      if (Number.isNaN(date.getTime())) return;

      const annee = date.getFullYear();
      const mois = String(date.getMonth() + 1).padStart(2, "0");
      const jour = String(date.getDate()).padStart(2, "0");

      const cleJour = `${annee}-${mois}-${jour}`;
      const idLivreur = getIdentifiantLivreur(commande);
      const cle = `${cleJour}_${idLivreur}`;

      if (!groupes[cle]) {
        groupes[cle] = {
          cle,
          date: dateLivraison,
          nom: getNomLivreur(commande),
          telephone: getTelephoneLivreur(commande),
          commandes: [],
          total: 0,
          colis: 0,
        };
      }

      groupes[cle].commandes.push(commande);
      groupes[cle].total += Number(commande.total || 0);
      groupes[cle].colis += totalArticles(commande);
    });

    return Object.values(groupes).sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
  }, [commandesLivreurs]);

  const groupesLivreursFiltres = groupesLivreurs
    .map((groupe) => ({
      ...groupe,
      commandes: groupe.commandes.filter(
        (commande) =>
          correspondRecherche(commande) &&
          correspondDate(commande, dateFiltre)
      ),
    }))
    .map((groupe) => ({
      ...groupe,
      total: groupe.commandes.reduce(
        (total, commande) => total + Number(commande.total || 0),
        0
      ),
      colis: groupe.commandes.reduce(
        (total, commande) => total + totalArticles(commande),
        0
      ),
    }))
    .filter((groupe) => groupe.commandes.length > 0);

  const commandesAdminFiltrees = commandesAdmin.filter(
    (commande) =>
      correspondRecherche(commande) &&
      correspondStatut(commande) &&
      correspondDate(commande, dateFiltre)
  );

  const commandesEnCoursFiltrees = commandesEnCours.filter(
    (commande) =>
      correspondRecherche(commande) &&
      correspondStatut(commande) &&
      correspondDate(commande, dateFiltre)
  );

  const demandesFiltrees = demandes.filter((commande) =>
    correspondRecherche(commande)
  );

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPagesLivreurs = Math.max(
    1,
    Math.ceil(groupesLivreursFiltres.length / ELEMENTS_PAR_PAGE)
  );

  const totalPagesAdmin = Math.max(
    1,
    Math.ceil(commandesAdminFiltrees.length / ELEMENTS_PAR_PAGE)
  );

  const groupesLivreursPage = groupesLivreursFiltres.slice(
    (pageLivreurs - 1) * ELEMENTS_PAR_PAGE,
    pageLivreurs * ELEMENTS_PAR_PAGE
  );

  const commandesAdminPage = commandesAdminFiltrees.slice(
    (pageAdmin - 1) * ELEMENTS_PAR_PAGE,
    pageAdmin * ELEMENTS_PAR_PAGE
  );

  useEffect(() => {
    setPageLivreurs(1);
    setPageAdmin(1);
  }, [recherche, filtreStatut, dateFiltre]);

  // ==========================================
  // STATISTIQUES
  // ==========================================

  const totalCommandes = commandes.length;

  const totalLivreesLivreurs = commandesLivreurs.length;

  const totalValeurLivreurs = commandesLivreurs.reduce(
    (total, commande) => total + Number(commande.total || 0),
    0
  );

  const totalEnAttente = commandes.filter(
    (commande) => commande.statusCommande === "PENDING"
  ).length;

  const totalDemandes = demandes.length;

  // ==========================================
  // COMPOSANT CARTE COMMANDE
  // ==========================================

  const afficherCommande = (commande, origine) => {
    const id = commande._id;
    const statut = getStatut(commande);
    const ouverte = Boolean(detailsOuverts[id]);

    const estAnnulee = statut === "CANCELLED";
    const estLivree = statut === "DELIVERED";

    const livreurAffecte = Boolean(commande.livraison?.livreurId);

    const paiementEnAttente = (commande.paiementsRecus || []).filter(
      (p) => p.status === "PENDING"
    );

    const estEnCours = actionEnCours === id;

    // Tant qu'un signalement attend une réponse, l'admin doit
    // d'abord l'accepter ou le refuser.
    const signalementEnAttente =
      commande.demandeAnnulation?.statut === "PENDING" ||
      demandes.some((demande) => demande._id === id);

    const commandeAnnulable =
      !signalementEnAttente &&
      !estAnnulee &&
      !estLivree &&
      statut !== "SHIPPED" &&
      !livreurAffecte;

    return (
      <article className="ac-order" key={id}>
        <div className="ac-order-top">
          <div>
            <div className="ac-order-number">
              {commande.numeroCommande || id}
            </div>

            <div className="ac-muted">
              ID : {id}
            </div>

            <div className="ac-muted">
              Créée le {formatDate(commande.createdAt)}
            </div>
          </div>

          <span style={statutStyle(statut)}>
            {statutLabel(statut)}
          </span>
        </div>

        <div className="ac-info-grid">
          <div>
            <span className="ac-label">Client</span>
            <strong>
              {commande.client?.prenom || ""}{" "}
              {commande.client?.nom || commande.client?.username || "-"}
            </strong>
          </div>

          <div>
            <span className="ac-label">Téléphone</span>
            <strong>
              {commande.client?.numero ||
                commande.client?.telephone ||
                "-"}
            </strong>
          </div>

          <div>
            <span className="ac-label">Adresse</span>
            <strong>
              {commande.client?.adresse || "-"}
            </strong>
          </div>

          <div>
            <span className="ac-label">Ville / Pays</span>
            <strong>
              {[commande.client?.ville, commande.client?.pays]
                .filter(Boolean)
                .join(", ") || "-"}
            </strong>
          </div>

          <div>
            <span className="ac-label">Mode de paiement</span>
            <strong>{commande.modePaiement || "-"}</strong>
          </div>

          <div>
            <span className="ac-label">Nombre d'articles</span>
            <strong>{totalArticles(commande)}</strong>
          </div>

          <div>
            <span className="ac-label">Montant de la commande</span>
            <strong className="ac-price">
              {formatMontant(commande.total)}
            </strong>
          </div>

          <div>
            <span className="ac-label">Total payé confirmé</span>
            <strong>
              {formatMontant(totalPaye(commande))}
            </strong>
          </div>
        </div>

        {livreurAffecte && (
          <div className="ac-driver-info">
            <strong>🚴 Livreur : {getNomLivreur(commande)}</strong>
            <span>{getTelephoneLivreur(commande)}</span>
            {origine === "encours" && (
              <span>{statutLabel(commande.livraison?.statut)}</span>
            )}
          </div>
        )}

        <div className="ac-stock">
          <span>
            Stock réservé :{" "}
            <strong>{commande.stockReserve ? "Oui" : "Non"}</strong>
          </span>

          <span>
            Stock restitué :{" "}
            <strong>{commande.stockRestitue ? "Oui" : "Non"}</strong>
          </span>
        </div>

        <div className="ac-actions">
          {signalementEnAttente && (
            <span className="ac-muted">
              ⚠️ Signalement à traiter en haut de la page
            </span>
          )}

          {origine === "admin" &&
            !signalementEnAttente &&
            commande.statusCommande === "CONFIRMED" &&
            !estAnnulee &&
            !estLivree && (
              <button
                className="ac-btn ac-blue"
                disabled={estEnCours}
                onClick={() => marquerCommeExpedie(id)}
              >
                🚚 Mettre en livraison
              </button>
            )}

          {origine === "admin" &&
            statut === "SHIPPED" &&
            !estAnnulee &&
            !estLivree && (
              <button
                className="ac-btn ac-green"
                disabled={estEnCours}
                onClick={() => marquerCommeLivre(id)}
              >
                ✓ Marquer comme livrée
              </button>
            )}

          {commandeAnnulable && origine === "admin" && (
            <button
              className="ac-btn ac-red"
              disabled={estEnCours}
              onClick={() => annulerCommande(id)}
            >
              ✕ Annuler
            </button>
          )}

          <button
            className="ac-btn ac-light"
            onClick={() =>
              setDetailsOuverts((prev) => ({
                ...prev,
                [id]: !prev[id],
              }))
            }
          >
            {ouverte ? "Masquer les détails" : "Voir les détails"}
          </button>
        </div>

        {ouverte && (
          <div className="ac-details">
            <h4>🛍️ Articles de la commande</h4>

            {commande.panier?.length > 0 ? (
              <div className="ac-products">
                {commande.panier.map((item, index) => (
                  <div className="ac-product" key={item._id || index}>
                    <img
                      src={
                        item.image ||
                        "https://via.placeholder.com/100?text=Produit"
                      }
                      alt={item.nom || "Produit"}
                    />

                    <div>
                      <strong>{item.nom || "Produit"}</strong>
                      <p>
                        {formatMontant(item.prix)} × {item.quantite || 1}
                      </p>
                      <p>
                        Couleur : {item.couleur || "-"} | Taille :{" "}
                        {item.taille || "-"}
                      </p>
                      <strong>
                        {formatMontant(
                          Number(item.prix || 0) *
                            Number(item.quantite || 0)
                        )}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Aucun article enregistré.</p>
            )}

            <h4>💳 Paiements reçus</h4>

            {commande.paiementsRecus?.length > 0 ? (
              commande.paiementsRecus.map((paiement) => (
                <div className="ac-payment" key={paiement._id}>
                  <div>
                    <strong>
                      Étape {paiement.step || "-"} —{" "}
                      {formatMontant(paiement.montantEnvoye)}
                    </strong>

                    <p>Statut : {paiement.status}</p>
                    <p>Référence : {paiement.reference || "-"}</p>
                    <p>Numéro : {paiement.numeroClient || "-"}</p>
                    <p>Service : {paiement.service || "-"}</p>
                    <p>Soumis le : {formatDate(paiement.submittedAt)}</p>

                    {paiement.adminComment && (
                      <p>Commentaire admin : {paiement.adminComment}</p>
                    )}
                  </div>

                  {paiement.status === "PENDING" && (
                    <div className="ac-payment-actions">
                      <button
                        className="ac-btn ac-green"
                        disabled={actionEnCours === paiement._id}
                        onClick={() =>
                          validerPaiement(id, paiement._id)
                        }
                      >
                        Confirmer
                      </button>

                      <button
                        className="ac-btn ac-red"
                        disabled={actionEnCours === paiement._id}
                        onClick={() =>
                          rejeterPaiement(id, paiement._id)
                        }
                      >
                        Rejeter
                      </button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p>Aucun paiement reçu.</p>
            )}

            {commande.demandeAnnulation?.statut &&
              commande.demandeAnnulation.statut !== "NONE" && (
              <>
                <h4>⚠️ Demande de livraison impossible</h4>
                <div className="ac-payment">
                  <p>
                    Statut : {commande.demandeAnnulation.statut}
                  </p>
                  <p>Motif : {commande.demandeAnnulation.motif || "-"}</p>
                  <p>
                    Étape :{" "}
                    {statutLabel(commande.demandeAnnulation.etape) || "-"}
                  </p>
                  <p>
                    Date : {formatDate(commande.demandeAnnulation.date)}
                  </p>
                  <p>
                    Commentaire admin :{" "}
                    {commande.demandeAnnulation.commentaireAdmin || "-"}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </article>
    );
  };

  // ==========================================
  // RENDU
  // ==========================================

  return (
    <div className="ac-page">
      <style>{`
        .ac-page {
          min-height: 100vh;
          padding: 24px;
          background: #f4f6fa;
          color: #172033;
          font-family: Inter, Arial, sans-serif;
          box-sizing: border-box;
        }

        .ac-page * { box-sizing: border-box; }

        .ac-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .ac-header h1 {
          margin: 0 0 6px;
          font-size: 27px;
        }

        .ac-muted {
          color: #7b8495;
          font-size: 12px;
          margin-top: 5px;
          overflow-wrap: anywhere;
        }

        .ac-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 24px;
        }

        .ac-stat {
          background: white;
          border: 1px solid #e8ebf1;
          border-radius: 14px;
          padding: 18px;
          box-shadow: 0 3px 12px rgba(20,30,50,.035);
        }

        .ac-stat span {
          display: block;
          color: #788196;
          font-size: 13px;
          margin-bottom: 10px;
        }

        .ac-stat strong {
          font-size: 23px;
          overflow-wrap: anywhere;
        }

        .ac-toolbar {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 20px;
          background: white;
          border: 1px solid #e8ebf1;
          padding: 15px;
          border-radius: 14px;
        }

        .ac-toolbar input,
        .ac-toolbar select {
          min-height: 43px;
          border: 1px solid #dce1e9;
          border-radius: 9px;
          padding: 9px 12px;
          font-size: 14px;
          background: white;
          color: #172033;
        }

        .ac-search {
          flex: 1;
          min-width: 220px;
        }

        .ac-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .ac-tab {
          border: 1px solid #dce1e9;
          background: white;
          padding: 12px 16px;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 700;
          color: #596477;
        }

        .ac-tab.active {
          background: #172b4d;
          border-color: #172b4d;
          color: white;
        }

        .ac-section-title {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
          margin: 20px 0 15px;
        }

        .ac-section-title h2 {
          font-size: 20px;
          margin: 0;
        }

        .ac-order,
        .ac-group,
        .ac-request {
          background: white;
          border: 1px solid #e6eaf0;
          border-radius: 14px;
          padding: 18px;
          margin-bottom: 15px;
          box-shadow: 0 3px 12px rgba(20,30,50,.035);
          min-width: 0;
        }

        .ac-order-top {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: flex-start;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .ac-order-number {
          font-weight: 800;
          font-size: 17px;
          overflow-wrap: anywhere;
        }

        .ac-info-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
        }

        .ac-info-grid > div {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .ac-label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .04em;
          color: #8891a2;
        }

        .ac-info-grid strong {
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .ac-price { color: #087b54; }

        .ac-driver-info {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
          background: #f0f6ff;
          border-radius: 9px;
          padding: 12px;
          margin-top: 16px;
          color: #24518a;
          font-size: 13px;
        }

        .ac-stock {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          color: #687286;
          font-size: 12px;
          margin-top: 14px;
        }

        .ac-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-top: 17px;
        }

        .ac-btn {
          border: 0;
          padding: 9px 13px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .ac-btn:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .ac-blue { background: #2563eb; color: white; }
        .ac-green { background: #12805c; color: white; }
        .ac-red { background: #dc3545; color: white; }
        .ac-light { background: #edf1f7; color: #354258; }

        .ac-details {
          border-top: 1px solid #e8ebf1;
          margin-top: 18px;
          padding-top: 15px;
        }

        .ac-details h4 {
          margin: 17px 0 10px;
          font-size: 15px;
        }

        .ac-products {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .ac-product {
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid #e8ebf1;
          border-radius: 10px;
          padding: 10px;
          min-width: 0;
        }

        .ac-product img {
          width: 75px;
          height: 75px;
          border-radius: 8px;
          object-fit: cover;
          flex-shrink: 0;
        }

        .ac-product p,
        .ac-payment p {
          margin: 5px 0;
          font-size: 12px;
          color: #697386;
          overflow-wrap: anywhere;
        }

        .ac-payment {
          border: 1px solid #e8ebf1;
          padding: 12px;
          border-radius: 9px;
          margin-bottom: 9px;
          display: flex;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
        }

        .ac-payment-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .ac-group-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 14px;
        }

        .ac-group-header h3 { margin: 0; }

        .ac-driver-card {
          background: #f3f7fd;
          border-radius: 10px;
          padding: 14px;
          margin-bottom: 12px;
        }

        .ac-driver-card strong { display: block; }

        .ac-group-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-top: 13px;
        }

        .ac-group-stat {
          background: white;
          border: 1px solid #e6eaf0;
          padding: 12px;
          border-radius: 9px;
        }

        .ac-group-stat span {
          display: block;
          color: #778196;
          font-size: 11px;
          margin-bottom: 5px;
        }

        .ac-group-stat strong { font-size: 17px; }

        .ac-request {
          border-left: 4px solid #e5a000;
        }

        .ac-request h3 { margin: 0 0 10px; }

        .ac-empty,
        .ac-loading {
          background: white;
          border: 1px dashed #ccd3df;
          border-radius: 12px;
          padding: 30px;
          text-align: center;
          color: #788196;
        }

        .ac-pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 20px 0;
        }

        .ac-pagination button {
          border: 1px solid #dce1e9;
          background: white;
          border-radius: 8px;
          padding: 8px 13px;
          cursor: pointer;
        }

        .ac-pagination button:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        @media (max-width: 900px) {
          .ac-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .ac-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }

        @media (max-width: 600px) {
          .ac-page { padding: 13px; }
          .ac-header h1 { font-size: 22px; }
          .ac-stats { gap: 8px; }
          .ac-stat { padding: 13px; }
          .ac-stat strong { font-size: 18px; }
          .ac-info-grid { grid-template-columns: 1fr 1fr; gap: 12px; }
          .ac-products { grid-template-columns: 1fr; }
          .ac-group-stats { grid-template-columns: 1fr; }
          .ac-order, .ac-group, .ac-request { padding: 13px; }
          .ac-toolbar { padding: 10px; }
          .ac-toolbar input, .ac-toolbar select { width: 100%; }
          .ac-search { min-width: 100%; }
          .ac-tab { flex: 1; font-size: 12px; padding: 10px; }
        }
      `}</style>

      {/* EN-TÊTE */}
      <header className="ac-header">
        <div>
          <h1>Tableau de bord des commandes</h1>
          <div className="ac-muted">
            Gestion des livraisons, paiements et commandes
          </div>
        </div>

        <button
          className="ac-btn ac-blue"
          onClick={actualiser}
          disabled={chargement}
        >
          ↻ Actualiser
        </button>
      </header>

      {/* STATISTIQUES GÉNÉRALES */}
      <div className="ac-stats">
        <div className="ac-stat">
          <span>Total des commandes</span>
          <strong>{totalCommandes}</strong>
        </div>

        <div className="ac-stat">
          <span>Commandes livrées par livreurs</span>
          <strong>{totalLivreesLivreurs}</strong>
        </div>

        <div className="ac-stat">
          <span>Valeur des livraisons livreurs</span>
          <strong>{formatMontant(totalValeurLivreurs)}</strong>
        </div>

        <div className="ac-stat">
          <span>Demandes en attente</span>
          <strong>{totalDemandes}</strong>
        </div>
      </div>

      {/* DEMANDES DE LIVRAISON IMPOSSIBLE */}
      <section>
        <div
          className="ac-section-title"
          onClick={() => setDemandesOuvertes((v) => !v)}
          style={{ cursor: "pointer" }}
        >
          <h2>
            ⚠️ Signalements des livreurs ({totalDemandes})
          </h2>

          <button className="ac-btn ac-light">
            {demandesOuvertes ? "Masquer" : "Afficher"}
          </button>
        </div>

        {demandesOuvertes && (
          <>
            {demandesFiltrees.length === 0 ? (
              <div className="ac-empty">
                Aucune demande de livraison impossible en attente.
              </div>
            ) : (
              demandesFiltrees.map((commande) => (
                <div className="ac-request" key={commande._id}>
                  <h3>
                    Commande :{" "}
                    {commande.numeroCommande || commande._id}
                  </h3>

                  <div className="ac-info-grid">
                    <div>
                      <span className="ac-label">Livreur</span>
                      <strong>
                        {commande.demandeAnnulation?.livreurId?.username ||
                          "Livreur"}
                      </strong>
                    </div>

                    <div>
                      <span className="ac-label">Téléphone livreur</span>
                      <strong>
                        {commande.demandeAnnulation?.livreurId?.telephone ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span className="ac-label">Étape du signalement</span>
                      <strong>
                        {statutLabel(commande.demandeAnnulation?.etape) || "-"}
                      </strong>
                    </div>

                    <div>
                      <span className="ac-label">Date</span>
                      <strong>
                        {formatDate(commande.demandeAnnulation?.date)}
                      </strong>
                    </div>
                  </div>

                  <p>
                    <strong>Motif :</strong>{" "}
                    {commande.demandeAnnulation?.motif || "-"}
                  </p>

                  <p>
                    <strong>Client :</strong>{" "}
                    {commande.client?.prenom || ""}{" "}
                    {commande.client?.nom || "-"}
                  </p>

                  <p>
                    <strong>Montant :</strong>{" "}
                    {formatMontant(commande.total)}
                  </p>

                  <div className="ac-actions">
                    <button
                      className="ac-btn ac-green"
                      disabled={actionEnCours === commande._id}
                      onClick={() => accepterDemande(commande._id)}
                    >
                      ✓ Accepter et annuler
                    </button>

                    <button
                      className="ac-btn ac-red"
                      disabled={actionEnCours === commande._id}
                      onClick={() => refuserDemande(commande._id)}
                    >
                      ✕ Refuser et remettre en recherche
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </section>

      {/* RECHERCHE */}
      <div className="ac-toolbar">
        <input
          className="ac-search"
          type="search"
          placeholder="Rechercher par ID, numéro, client, téléphone, livreur..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />

        <input
          type="date"
          value={dateFiltre}
          onChange={(e) => setDateFiltre(e.target.value)}
          title="Filtrer par date"
        />

        <select
          value={filtreStatut}
          onChange={(e) => setFiltreStatut(e.target.value)}
        >
          <option value="TOUS">Tous les statuts</option>
          <option value="PENDING">En attente</option>
          <option value="PARTIALLY_PAID">Partiellement payé</option>
          <option value="CONFIRMED">Confirmée</option>
          <option value="SHIPPED">En livraison admin</option>
          <option value="DELIVERED">Livrée</option>
          <option value="CANCELLED">Annulée</option>
        </select>
      </div>

      {/* ONGLETS */}
      <div className="ac-tabs">
        <button
          className={`ac-tab ${section === "livreurs" ? "active" : ""}`}
          onClick={() => setSection("livreurs")}
        >
          🚴 Livraisons des livreurs
        </button>

        <button
          className={`ac-tab ${section === "encours" ? "active" : ""}`}
          onClick={() => setSection("encours")}
        >
          ⏳ Courses en cours ({commandesEnCours.length})
        </button>

        <button
          className={`ac-tab ${section === "admin" ? "active" : ""}`}
          onClick={() => setSection("admin")}
        >
          🏪 Commandes gérées par l'admin
        </button>
      </div>

      {chargement ? (
        <div className="ac-loading">
          Chargement des commandes...
        </div>
      ) : (
        <>
          {/* ================================== */}
          {/* SECTION 1 : LIVREURS */}
          {/* ================================== */}

          {section === "livreurs" && (
            <section>
              <div className="ac-section-title">
                <h2>Livraisons effectuées par les livreurs</h2>
                <span className="ac-muted">
                  {groupesLivreursFiltres.length} groupe(s) jour / livreur
                </span>
              </div>

              {groupesLivreursPage.length === 0 ? (
                <div className="ac-empty">
                  Aucune livraison effectuée par un livreur pour ces critères.
                </div>
              ) : (
                groupesLivreursPage.map((groupe) => (
                  <div className="ac-group" key={groupe.cle}>
                    <div className="ac-group-header">
                      <h3>
                        📅 {formatJour(groupe.date)}
                      </h3>

                      <button
                        className="ac-btn ac-light"
                        onClick={() =>
                          setLivreursOuverts((prev) => ({
                            ...prev,
                            [groupe.cle]: !prev[groupe.cle],
                          }))
                        }
                      >
                        {livreursOuverts[groupe.cle]
                          ? "Masquer les commandes"
                          : `Voir les ${groupe.commandes.length} commandes`}
                      </button>
                    </div>

                    <div className="ac-driver-card">
                      <strong>🚴 {groupe.nom}</strong>
                      <span className="ac-muted">
                        Téléphone : {groupe.telephone}
                      </span>

                      <div className="ac-group-stats">
                        <div className="ac-group-stat">
                          <span>Commandes livrées</span>
                          <strong>{groupe.commandes.length}</strong>
                        </div>

                        <div className="ac-group-stat">
                          <span>Articles / colis</span>
                          <strong>{groupe.colis}</strong>
                        </div>

                        <div className="ac-group-stat">
                          <span>Valeur totale des commandes</span>
                          <strong className="ac-price">
                            {formatMontant(groupe.total)}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {livreursOuverts[groupe.cle] && (
                      <div>
                        {groupe.commandes.map((commande) =>
                          afficherCommande(commande, "livreur")
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              {totalPagesLivreurs > 1 && (
                <div className="ac-pagination">
                  <button
                    disabled={pageLivreurs === 1}
                    onClick={() => setPageLivreurs((p) => p - 1)}
                  >
                    Précédent
                  </button>

                  <span>
                    Page {pageLivreurs} / {totalPagesLivreurs}
                  </span>

                  <button
                    disabled={pageLivreurs === totalPagesLivreurs}
                    onClick={() => setPageLivreurs((p) => p + 1)}
                  >
                    Suivant
                  </button>
                </div>
              )}
            </section>
          )}

          {section === "encours" && (
            <section>
              <div className="ac-section-title">
                <h2>Courses en cours chez les livreurs</h2>
                <span className="ac-muted">
                  {commandesEnCoursFiltrees.length} commande(s)
                </span>
              </div>

              {commandesEnCoursFiltrees.length === 0 ? (
                <div className="ac-empty">Aucune course en cours.</div>
              ) : (
                commandesEnCoursFiltrees.map((commande) =>
                  afficherCommande(commande, "encours")
                )
              )}
            </section>
          )}

          {/* ================================== */}
          {/* SECTION 2 : COMMANDES ADMIN */}
          {/* ================================== */}

          {section === "admin" && (
            <section>
              <div className="ac-section-title">
                <h2>Commandes gérées directement par l'administration</h2>

                <span className="ac-muted">
                  {commandesAdminFiltrees.length} commande(s)
                </span>
              </div>

              {commandesAdminPage.length === 0 ? (
                <div className="ac-empty">
                  Aucune commande ne correspond à cette recherche.
                </div>
              ) : (
                commandesAdminPage.map((commande) =>
                  afficherCommande(commande, "admin")
                )
              )}

              {totalPagesAdmin > 1 && (
                <div className="ac-pagination">
                  <button
                    disabled={pageAdmin === 1}
                    onClick={() => setPageAdmin((p) => p - 1)}
                  >
                    Précédent
                  </button>

                  <span>
                    Page {pageAdmin} / {totalPagesAdmin}
                  </span>

                  <button
                    disabled={pageAdmin === totalPagesAdmin}
                    onClick={() => setPageAdmin((p) => p + 1)}
                  >
                    Suivant
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default AdminCommandes;