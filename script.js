// --- TABLEAU DE TEXTES (5 phrases aléatoires requises) ---
const listeTextes = [
    "Le developpement web demande beaucoup de rigueur et de patience au quotidien.",
    "Les etudiants en bts sio apprennent a concevoir des applications informatiques.",
    "Pour reussir son projet de programmation il faut tester son code regulierement.",
    "Le reseau et la securite sont des elements essentiels de l infrastructure.",
    "Un bon developpeur prend toujours le temps de bien commenter ses fonctions principales."
];

// --- SÉLECTION DES ÉLÉMENTS DU DOM ---
const zoneTexte = document.getElementById('zone-texte');
const zoneSaisie = document.getElementById('zone-saisie');
const statTimer = document.getElementById('stat-timer');
const statWpm = document.getElementById('stat-wpm');
const ecranResultats = document.getElementById('ecran-resultats');
const resPrecision = document.getElementById('res-precision');
const resMeilleur = document.getElementById('res-meilleur');
const btnRecommencer = document.getElementById('btn-recommencer');

// --- VARIABLES D'ÉTAT ---
let texteSelectionne = "";
let timerInterval = null;
let tempsEcoule = 0;
let testDemarre = false;

// --- FONCTIONS ---

// Choisit un texte au hasard et le découpe en balises span (une par lettre)
function initialiserTexte() {
    zoneTexte.innerHTML = "";
    const indexAleatoire = Math.floor(Math.random() * listeTextes.length);
    texteSelectionne = listeTextes[indexAleatoire];

    // Transformation de chaque lettre en <span> pour pouvoir la colorier individuellement
    for (let i = 0; i < texteSelectionne.length; i++) {
        const span = document.createElement('span');
        span.textContent = texteSelectionne[i];
        zoneTexte.appendChild(span);
    }

    // Ajout du curseur sur la premiere lettre
    zoneTexte.children[0].classList.add('curseur');
}

// Démarre le chrono
function lancerTimer() {
    testDemarre = true;
    timerInterval = setInterval(function() {
        tempsEcoule++;
        statTimer.textContent = tempsEcoule;
        calculerWPM();
    }, 1000);
}

// Calcule la vitesse (Mots Par Minute) en temps réel
function calculerWPM() {
    if (tempsEcoule === 0) return;

    let caracteresCorrects = 0;
    const spans = zoneTexte.children;

    for (let i = 0; i < spans.length; i++) {
        if (spans[i].classList.contains('correct')) {
            caracteresCorrects++;
        }
    }

    // Formule imposée par le sujet : (caractères corrects / 5) / (temps en minutes)
    const tempsMinutes = tempsEcoule / 60;
    const wpm = Math.round((caracteresCorrects / 5) / tempsMinutes);
    statWpm.textContent = wpm;
}

// Gère la vérification des caractères saisis
function verifierSaisie() {
    const saisieUtilisateur = zoneSaisie.value;
    const spans = zoneTexte.children;

    // Lancement du timer au tout premier caractère tapé
    if (!testDemarre && saisieUtilisateur.length > 0) {
        lancerTimer();
    }

    // Parcours et vérification de chaque caractère
    for (let i = 0; i < spans.length; i++) {
        const caractereTape = saisieUtilisateur[i];

        // Retire le curseur partout temporairement
        spans[i].classList.remove('curseur');

        if (caractereTape == null) {
            // Pas encore tapé
            spans[i].className = "";
        } else if (caractereTape === texteSelectionne[i]) {
            // Saisie correcte
            spans[i].className = "correct";
        } else {
            // Saisie incorrecte
            spans[i].className = "incorrect";
        }
    }

    // Placement du curseur sur le caractère courant
    if (saisieUtilisateur.length < spans.length) {
        spans[saisieUtilisateur.length].classList.add('curseur');
    }

    // Fin du test : si l'utilisateur a fini de taper tout le texte
    if (saisieUtilisateur.length === texteSelectionne.length) {
        terminerTest();
    }
}

// Arrête le test et affiche les résultats finaux
function terminerTest() {
    clearInterval(timerInterval);
    zoneSaisie.disabled = true; // Empêche de continuer à écrire

    const spans = zoneTexte.children;
    let totalCorrects = 0;

    for (let i = 0; i < spans.length; i++) {
        if (spans[i].classList.contains('correct')) {
            totalCorrects++;
        }
    }

    // Calcul de la précision : (corrects / total) * 100
    const precision = Math.round((totalCorrects / texteSelectionne.length) * 100);
    resPrecision.textContent = precision;

    // BONUS : Sauvegarde et gestion du meilleur score en LocalStorage
    const wpmFinal = parseInt(statWpm.textContent);
    let meilleurScore = localStorage.getItem('meilleurWPM');

    if (meilleurScore === null || wpmFinal > parseInt(meilleurScore)) {
        localStorage.setItem('meilleurWPM', wpmFinal);
        meilleurScore = wpmFinal;
    }

    resMeilleur.textContent = meilleurScore;
    ecranResultats.classList.remove('hidden');
}

// Remet l'application à l'état initial
function reinitialiser() {
    clearInterval(timerInterval);
    timerInterval = null;
    tempsEcoule = 0;
    testDemarre = false;

    statTimer.textContent = "0";
    statWpm.textContent = "0";
    zoneSaisie.value = "";
    zoneSaisie.disabled = false;

    ecranResultats.classList.add('hidden');
    initialiserTexte();
}

// --- ÉCOUTEURS D'ÉVÉNEMENTS ---
zoneSaisie.addEventListener('input', verifierSaisie);
btnRecommencer.addEventListener('click', reinitialiser);

// Lancement au chargement de la page
initialiserTexte();
