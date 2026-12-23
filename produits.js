/* ==========================================================================
   MARIE JOLIE : LE SEUL FICHIER À MODIFIER AU QUOTIDIEN
   --------------------------------------------------------------------------
   - Changer un prix      : modifier le nombre après  prix:   (4.5 = 4,50 €)
   - Article vendu        : ajouter  vendu: true,  dans l'article
   - Article de retour    : retirer  vendu: true,
   - Ajouter un article   : copier un bloc { ... }, puis changer les textes
                            (voir README.md pour les photos)
   ========================================================================== */

/* Où arrivent les commandes.
   Laisser "" si l'on ne veut pas proposer ce moyen : le bouton disparaît.   */
const BOUTIQUE = {
  sumup: "https://mariejolie.sumupstore.com", // paiement par carte
  whatsapp: "",   // exemple : "33612345678" (33 puis le numéro sans le 0)
  email: "",      // exemple : "bonjour@exemple.fr"
  instagram: "",  // exemple : "marie.joliiee"
};

const FAMILLES = {
  chouchou: "Chouchous",
  lunettes: "Étuis à lunettes",
  ecole: "Trousses d’école",
  toilette: "Trousses de toilette",
};

const PRODUITS = [
  /* ----- Trousses de toilette ------------------------------------------- */
  {
    ref: "trousse-de-toilette-aurora",
    nom: "Trousse de toilette Aurora",
    famille: "toilette",
    prix: 15,
    photos: 3,
    tissu: "Éventails bleus et dorés",
    description: "Tissu à éventails bleus et dorés, doublure vert sauge, fermeture éclair et anse blanches.",
  },
  {
    ref: "cube-camilla",
    nom: "Cube Camilla",
    famille: "toilette",
    prix: 12,
    photos: 3,
    tissu: "Fleurs violettes et corail",
    description: "Trousse en forme de cube, tissu fleuri violet et corail, anse rose sur le côté.",
  },
  {
    ref: "cube-jenna",
    nom: "Cube Jenna",
    famille: "toilette",
    prix: 12,
    photos: 2,
    tissu: "Motif géométrique noir et blanc",
    description: "Trousse en forme de cube, motif géométrique noir et blanc, fermeture éclair dorée.",
  },

  /* ----- Trousses d'école ------------------------------------------------ */
  {
    ref: "trousse-decole-ella",
    nom: "Trousse d’école Ella",
    famille: "ecole",
    prix: 9,
    photos: 2,
    tissu: "Carreaux verts et blancs",
    description: "Tissu à carreaux verts et blancs, doublure blanche, fermeture éclair avec petit pendant.",
  },
  {
    ref: "trousse-decole-pauline",
    nom: "Trousse d’école Pauline",
    famille: "ecole",
    prix: 9,
    photos: 3,
    tissu: "Liberty rose",
    description: "Petites fleurs liberty roses, fermeture éclair dorée et nœud rouge.",
  },
  {
    ref: "trousse-decole-nora",
    nom: "Trousse d’école Nora",
    famille: "ecole",
    prix: 9,
    photos: 3,
    tissu: "Grandes fleurs vieux rose",
    description: "Grandes fleurs vieux rose sur fond clair, doublure rose, fermeture éclair blanche.",
  },
  {
    ref: "trousse-decole-elsa",
    nom: "Trousse d’école Elsa",
    famille: "ecole",
    prix: 9,
    photos: 2,
    tissu: "Noir à pois blancs",
    description: "Tissu noir à pois blancs, doublure bleue, fermeture éclair avec petit pendant.",
  },
  {
    ref: "trousse-decole-anastasia",
    nom: "Trousse d’école Anastasia",
    famille: "ecole",
    prix: 9,
    photos: 3,
    tissu: "Velours brun, doublure à pois",
    description: "Extérieur brun côtelé, doublure et nœud à petits pois blancs.",
  },

  /* ----- Étuis à lunettes ------------------------------------------------ */
  {
    ref: "etui-a-lunettes-agathe",
    nom: "Étui à lunettes Agathe",
    famille: "lunettes",
    prix: 5,
    photos: 2,
    tissu: "Liberty rose pâle",
    description: "Tissu liberty rose pâle, doublure framboise.",
  },
  {
    ref: "etui-a-lunettes-ambre",
    nom: "Étui à lunettes Ambre",
    famille: "lunettes",
    prix: 5,
    photos: 2,
    tissu: "Bleu marine à pois blancs",
    description: "Tissu bleu marine à pois blancs, doublure blanche.",
  },
  {
    ref: "etui-a-lunettes-lila",
    nom: "Étui à lunettes Lila",
    famille: "lunettes",
    prix: 5,
    photos: 2,
    tissu: "Rayures grises et blanches",
    description: "Tissu à rayures grises et blanches, doublure blanche.",
  },
  {
    ref: "etui-a-lunettes-lisa",
    nom: "Étui à lunettes Lisa",
    famille: "lunettes",
    prix: 5,
    photos: 2,
    tissu: "Noir à petits pois",
    description: "Tissu noir à petits pois blancs, doublure vert anis.",
  },
  {
    ref: "etui-a-lunettes-lise",
    nom: "Étui à lunettes Lise",
    famille: "lunettes",
    prix: 5,
    photos: 2,
    tissu: "Petits cœurs rouges",
    description: "Tissu blanc à petits cœurs rouges, doublure blanche.",
  },

  /* ----- Chouchous ------------------------------------------------------- */
  {
    ref: "chouchou-bianca",
    nom: "Chouchou Bianca",
    famille: "chouchou",
    prix: 4.5,
    photos: 2,
    tissu: "Noir à pois blancs",
    description: "Chouchou noir à pois blancs.",
  },
  {
    ref: "chouchou-emy",
    nom: "Chouchou Emy",
    famille: "chouchou",
    prix: 4.5,
    photos: 1,
    tissu: "Brun à fleurs jaunes",
    description: "Chouchou brun à petites fleurs jaunes et arabesques blanches.",
  },
  {
    ref: "chouchou-lucie",
    nom: "Chouchou Lucie",
    famille: "chouchou",
    prix: 5,
    /* Cet article existe en deux tailles, chacune avec son prix. */
    tailles: [
      { nom: "Grand", prix: 5, photo: 1 },
      { nom: "Petit", prix: 4.5, photo: 2 },
    ],
    photos: 2,
    tissu: "Bleu marine à pois blancs",
    description: "Chouchou bleu marine à pois blancs, en grand ou en petit.",
  },
  {
    ref: "chouchou-elise",
    nom: "Chouchou Élise",
    famille: "chouchou",
    prix: 4.5,
    photos: 1,
    tissu: "Fuchsia à pois",
    description: "Chouchou rose fuchsia à pois.",
  },
  {
    ref: "chouchou-clementine",
    nom: "Chouchou Clémentine",
    famille: "chouchou",
    prix: 4.5,
    photos: 1,
    tissu: "Liberty rose et bleu",
    description: "Chouchou liberty à petites fleurs roses et bleues.",
  },
  {
    ref: "chouchou-vaia",
    nom: "Chouchou Vaia",
    famille: "chouchou",
    prix: 4.5,
    photos: 1,
    tissu: "Uni vert tilleul",
    description: "Chouchou uni, vert tilleul.",
  },
  {
    ref: "chouchou-lilou",
    nom: "Chouchou Lilou",
    famille: "chouchou",
    prix: 4.5,
    photos: 1,
    tissu: "Liberty rouge et blanc",
    description: "Chouchou liberty à petites fleurs rouges sur fond blanc.",
  },
  {
    ref: "chouchou-lea",
    nom: "Chouchou Léa",
    famille: "chouchou",
    prix: 4.5,
    photos: 1,
    tissu: "Léopard",
    description: "Chouchou imprimé léopard.",
  },
  {
    ref: "chouchou-isabel",
    nom: "Chouchou Isabel",
    famille: "chouchou",
    prix: 4.5,
    photos: 1,
    tissu: "Grands motifs orange et blancs",
    description: "Chouchou à grands motifs colorés, orange et blancs.",
  },
];
