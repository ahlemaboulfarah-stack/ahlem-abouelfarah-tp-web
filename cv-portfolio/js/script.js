const animationsReduites = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- 1. Mode sombre / clair ----------
const boutonTheme = document.getElementById("bouton-theme");

function appliquerTheme(theme) {
  const estSombre = theme === "sombre";
  document.body.classList.toggle("sombre", estSombre);
  boutonTheme.textContent = estSombre ? "Mode clair" : "Mode sombre";
}

// Au chargement, on reprend le dernier choix du visiteur
appliquerTheme(localStorage.getItem("cv-theme"));

boutonTheme.addEventListener("click", () => {
  const nouveauTheme = document.body.classList.contains("sombre") ? "clair" : "sombre";
  localStorage.setItem("cv-theme", nouveauTheme);
  appliquerTheme(nouveauTheme);
});

// ---------- 2. Bouton « retour en haut » ----------
const boutonHaut = document.getElementById("bouton-haut");

window.addEventListener("scroll", () => {
  // Le bouton n'est visible qu'après 400 pixels de défilement
  boutonHaut.hidden = window.scrollY < 400;
});

boutonHaut.addEventListener("click", () => {
  window.scrollTo({ top: 0 });
});

// ---------- 3. Cube 3D des compétences ----------
const QUART_DE_TOUR = 90;
const NOMBRE_DE_FACES = 4;
const cube = document.getElementById("cube");
const boutonsFace = document.querySelectorAll("[data-face]");

let angle = 0; // rotation actuelle du cube, en degrés
let positionDepart = null; // position du doigt ou de la souris au début du glissement
let angleDepart = 0;

// Numéro (0 à 3) de la face tournée vers le visiteur
function lireFaceActive() {
  const quarts = Math.round(-angle / QUART_DE_TOUR);
  return ((quarts % NOMBRE_DE_FACES) + NOMBRE_DE_FACES) % NOMBRE_DE_FACES;
}

function tournerCube(nouvelAngle) {
  angle = nouvelAngle;
  cube.style.setProperty("--angle", angle + "deg"); // le CSS utilise cette variable
  const faceActive = lireFaceActive();
  boutonsFace.forEach((bouton) => {
    bouton.setAttribute("aria-pressed", Number(bouton.dataset.face) === faceActive);
  });
}

boutonsFace.forEach((bouton) => {
  bouton.addEventListener("click", () => {
    // Écart entre -2 et 1 quart de tour : le cube prend le chemin le plus court
    const ecart = ((Number(bouton.dataset.face) - lireFaceActive() + 6) % NOMBRE_DE_FACES) - 2;
    tournerCube(angle - ecart * QUART_DE_TOUR);
  });
});

cube.addEventListener("pointerdown", (evenement) => {
  positionDepart = evenement.clientX;
  angleDepart = angle;
  cube.classList.add("saisi");
  cube.setPointerCapture(evenement.pointerId); // on suit le doigt même hors du cube
});

cube.addEventListener("pointermove", (evenement) => {
  if (positionDepart !== null) {
    tournerCube(angleDepart + (evenement.clientX - positionDepart) * 0.5);
  }
});

function relacherCube() {
  if (positionDepart === null) {
    return;
  }
  positionDepart = null;
  cube.classList.remove("saisi");
  tournerCube(Math.round(angle / QUART_DE_TOUR) * QUART_DE_TOUR); // face la plus proche
}

cube.addEventListener("pointerup", relacherCube);
cube.addEventListener("pointercancel", relacherCube);

// Le cube fait un tour complet la première fois qu'il apparaît à l'écran
if (!animationsReduites) {
  const observateur = new IntersectionObserver((elements) => {
    if (elements[0].isIntersecting) {
      tournerCube(angle - 360);
      observateur.disconnect();
    }
  }, { threshold: 0.4 });
  observateur.observe(cube);
}

// ---------- 4. Cartes de projets inclinées selon la souris ----------
function inclinerSelonSouris(element) {
  const angleMaximum = Number(element.dataset.inclinaison);

  element.addEventListener("pointermove", (evenement) => {
    const cadre = element.getBoundingClientRect();
    // Position de la souris, de -0.5 (gauche ou haut) à 0.5 (droite ou bas)
    const x = (evenement.clientX - cadre.left) / cadre.width - 0.5;
    const y = (evenement.clientY - cadre.top) / cadre.height - 0.5;
    element.style.setProperty("--rotation-x", -y * angleMaximum + "deg");
    element.style.setProperty("--rotation-y", x * angleMaximum + "deg");
  });

  // En sortant, l'élément reprend la position prévue dans le CSS
  element.addEventListener("pointerleave", () => {
    element.style.removeProperty("--rotation-x");
    element.style.removeProperty("--rotation-y");
  });
}

if (!animationsReduites) {
  document.querySelectorAll("[data-inclinaison]").forEach(inclinerSelonSouris);
}

// ---------- 5. Validation du formulaire de contact ----------
const formulaire = document.getElementById("formulaire-contact");
const confirmation = document.getElementById("confirmation");
const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Affiche (ou efface, si le texte est vide) l'erreur d'un champ
function afficherErreur(champ, texte) {
  document.getElementById("erreur-" + champ.id).textContent = texte;
  champ.classList.toggle("invalide", texte !== "");
  champ.setAttribute("aria-invalid", texte !== "");
}

formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault(); // empêche le rechargement de la page
  confirmation.textContent = "";

  const champNom = document.getElementById("nom");
  const champEmail = document.getElementById("email");
  const champMessage = document.getElementById("message");
  const nom = champNom.value.trim();

  afficherErreur(champNom, nom.length < 2 ? "Entrez votre nom (2 caractères minimum)." : "");
  afficherErreur(
    champEmail,
    formatEmail.test(champEmail.value.trim()) ? "" : "Entrez une adresse valide, par exemple nom@domaine.tn."
  );
  afficherErreur(
    champMessage,
    champMessage.value.trim().length < 10 ? "Écrivez un message de 10 caractères minimum." : ""
  );

  // S'il reste une erreur, on place le curseur sur le premier champ concerné
  const premierInvalide = formulaire.querySelector(".invalide");
  if (premierInvalide) {
    premierInvalide.focus();
    return;
  }

  // GitHub Pages n'a pas de serveur : le message est vérifié mais pas envoyé
  confirmation.textContent =
    "Merci " + nom + ", votre message est valide. Site de démonstration : il n'est pas réellement envoyé.";
  formulaire.reset();
});

// ---------- 6. Mot écrit comme sur une machine à écrire ----------
const MOTS = ["utilise", "partage", "retient"];
const VITESSE_ECRITURE = 90; // en millisecondes par lettre
const PAUSE_MOT = 1800;
const motAnime = document.getElementById("mot-anime");

let indiceMot = 0;
let nombreLettres = MOTS[0].length;
let effacement = true;

function ecrireLettre() {
  nombreLettres += effacement ? -1 : 1;
  motAnime.textContent = MOTS[indiceMot].slice(0, nombreLettres);

  let delai = VITESSE_ECRITURE;
  if (nombreLettres === 0) {
    effacement = false;
    indiceMot = (indiceMot + 1) % MOTS.length; // revient au premier mot après le dernier
  } else if (nombreLettres === MOTS[indiceMot].length) {
    effacement = true;
    delai = PAUSE_MOT; // on laisse le temps de lire le mot complet
  }
  setTimeout(ecrireLettre, delai);
}

if (!animationsReduites) {
  setTimeout(ecrireLettre, PAUSE_MOT);
}

// ---------- 7. Badge suspendu : un pendule ----------
const RAPPEL = 0.012; // force qui ramène le badge au centre
const FROTTEMENT = 0.97; // le badge perd 3 % de sa vitesse à chaque image
const ETIREMENT_MAXIMUM = 90; // en pixels
const DEPLACEMENT_CLIC = 6; // en dessous, le geste est un clic et non un glissement

const pendule = document.getElementById("pendule");
const badge = document.getElementById("badge");

let balancement = animationsReduites ? 0 : 32; // angle du cordon, en degrés
let vitesse = 0;
let etirement = 0; // allongement du cordon, en pixels
let retournement = 0; // 0 : recto, 180 : verso
let retournementAffiche = 0;
let prise = null; // position du pointeur au début du geste, ou null
let animationEnCours = false;

function dessinerBadge() {
  pendule.style.setProperty("--balancement", balancement + "deg");
  pendule.style.setProperty("--etirement", etirement + "px");
  badge.style.setProperty("--retournement", retournementAffiche + "deg");
  badge.style.setProperty("--torsion", vitesse * 7 + "deg"); // il pivote quand il va vite
}

// Une étape du mouvement, appelée environ 60 fois par seconde
function animerBadge() {
  if (prise === null) {
    vitesse = (vitesse - balancement * RAPPEL) * FROTTEMENT;
    balancement += vitesse;
    etirement *= 0.85;
  }
  // Le badge parcourt 12 % du chemin restant : il ralentit en arrivant
  retournementAffiche += (retournement - retournementAffiche) * 0.12;
  dessinerBadge();

  const bouge =
    Math.abs(vitesse) > 0.01 || Math.abs(balancement) > 0.05 || etirement > 0.5 ||
    Math.abs(retournement - retournementAffiche) > 0.1;
  animationEnCours = bouge || prise !== null;
  if (animationEnCours) {
    requestAnimationFrame(animerBadge);
  }
}

function lancerAnimation() {
  if (!animationEnCours) {
    animationEnCours = true;
    requestAnimationFrame(animerBadge);
  }
}

function retournerBadge() {
  retournement = retournement === 0 ? 180 : 0;
  if (animationsReduites) {
    retournementAffiche = retournement;
    dessinerBadge();
  } else {
    lancerAnimation();
  }
}

badge.addEventListener("pointerdown", (evenement) => {
  const cadre = pendule.parentElement.getBoundingClientRect();
  prise = {
    x: evenement.clientX,
    y: evenement.clientY,
    centre: cadre.left + cadre.width / 2, // point d'accroche du cordon
    haut: cadre.top,
    aBouge: false,
  };
  // Écart entre la direction du doigt et celle du cordon, pour éviter un saut
  prise.ecart = balancement - calculerAngle(evenement);
  badge.classList.add("saisi");
  badge.setPointerCapture(evenement.pointerId);
});

// Angle entre la verticale et la ligne qui va du point d'accroche au pointeur
function calculerAngle(evenement) {
  const horizontal = evenement.clientX - prise.centre;
  const vertical = Math.max(evenement.clientY - prise.haut, 1);
  return (-Math.atan2(horizontal, vertical) * 180) / Math.PI;
}

badge.addEventListener("pointermove", (evenement) => {
  if (prise === null) {
    return;
  }
  const distance = Math.hypot(evenement.clientX - prise.x, evenement.clientY - prise.y);
  if (distance > DEPLACEMENT_CLIC && !animationsReduites) {
    prise.aBouge = true;
    const nouvelAngle = calculerAngle(evenement) + prise.ecart;
    vitesse = (nouvelAngle - balancement) * 0.4; // élan gardé quand on relâche
    balancement = nouvelAngle;
    etirement = Math.min(Math.max(evenement.clientY - prise.y, 0), ETIREMENT_MAXIMUM);
    lancerAnimation();
  }
});

function lacherBadge(evenement) {
  if (prise === null) {
    return;
  }
  const estUnClic = !prise.aBouge && evenement.type === "pointerup";
  prise = null;
  badge.classList.remove("saisi");
  if (estUnClic) {
    retournerBadge();
  }
  if (!animationsReduites) {
    lancerAnimation();
  }
}

badge.addEventListener("pointerup", lacherBadge);
badge.addEventListener("pointercancel", lacherBadge);
document.getElementById("bouton-badge").addEventListener("click", retournerBadge);

if (!animationsReduites) {
  lancerAnimation();
}

// ---------- 8. Lien actif dans la barre flottante ----------
const liensNavigation = document.querySelectorAll(".navigation-liens a");

// La section active est celle qui traverse le milieu de l'écran
const observateurSections = new IntersectionObserver((elements) => {
  elements.forEach((element) => {
    if (element.isIntersecting) {
      liensNavigation.forEach((lien) => {
        lien.setAttribute("aria-current", lien.hash === "#" + element.target.id);
      });
    }
  });
}, { rootMargin: "-50% 0px -50% 0px" });

document.querySelectorAll("header[id], section[id]").forEach((section) => {
  observateurSections.observe(section);
});
