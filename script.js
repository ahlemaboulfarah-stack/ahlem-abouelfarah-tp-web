// ---------- 1. Menu hamburger ----------
const boutonMenu = document.getElementById("bouton-menu");
const menu = document.getElementById("menu");

function changerMenu(ouvert) {
  menu.classList.toggle("ouvert", ouvert);
  // aria-expanded informe les lecteurs d'écran et sert aussi au CSS (croix)
  boutonMenu.setAttribute("aria-expanded", ouvert);
  boutonMenu.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
}

boutonMenu.addEventListener("click", () => {
  changerMenu(!menu.classList.contains("ouvert"));
});

// Le menu se referme quand on choisit une rubrique
menu.addEventListener("click", (evenement) => {
  if (evenement.target.tagName === "A") {
    changerMenu(false);
  }
});

// La touche Échap ferme aussi le menu
document.addEventListener("keydown", (evenement) => {
  if (evenement.key === "Escape" && menu.classList.contains("ouvert")) {
    changerMenu(false);
    boutonMenu.focus();
  }
});

// ---------- 2. Vitrine : le produit choisi change tout le site ----------
const animationsReduites = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// La clé (ramen, matcha...) sert aussi au nom de l'image et à la classe CSS du thème
const PRODUITS = {
  ramen: {
    nom: "Ramen miso", japonais: "ラーメン", type: "plat", prix: 24, eclat: "ciboule",
    slogan: "Chaud, profond, généreux",
    description: "Un bouillon miso mijoté douze heures, du poulet grillé, un œuf mariné et une feuille de nori.",
  },
  nigiri: {
    nom: "Nigiri saumon", japonais: "寿司", type: "plat", prix: 28, eclat: "feuille",
    slogan: "Net, fondant, précis",
    description: "Du riz tiède pressé à la main et une tranche de saumon coupée au dernier moment.",
  },
  maki: {
    nom: "Maki yozora", japonais: "巻き", type: "plat", prix: 18, eclat: "ciboule",
    slogan: "Croquant, frais, roulé serré",
    description: "Saumon, avocat et concombre enveloppés dans une feuille de nori grillée.",
  },
  gyoza: {
    nom: "Gyoza au poulet", japonais: "餃子", type: "plat", prix: 15, eclat: "ciboule",
    slogan: "Doré dessous, tendre dessus",
    description: "Des raviolis plissés à la main, saisis à la poêle et servis avec une sauce au gingembre.",
  },
  matcha: {
    nom: "Matcha latte glacé", japonais: "抹茶", type: "boisson", prix: 9, eclat: "feuille",
    slogan: "Vert, crémeux, réveillé",
    description: "Du matcha fouetté au bambou, versé sur du lait froid et des glaçons.",
  },
  sakura: {
    nom: "Soda sakura", japonais: "桜", type: "boisson", prix: 8.5, eclat: "petale",
    slogan: "Fleuri, pétillant, léger",
    description: "Un sirop de fleur de cerisier, du citron et une eau très pétillante.",
  },
  yuzu: {
    nom: "Thé glacé yuzu", japonais: "柚子", type: "boisson", prix: 8, eclat: "citron",
    slogan: "Acidulé, solaire, glacé",
    description: "Un thé vert infusé à froid avec du yuzu, un agrume japonais très parfumé.",
  },
  hojicha: {
    nom: "Hojicha aux perles", japonais: "焙じ茶", type: "boisson", prix: 10, eclat: "perle",
    slogan: "Torréfié, rond, gourmand",
    description: "Un thé grillé au goût de noisette, du lait et des perles de tapioca.",
  },
};

const DUREE_ROTATION = 350; // en millisecondes, pour chaque moitié du mouvement
const REGARD_MAXIMUM = 24; // en degrés

const vitrine = document.getElementById("accueil");
const plateau = document.getElementById("plateau");
const imageProduit = document.getElementById("produit-image");
const eclats = document.querySelectorAll(".eclat");
const vignettes = document.querySelectorAll("[data-produit]");
const formulaireProduit = document.getElementById("formulaire-produit");
const zoneQuantite = document.getElementById("quantite");

let produitActif = "sakura"; // le produit affiché dans index.html au départ
let quantite = 1;

// 24 -> « 24,000 DT » (le dinar a trois décimales)
function formaterPrix(prix) {
  return prix.toLocaleString("fr-FR", { minimumFractionDigits: 3 }) + " DT";
}

function afficherProduit(cle) {
  const produit = PRODUITS[cle];
  produitActif = cle;

  document.body.className = "theme-" + cle; // change toutes les couleurs du site
  document.getElementById("mot-japonais").textContent = produit.japonais;
  document.getElementById("produit-nom").textContent = produit.nom;
  document.getElementById("produit-slogan").textContent = produit.slogan;
  document.getElementById("produit-description").textContent = produit.description;
  document.getElementById("produit-prix").textContent = formaterPrix(produit.prix);

  vignettes.forEach((vignette) => {
    vignette.setAttribute("aria-pressed", vignette.dataset.produit === cle);
  });

  // On montre « Piquant » pour un plat et « Sucre » pour une boisson
  formulaireProduit.reset();
  formulaireProduit.querySelectorAll("[data-type]").forEach((groupe) => {
    groupe.hidden = groupe.dataset.type !== produit.type;
  });
  changerQuantite(1);
  tournerProduit(cle);
}

function changerImages(cle) {
  imageProduit.src = "images/" + cle + ".svg";
  imageProduit.alt = PRODUITS[cle].nom;
  eclats.forEach((eclat) => {
    eclat.src = "images/eclat-" + PRODUITS[cle].eclat + ".svg";
  });
}

// L'ancien produit pivote jusqu'à être vu de profil, puis le nouveau finit le tour
function tournerProduit(cle) {
  if (animationsReduites) {
    changerImages(cle);
    return;
  }
  const depart = [
    { transform: "rotateY(0deg) scale(1)" },
    { transform: "rotateY(90deg) scale(0.7)" },
  ];
  const arrivee = [
    { transform: "rotateY(-90deg) scale(0.7)" },
    { transform: "rotateY(0deg) scale(1)" },
  ];

  imageProduit.animate(depart, { duration: DUREE_ROTATION, easing: "ease-in" }).onfinish = () => {
    // Si le visiteur a déjà cliqué sur un autre produit, on ignore celui-ci
    if (cle === produitActif) {
      changerImages(cle);
      imageProduit.animate(arrivee, { duration: DUREE_ROTATION * 2, easing: "cubic-bezier(0.2, 1.4, 0.4, 1)" });
    }
  };
}

vignettes.forEach((vignette) => {
  vignette.addEventListener("click", () => {
    if (vignette.dataset.produit !== produitActif) {
      afficherProduit(vignette.dataset.produit);
    }
  });
});

// Le plateau tourne légèrement selon la position de la souris
if (!animationsReduites) {
  vitrine.addEventListener("pointermove", (evenement) => {
    const x = evenement.clientX / window.innerWidth - 0.5; // de -0.5 à 0.5
    const y = evenement.clientY / window.innerHeight - 0.5;
    plateau.style.setProperty("--regard-x", -y * REGARD_MAXIMUM + "deg");
    plateau.style.setProperty("--regard-y", x * REGARD_MAXIMUM + "deg");
  });
}

// ---------- 3. Composer un produit ----------
// Les choix cochés, sans ceux du groupe caché
function lireChoix() {
  const coches = [...formulaireProduit.querySelectorAll("input:checked")];
  return coches.filter((choix) => !choix.closest("fieldset").hidden);
}

function calculerPrixProduit() {
  const supplements = lireChoix().reduce((somme, choix) => somme + Number(choix.dataset.supplement), 0);
  return (PRODUITS[produitActif].prix + supplements) * quantite;
}

function changerQuantite(nouvelleQuantite) {
  quantite = Math.min(Math.max(nouvelleQuantite, 1), 9); // entre 1 et 9
  zoneQuantite.textContent = quantite;
  afficherTotalProduit();
}

function afficherTotalProduit() {
  document.getElementById("total-produit").textContent = formaterPrix(calculerPrixProduit());
}

document.getElementById("bouton-moins").addEventListener("click", () => changerQuantite(quantite - 1));
document.getElementById("bouton-plus").addEventListener("click", () => changerQuantite(quantite + 1));
formulaireProduit.addEventListener("change", afficherTotalProduit);

formulaireProduit.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  // Par exemple : « taille L, sucre 50 %, Perles de tapioca »
  const details = lireChoix().map((choix) =>
    choix.name === "supplement" ? choix.value : choix.name + " " + choix.value
  );
  ajouterCommande(PRODUITS[produitActif].nom, details.join(", "), quantite, calculerPrixProduit());
});

// ---------- 4. Commande ----------
const DUREE_NOTIFICATION = 2500;
const listeCommande = document.getElementById("liste-commande");
const totalCommande = document.getElementById("total-commande");
const notification = document.getElementById("notification");

let commande = []; // chaque ligne : { nom, details, quantite, prix }
let minuterieNotification = null;

function ajouterCommande(nom, details, nombre, prix) {
  commande.push({ nom: nom, details: details, quantite: nombre, prix: prix });
  afficherCommande();
  notifier(nom + " ajouté à votre commande");
}

function calculerTotalCommande() {
  return commande.reduce((somme, ligne) => somme + ligne.prix, 0);
}

function creerLigneCommande(ligne) {
  const element = document.createElement("li");
  const texte = document.createElement("span");
  const details = document.createElement("small");
  const prix = document.createElement("span");
  const bouton = document.createElement("button");

  texte.textContent = ligne.quantite + " × " + ligne.nom;
  details.textContent = ligne.details;
  texte.append(details);
  prix.textContent = formaterPrix(ligne.prix);
  bouton.type = "button";
  bouton.textContent = "Retirer";
  bouton.setAttribute("aria-label", "Retirer " + ligne.nom);
  bouton.addEventListener("click", () => {
    commande = commande.filter((autre) => autre !== ligne);
    afficherCommande();
  });

  element.append(texte, prix, bouton);
  return element;
}

function afficherCommande() {
  listeCommande.replaceChildren(...commande.map(creerLigneCommande));
  document.getElementById("commande-vide").hidden = commande.length > 0;
  totalCommande.hidden = commande.length === 0;
  totalCommande.textContent = "Total : " + formaterPrix(calculerTotalCommande());
  document.getElementById("nombre-articles").textContent = commande.reduce(
    (somme, ligne) => somme + ligne.quantite, 0
  );
}

function notifier(texte) {
  notification.textContent = texte;
  notification.classList.add("visible");
  clearTimeout(minuterieNotification); // repart de zéro si un message est déjà affiché
  minuterieNotification = setTimeout(() => notification.classList.remove("visible"), DUREE_NOTIFICATION);
}

// Boutons « Ajouter » de la carte
document.querySelectorAll("[data-nom]").forEach((bouton) => {
  bouton.addEventListener("click", () => {
    ajouterCommande(bouton.dataset.nom, "", 1, Number(bouton.dataset.prix));
  });
});

// ---------- 5. Formulaire de réservation ----------
const LUNDI = 1; // getDay() renvoie 0 pour dimanche, 1 pour lundi, etc.
const PERSONNES_MAX = 12;

const formulaire = document.getElementById("formulaire-reservation");
const champNom = document.getElementById("nom");
const champDate = document.getElementById("date");
const champPersonnes = document.getElementById("personnes");
const confirmation = document.getElementById("confirmation");

// Chaque fonction renvoie le texte de l'erreur, ou "" si tout va bien
function verifierNom(nom) {
  return nom.length < 2 ? "Entrez votre nom (2 caractères minimum)." : "";
}

function verifierDate(texteDate) {
  if (texteDate === "") {
    return "Choisissez une date.";
  }

  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0); // on compare les jours, pas les heures
  const dateChoisie = new Date(texteDate + "T00:00");

  if (dateChoisie < aujourdhui) {
    return "Cette date est passée. Choisissez une date à venir.";
  }
  if (dateChoisie.getDay() === LUNDI) {
    return "Le restaurant est fermé le lundi. Choisissez un autre jour.";
  }
  return "";
}

function verifierPersonnes(texteNombre) {
  const nombre = Number(texteNombre);
  if (!Number.isInteger(nombre) || nombre < 1 || nombre > PERSONNES_MAX) {
    return "Entrez un nombre entier entre 1 et " + PERSONNES_MAX + ".";
  }
  return "";
}

function afficherErreur(champ, texte) {
  document.getElementById("erreur-" + champ.id).textContent = texte;
  champ.classList.toggle("invalide", texte !== "");
  champ.setAttribute("aria-invalid", texte !== "");
}

formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault(); // empêche le rechargement de la page
  confirmation.textContent = "";

  const nom = champNom.value.trim();
  afficherErreur(champNom, verifierNom(nom));
  afficherErreur(champDate, verifierDate(champDate.value));
  afficherErreur(champPersonnes, verifierPersonnes(champPersonnes.value));

  // S'il reste une erreur, on place le curseur sur le premier champ concerné
  const premierInvalide = formulaire.querySelector(".invalide");
  if (premierInvalide) {
    premierInvalide.focus();
    return;
  }

  const dateLisible = new Date(champDate.value + "T00:00").toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const phraseCommande =
    commande.length > 0 ? ", avec une commande de " + formaterPrix(calculerTotalCommande()) : "";

  confirmation.textContent =
    "Merci " + nom + ", votre demande pour " + champPersonnes.value + " personne(s) le " +
    dateLisible + phraseCommande +
    " est valide. Site de démonstration : aucune table n'est réellement réservée.";
  formulaire.reset();
});
