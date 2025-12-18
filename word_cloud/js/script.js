const browseBtn = document.getElementById("browseBtn");
const fileInput = document.getElementById("fileInput");
const textInput = document.getElementById("textInput"); 
const generateBtn = document.getElementById("generateBtn");
const exportBtn = document.getElementById("exportBtn");
    

// Gestion des boutons + et -
document.querySelectorAll(".increment").forEach(btn => {
    btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.target);
        let val = parseInt(input.value) || 0;
        val = Math.min(val + 1, parseInt(input.max));
        input.value = val;
    });
});

document.querySelectorAll(".decrement").forEach(btn => {
    btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.target);
        let val = parseInt(input.value) || 0;
        val = Math.max(val - 1, parseInt(input.min));
        input.value = val;
    });
});

document.querySelectorAll(".control-group input[type='number']").forEach(input => {
    input.addEventListener("change", () => {
        
        const min = parseInt(input.min);
        const max = parseInt(input.max);
        let val = parseInt(input.value) || min;

        // Ajuste la valeur si elle dépasse les limites
        if (val < min) {
            input.value = min;
        } else if (val > max) {
            input.value = max;
        } else {
            input.value = val; // assure que la valeur est bien un entier
        }
    });
});




exportBtn.addEventListener("click", () => {
    const canvas = document.getElementById("wordcloudCanvas");
    const image = canvas.toDataURL("image/png"); // convertir le canvas en PNG
    const link = document.createElement("a");
    link.href = image;
    link.download = "wordcloud.png"; // nom du fichier exporté
    link.click();
});


// Ouvrir la fenêtre de sélection de fichier
browseBtn.addEventListener("click", () => {
    fileInput.click();
});

//Quand le bouton generer est appuyé, enclenche genererNuage
generateBtn.addEventListener("click", () => {
        genererNuage();
    });

// Quand un fichier est sélectionné
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0]; // récupérer le premier fichier choisi
    if (!file) 
        return; // si aucun fichier sélectionné, on sort

    const reader = new FileReader();

    reader.onload = function(e) {
        textInput.value = "";          // vider l'input texte
        textInput.value = e.target.result; // remplir avec le contenu du fichier
    };

    reader.readAsText(file); // lire le fichier en texte
});

//Fonction qui prend un chemin, et renvoie le contenu du fichier txt 
async function chargerListeDepuisFichier(cheminFichier) {

    const response = await fetch(cheminFichier);
    const texte = await response.text();

    const lignes = texte.split("\n");

    const liste = lignes.map(ligne => ligne.trim());

    const listeFiltree = liste.filter(ligne => ligne !== "");

    return listeFiltree;
}

// Fonction qui recupere le texte d'une text area
function recupererTexte(idTextarea) {
    const texteBrut = document.getElementById(idTextarea).value;
    return texteBrut;
}

//Fonction qui prend un texte brut, et une liste de mots vide 
// et renvoie une liste de mots nettoyé et filtré 
function nettoyerEtFiltrerTexte(texteBrut, motsVides) {

    // Mettre tout en minuscule et remplacer la ponctuation par des espaces
    let texte = texteBrut
        .toLowerCase()
        .replace(/[.,;:!?()"'«»’‘]/g, " ");

    // Découper en mots (tokenisation)
    let tokens = texte.split(/\s+/);

    const resultat = [];

    for (let mot of tokens) {

        mot = mot.trim();

        if (mot === "") continue;
        if (mot.length <= 2) continue;
        if (motsVides.includes(mot)) continue;
        if (!isNaN(mot)) continue; 

        resultat.push(mot);
    }

    return resultat;
}

//Fonction qui cree un liste de couple [text , weight] comptant les occurences
function compterOccurrences(listeMots) {

    const compteur = {};

    for (let mot of listeMots) {
        if (compteur[mot]) {
            compteur[mot]++;
        } else {
            compteur[mot] = 1;
        }
    }

    const resultats = [];

    for (let mot in compteur) {
        resultats.push({
            text: mot,
            weight: compteur[mot]
        });
    }

    return resultats;
}


async function genererNuage() {

    // récupère le texte de la zone d'écriture
    const texteBrut = recupererTexte("textInput");

    // charge la liste des mots vides depuis le fichier
    const motsVides = await chargerListeDepuisFichier("texte/mots-vides.txt");
    
    // nettoie et filtre les mots du texte
    const motsFiltres = nettoyerEtFiltrerTexte(texteBrut, motsVides);

    // compte les occurrences de chaque mot
    const listeWordCloud = compterOccurrences(motsFiltres);

    // récupérer les valeurs des selects
    const minSize = parseInt(document.getElementById("minSizeInput").value);
    const weightFactor = parseInt(document.getElementById("weightFactorInput").value);
    const gridSize = parseInt(document.getElementById("gridSizeInput").value);

    // sélectionne le canvas du nuage
    const canvas = document.getElementById("wordcloudCanvas");
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;

    // génère le nuage de mots
    WordCloud(canvas, {
    list: listeWordCloud.map(item => [item.text, item.weight]),
    gridSize: gridSize,
    weightFactor: weightFactor,
    minSize: minSize,
    color: "random-dark",
    backgroundColor: "#ffffff",
    drawOutOfBound: false,
    origin: [canvas.width / 2, canvas.height / 2] // centre du canvas
    });
}
