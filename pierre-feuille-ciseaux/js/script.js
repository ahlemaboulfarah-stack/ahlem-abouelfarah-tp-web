// ---------- Règles du jeu ----------
const COUPS = ["pierre", "feuille", "ciseaux"];
const POINTS_POUR_GAGNER = 5;
const DUREE_ANIMATION = 900; // en millisecondes, comme l'animation CSS « melanger »

// Chaque coup est associé à celui qu'il bat
const BAT = {
  pierre: "ciseaux",
  feuille: "pierre",
  ciseaux: "feuille",
};

const NOMS = { pierre: "Pierre", feuille: "Feuille", ciseaux: "Ciseaux" };

const TEXTES_RESULTAT = {
  gagne: "Manche gagnée",
  perdu: "Manche perdue",
  egalite: "Égalité",
};

// ---------- Éléments de la page ----------
const boutonsCoup = document.querySelectorAll("[data-coup]");
const boutonReinitialiser = document.getElementById("bouton-reinitialiser");
const imageJoueur = document.getElementById("image-joueur");
const imageOrdinateur = document.getElementById("image-ordinateur");
const carteJoueur = document.getElementById("carte-joueur");
const carteOrdinateur = document.getElementById("carte-ordinateur");
const zoneScoreJoueur = document.getElementById("score-joueur");
const zoneScoreOrdinateur = document.getElementById("score-ordinateur");
const message = document.getElementById("message");
const historique = document.getElementById("historique");
const historiqueVide = document.getElementById("historique-vide");

// ---------- État de la partie ----------
let scoreJoueur = 0;
let scoreOrdinateur = 0;
let minuterie = null;

// ---------- Logique ----------
function choisirAuHasard() {
  // Math.random() donne un nombre entre 0 et 1 (exclu) : l'indice vaut 0, 1 ou 2
  const indice = Math.floor(Math.random() * COUPS.length);
  return COUPS[indice];
}

function comparer(coupJoueur, coupOrdinateur) {
  if (coupJoueur === coupOrdinateur) {
    return "egalite";
  }
  return BAT[coupJoueur] === coupOrdinateur ? "gagne" : "perdu";
}

// ---------- Affichage ----------
// Change l'image du côté caché, puis retourne la carte
function retournerCarte(carte, image, coup) {
  image.src = "images/" + coup + ".svg";
  image.alt = NOMS[coup];
  carte.classList.remove("melangee");
  carte.classList.add("retournee");
}

function remettreEnAttente(carte, image) {
  image.src = "images/attente.svg";
  image.alt = "Pas encore joué";
  carte.classList.remove("melangee", "retournee", "gagnante", "perdante");
}

function afficherScores() {
  zoneScoreJoueur.textContent = scoreJoueur;
  zoneScoreOrdinateur.textContent = scoreOrdinateur;
}

function activerCoups(actif) {
  boutonsCoup.forEach((bouton) => {
    bouton.disabled = !actif;
  });
}

function ajouterHistorique(coupJoueur, coupOrdinateur, resultat) {
  const ligne = document.createElement("li");
  ligne.textContent =
    TEXTES_RESULTAT[resultat] + " : " + NOMS[coupJoueur] + " contre " + NOMS[coupOrdinateur] +
    " (" + scoreJoueur + " à " + scoreOrdinateur + ")";
  historique.prepend(ligne); // la manche la plus récente en premier
  historiqueVide.hidden = true;
}

// ---------- Déroulement d'une manche ----------
function jouerManche(coupJoueur) {
  activerCoups(false); // évite de jouer deux fois pendant l'animation
  message.textContent = "Pierre, feuille, ciseaux…";
  remettreEnAttente(carteJoueur, imageJoueur);
  remettreEnAttente(carteOrdinateur, imageOrdinateur);
  carteJoueur.classList.add("melangee");
  carteOrdinateur.classList.add("melangee");

  minuterie = setTimeout(() => terminerManche(coupJoueur), DUREE_ANIMATION);
}

function terminerManche(coupJoueur) {
  const coupOrdinateur = choisirAuHasard();
  const resultat = comparer(coupJoueur, coupOrdinateur);

  retournerCarte(carteJoueur, imageJoueur, coupJoueur);
  retournerCarte(carteOrdinateur, imageOrdinateur, coupOrdinateur);

  if (resultat === "gagne") {
    scoreJoueur += 1;
    carteJoueur.classList.add("gagnante");
    carteOrdinateur.classList.add("perdante");
  } else if (resultat === "perdu") {
    scoreOrdinateur += 1;
    carteOrdinateur.classList.add("gagnante");
    carteJoueur.classList.add("perdante");
  }

  afficherScores();
  ajouterHistorique(coupJoueur, coupOrdinateur, resultat);

  if (scoreJoueur === POINTS_POUR_GAGNER || scoreOrdinateur === POINTS_POUR_GAGNER) {
    terminerPartie();
  } else {
    message.textContent = TEXTES_RESULTAT[resultat] + ". À vous de jouer.";
    activerCoups(true);
  }
}

function terminerPartie() {
  const joueurGagne = scoreJoueur === POINTS_POUR_GAGNER;
  message.textContent =
    (joueurGagne ? "Vous gagnez la partie " : "L'ordinateur gagne la partie ") +
    scoreJoueur + " à " + scoreOrdinateur + ".";
  // Les boutons de jeu restent bloqués jusqu'à la partie suivante
  boutonReinitialiser.textContent = "Rejouer";
  boutonReinitialiser.focus();
}

function reinitialiser() {
  clearTimeout(minuterie); // annule une manche en cours d'animation
  scoreJoueur = 0;
  scoreOrdinateur = 0;
  afficherScores();
  remettreEnAttente(carteJoueur, imageJoueur);
  remettreEnAttente(carteOrdinateur, imageOrdinateur);
  historique.replaceChildren();
  historiqueVide.hidden = false;
  message.textContent = "Choisissez votre coup.";
  boutonReinitialiser.textContent = "Réinitialiser la partie";
  activerCoups(true);
}

// ---------- Événements ----------
boutonsCoup.forEach((bouton) => {
  bouton.addEventListener("click", () => jouerManche(bouton.dataset.coup));
});

boutonReinitialiser.addEventListener("click", reinitialiser);
