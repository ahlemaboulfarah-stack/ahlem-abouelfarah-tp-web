// Clé utilisée pour enregistrer les tâches dans le navigateur
const CLE_STOCKAGE = "todo-taches";

const DUREE_CHUTE = 600; // en millisecondes, comme l'animation CSS « tomber »
const DUREE_PAGE = 800;
const animationsReduites = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const formulaire = document.getElementById("formulaire-tache");
const champTache = document.getElementById("nouvelle-tache");
const erreurTache = document.getElementById("erreur-tache");
const liste = document.getElementById("liste-taches");
const compteur = document.getElementById("compteur");
const messageVide = document.getElementById("message-vide");
const pageTournante = document.getElementById("page-tournante");
const boutonsFiltre = document.querySelectorAll("[data-filtre]");

// Une tâche est un objet : { id, texte, terminee }
let taches = chargerTaches();
let filtreActif = "toutes";

// ---------- Sauvegarde ----------
// localStorage ne garde que du texte : on convertit le tableau avec JSON
function chargerTaches() {
  const sauvegarde = localStorage.getItem(CLE_STOCKAGE);
  return sauvegarde ? JSON.parse(sauvegarde) : [];
}

function enregistrerTaches() {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
}

function enregistrerEtAfficher() {
  enregistrerTaches();
  afficherTaches();
}

// ---------- Actions ----------
function ajouterTache(texte) {
  const id = Date.now();
  taches.push({ id: id, texte: texte, terminee: false });
  enregistrerEtAfficher();
  // « ?. » : la tâche n'est pas dans la page si le filtre « Terminées » est actif
  document.getElementById("tache-" + id)?.parentElement.classList.add("nouvelle");
}

function basculerTache(tache) {
  tache.terminee = !tache.terminee;
  enregistrerEtAfficher();
}

function supprimerTache(tache, element) {
  taches = taches.filter((autre) => autre.id !== tache.id);
  enregistrerTaches();
  champTache.focus({ preventScroll: true });

  // La ligne tombe d'abord, puis elle est retirée de la page
  element.classList.add("arrachee");
  setTimeout(() => {
    element.remove();
    afficherEtat();
  }, animationsReduites ? 0 : DUREE_CHUTE);
}

// Remplace le texte de la tâche par un champ de saisie, puis le remet à la fin
function modifierTache(tache, element) {
  const texte = element.querySelector(".tache-texte");
  const boutonModifier = element.querySelector(".modifier");
  const champ = document.createElement("input");
  champ.type = "text";
  champ.maxLength = 120;
  champ.value = tache.texte;
  champ.className = "tache-edition";
  champ.setAttribute("aria-label", "Modifier la tâche");

  champ.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Escape") {
      champ.value = tache.texte; // Échap : on revient à l'ancien texte
    }
    if (evenement.key === "Enter" || evenement.key === "Escape") {
      champ.blur(); // quitter le champ déclenche l'enregistrement ci-dessous
    }
  });

  champ.addEventListener("blur", () => {
    // Un texte vide est refusé : la tâche garde alors son ancien texte
    tache.texte = champ.value.trim() || tache.texte;
    enregistrerTaches();
    texte.textContent = tache.texte;
    champ.replaceWith(texte);
    boutonModifier.disabled = false;
  });

  texte.replaceWith(champ);
  boutonModifier.disabled = true;
  champ.focus();
}

// ---------- Affichage ----------
function creerBouton(nom, classe, idTexte, action) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = classe;
  bouton.textContent = nom;
  // Le lecteur d'écran lit aussi le texte de la tâche concernée
  bouton.setAttribute("aria-describedby", idTexte);
  bouton.addEventListener("click", action);
  return bouton;
}

function creerElementTache(tache) {
  const element = document.createElement("li");
  element.className = "tache";
  element.classList.toggle("terminee", tache.terminee);

  const caseACocher = document.createElement("input");
  caseACocher.type = "checkbox";
  caseACocher.id = "tache-" + tache.id;
  caseACocher.checked = tache.terminee;
  caseACocher.addEventListener("change", () => {
    basculerTache(tache);
    // La liste vient d'être recréée : on remet le focus sur la même case
    document.getElementById("tache-" + tache.id)?.focus();
  });

  // textContent (et non innerHTML) : le texte saisi n'est jamais lu comme du HTML
  const texte = document.createElement("label");
  texte.id = "texte-" + tache.id;
  texte.className = "tache-texte";
  texte.htmlFor = caseACocher.id;
  texte.textContent = tache.texte;

  element.append(
    caseACocher,
    texte,
    creerBouton("Modifier", "modifier", texte.id, () => modifierTache(tache, element)),
    creerBouton("Supprimer", "supprimer", texte.id, () => supprimerTache(tache, element))
  );
  return element;
}

function filtrerTaches() {
  if (filtreActif === "actives") {
    return taches.filter((tache) => !tache.terminee);
  }
  if (filtreActif === "terminees") {
    return taches.filter((tache) => tache.terminee);
  }
  return taches;
}

function afficherTaches() {
  liste.replaceChildren(...filtrerTaches().map(creerElementTache));
  afficherEtat();
}

// Met à jour le compteur et le message affiché quand la liste est vide
function afficherEtat() {
  const restantes = taches.filter((tache) => !tache.terminee).length;
  compteur.textContent =
    restantes > 1 ? restantes + " tâches restantes" : restantes + " tâche restante";

  messageVide.hidden = filtrerTaches().length > 0;
  messageVide.textContent =
    taches.length === 0 ? "Écrivez votre première tâche ci-dessus." : "Aucune tâche dans ce filtre.";
}

// Une feuille blanche se tourne et découvre la nouvelle liste
function tournerPage() {
  if (animationsReduites) {
    return;
  }
  pageTournante.animate(
    [
      { visibility: "visible", transform: "rotateY(0deg)" },
      { visibility: "visible", transform: "rotateY(-175deg)" },
    ],
    { duration: DUREE_PAGE, easing: "ease-in-out" }
  );
}

// ---------- Événements ----------
// « submit » se déclenche avec le bouton Ajouter et avec la touche Entrée
formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  const texte = champTache.value.trim();

  if (texte === "") {
    erreurTache.textContent = "Écrivez une tâche avant de l'ajouter.";
    champTache.focus();
    return;
  }

  erreurTache.textContent = "";
  ajouterTache(texte);
  champTache.value = "";
  champTache.focus();
});

boutonsFiltre.forEach((bouton) => {
  bouton.addEventListener("click", () => {
    filtreActif = bouton.dataset.filtre;
    boutonsFiltre.forEach((autre) => autre.setAttribute("aria-pressed", autre === bouton));
    afficherTaches();
    tournerPage();
  });
});

afficherTaches();
