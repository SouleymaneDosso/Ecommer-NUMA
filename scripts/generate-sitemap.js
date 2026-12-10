
import { mkdir, writeFile } from "node:fs/promises";

const SITEMAP_URL =
  "https://ecommerce-backend-1-apfg.onrender.com/sitemap.xml";

async function generateSitemap() {
  console.log("Récupération du sitemap NUMA depuis Render...");

  const response = await fetch(SITEMAP_URL);

  if (!response.ok) {
    throw new Error(`Erreur Render : ${response.status}`);
  }

  const xml = await response.text();

  if (!xml.includes("<urlset") || !xml.includes("/produit/")) {
    throw new Error("Le sitemap reçu est incomplet.");
  }

  await mkdir("dist", { recursive: true });
  await writeFile("dist/sitemap.xml", xml, "utf8");

  console.log("Sitemap NUMA généré avec succès !");
}

generateSitemap().catch((error) => {
  console.error(error);
  process.exit(1);
});
