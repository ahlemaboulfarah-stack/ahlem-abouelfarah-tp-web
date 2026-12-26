// ---------- Données ----------
// « facteur » = combien vaut 1 unité dans l'unité de référence de la catégorie
// Références : le mètre, le kilogramme et le dinar tunisien
const CATEGORIES = {
  longueur: {
    unites: {
      mm: { nom: "Millimètre (mm)", symbole: "mm", facteur: 0.001 },
      cm: { nom: "Centimètre (cm)", symbole: "cm", facteur: 0.01 },
      m: { nom: "Mètre (m)", symbole: "m", facteur: 1 },
      km: { nom: "Kilomètre (km)", symbole: "km", facteur: 1000 },
      pouce: { nom: "Pouce (in)", symbole: "in", facteur: 0.0254 },
      pied: { nom: "Pied (ft)", symbole: "ft", facteur: 0.3048 },
      mile: { nom: "Mile (mi)", symbole: "mi", facteur: 1609.344 },
    },
    depart: "km",
    arrivee: "mile",
  },
  masse: {
    unites: {
      mg: { nom: "Milligramme (mg)", symbole: "mg", facteur: 0.000001 },
      g: { nom: "Gramme (g)", symbole: "g", facteur: 0.001 },
      kg: { nom: "Kilogramme (kg)", symbole: "kg", facteur: 1 },
      tonne: { nom: "Tonne (t)", symbole: "t", facteur: 1000 },
      once: { nom: "Once (oz)", symbole: "oz", facteur: 0.028349523125 },
      livre: { nom: "Livre (lb)", symbole: "lb", facteur: 0.45359237 },
    },
    depart: "kg",
    arrivee: "livre",
  },
  // Les températures n'ont pas de facteur : elles utilisent des formules
  temperature: {
    unites: {
      celsius: { nom: "Celsius (°C)", symbole: "°C" },
      fahrenheit: { nom: "Fahrenheit (°F)", symbole: "°F" },
      kelvin: { nom: "Kelvin (K)", symbole: "K" },
    },
    depart: "celsius",
    arrivee: "fahrenheit",
  },
  // Taux du 24 décembre 2026, en dinars pour 1 unité de la devise
  devise: {
    unites: {
      TND: { nom: "Dinar tunisien (TND)", symbole: "TND", facteur: 1 },
      EUR: { nom: "Euro (EUR)", symbole: "EUR", facteur: 3.3263 },
      USD: { nom: "Dollar américain (USD)", symbole: "USD", facteur: 3.14 },
    },
    depart: "EUR",
    arrivee: "TND",
  },
};

const ZERO_ABSOLU = -273.15; // en degrés Celsius

// Nombre écrit avec un point ou une virgule, par exemple 12, -4.5 ou 3,75
const FORMAT_NOMBRE = /^[+-]?\d+([.,]\d+)?$/;

// ---------- Éléments de la page ----------
const formulaire = document.getElementById("formulaire-conversion");
const boutonsCategorie = document.querySelectorAll('input[name="categorie"]');
const champValeur = document.getElementById("valeur");
const listeDepart = document.getElementById("unite-depart");
const listeArrivee = document.getElementById("unite-arrivee");
const zoneResultat = document.getElementById("resultat");
const compteur = document.getElementById("compteur");
const animationsReduites = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const zoneErreur = document.getElementById("erreur-valeur");
const noteDevise = document.getElementById("note-devise");

// ---------- Calculs ----------
function versCelsius(valeur, unite) {
  if (unite === "fahrenheit") {
    return ((valeur - 32) * 5) / 9;
  }
  if (unite === "kelvin") {
    return valeur + ZERO_ABSOLU;
  }
  return valeur;
}

function depuisCelsius(celsius, unite) {
  if (unite === "fahrenheit") {
    return (celsius * 9) / 5 + 32;
  }
  if (unite === "kelvin") {
    return celsius - ZERO_ABSOLU;
  }
  return celsius;
}

function convertir(valeur, categorie, depart, arrivee) {
  if (categorie === "temperature") {
    return depuisCelsius(versCelsius(valeur, depart), arrivee);
  }
  // On passe par l'unité de référence : départ -> référence -> arrivée
  const unites = CATEGORIES[categorie].unites;
  return (valeur * unites[depart].facteur) / unites[arrivee].facteur;
}

// Arrondi à 4 décimales, ou à 4 chiffres utiles pour les très petits nombres
function formaterNombre(nombre) {
  const arrondi = Number(nombre.toFixed(12)); // retire les erreurs de calcul du type 0,30000000000000004
  const estPetit = arrondi !== 0 && Math.abs(arrondi) < 1;
  const options = estPetit ? { maximumSignificantDigits: 4 } : { maximumFractionDigits: 4 };
  return arrondi.toLocaleString("fr-FR", options);
}

// Renvoie le texte de l'erreur, ou "" si la valeur est correcte
function verifierValeur(texte, categorie, depart) {
  if (texte === "") {
    return "Entrez une valeur à convertir.";
  }
  if (!FORMAT_NOMBRE.test(texte)) {
    return "Entrez un nombre, par exemple 12,5.";
  }

  const valeur = lireNombre(texte);
  if (categorie === "temperature") {
    return versCelsius(valeur, depart) < ZERO_ABSOLU
      ? "Cette température est sous le zéro absolu (−273,15 °C)."
      : "";
  }
  return valeur < 0 ? "Entrez une valeur positive." : "";
}

function lireNombre(texte) {
  return Number(texte.replace(",", "."));
}

// ---------- Affichage ----------
function lireCategorie() {
  return document.querySelector('input[name="categorie"]:checked').value;
}

function remplirListe(liste, unites, uniteChoisie) {
  const options = Object.keys(unites).map((code) => new Option(unites[code].nom, code));
  liste.replaceChildren(...options);
  liste.value = uniteChoisie;
}

// Un rouleau porte les chiffres de 0 à 9 ; la variable --chiffre choisit celui de devant
function creerRouleau() {
  const fenetre = document.createElement("span");
  const rouleau = document.createElement("span");
  fenetre.className = "fenetre";
  rouleau.className = "rouleau";
  rouleau.style.setProperty("--chiffre", 0);

  for (let chiffre = 0; chiffre <= 9; chiffre += 1) {
    const face = document.createElement("span");
    face.textContent = chiffre;
    face.style.setProperty("--position", chiffre);
    rouleau.append(face);
  }
  fenetre.append(rouleau);
  return fenetre;
}

function creerSeparateur(caractere) {
  const separateur = document.createElement("span");
  separateur.className = "separateur";
  separateur.textContent = caractere;
  return separateur;
}

function afficherCompteur(nombre, symbole) {
  const caracteres = [...nombre];
  // La « forme » remplace chaque chiffre par 0 : « 41,57 » devient « 00,00 »
  const forme = nombre.replace(/\d/g, "0") + symbole;

  // On ne recrée les rouleaux que si la forme change, sinon ils tournent simplement
  if (compteur.dataset.forme !== forme) {
    const elements = caracteres.map((caractere) =>
      /\d/.test(caractere) ? creerRouleau() : creerSeparateur(caractere)
    );
    const zoneSymbole = document.createElement("span");
    zoneSymbole.className = "symbole";
    zoneSymbole.textContent = symbole;
    compteur.replaceChildren(...elements, zoneSymbole);
    compteur.classList.toggle("long", caracteres.length > 7);
    compteur.dataset.forme = forme;
    compteur.getBoundingClientRect(); // force l'affichage à 0 avant de lancer la rotation
  }

  const chiffres = caracteres.filter((caractere) => /\d/.test(caractere));
  compteur.querySelectorAll(".rouleau").forEach((rouleau, position) => {
    rouleau.style.setProperty("--chiffre", chiffres[position]);
  });
}

function viderCompteur() {
  compteur.replaceChildren();
  delete compteur.dataset.forme;
}

// Les deux listes d'unités font un demi-tour quand leur contenu change
function retournerListes() {
  if (animationsReduites) {
    return;
  }
  [listeDepart, listeArrivee].forEach((liste) => {
    liste.animate(
      [
        { transform: "perspective(30rem) rotateX(180deg)" },
        { transform: "perspective(30rem) rotateX(0deg)" },
      ],
      { duration: 500, easing: "ease-out" }
    );
  });
}

function changerCategorie() {
  const categorie = lireCategorie();
  const { unites, depart, arrivee } = CATEGORIES[categorie];
  remplirListe(listeDepart, unites, depart);
  remplirListe(listeArrivee, unites, arrivee);
  noteDevise.hidden = categorie !== "devise";
  afficherResultat();
}

function afficherResultat() {
  const categorie = lireCategorie();
  const depart = listeDepart.value;
  const arrivee = listeArrivee.value;
  const texte = champValeur.value.replace(/\s/g, ""); // accepte « 1 000 »
  const erreur = verifierValeur(texte, categorie, depart);

  zoneErreur.textContent = erreur;
  champValeur.classList.toggle("invalide", erreur !== "");
  champValeur.setAttribute("aria-invalid", erreur !== "");

  if (erreur !== "") {
    zoneResultat.textContent = "";
    viderCompteur();
    return;
  }

  const resultat = convertir(lireNombre(texte), categorie, depart, arrivee);
  const symbole = CATEGORIES[categorie].unites[arrivee].symbole;
  const nombre = formaterNombre(resultat);
  zoneResultat.textContent = nombre + " " + symbole;
  afficherCompteur(nombre, symbole);
}

// ---------- Événements ----------
boutonsCategorie.forEach((bouton) => {
  bouton.addEventListener("change", () => {
    changerCategorie();
    retournerListes();
  });
});
champValeur.addEventListener("input", afficherResultat); // à chaque caractère tapé
listeDepart.addEventListener("change", afficherResultat);
listeArrivee.addEventListener("change", afficherResultat);

document.getElementById("bouton-inverser").addEventListener("click", () => {
  const ancienDepart = listeDepart.value;
  listeDepart.value = listeArrivee.value;
  listeArrivee.value = ancienDepart;
  retournerListes();
  afficherResultat();
});

// La touche Entrée ne doit pas recharger la page
formulaire.addEventListener("submit", (evenement) => evenement.preventDefault());

changerCategorie();
