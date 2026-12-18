// @ts-nocheck

const subUrl = [];
const pokeData = [];
const pokeImg = [];
const singlePokeDialog = document.getElementById("singlePokemonDialog");
let evoChainData = [];
let currentIndex = 20;
let singlePokeCard = document.getElementById("singlePokeCard");
let maxStats = [255, 180, 230, 194, 230, 180];
let currentPokeIndex = 0;
let filteredPokemon = [];
let limit = 20;
let offset = 0;
let evoChain = [];

function init() {
    showLoadingSpinner();
}

function showLoadingSpinner() {
    let loadingSpinner = document.getElementById("loadingSpinner");
    loadingSpinner.classList.remove("hidden");

    setTimeout(() => {
        loadingSpinner.classList.add("hidden");
    }, 3000);

    setTimeout(() => {
        fetchPokemon()
    }, 2950);
}

async function fetchPokemon() {
    let response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
    let responseToJson = await response.json();

    if (offset >= 300) {
        return
    }

    for (let index = 0; index < responseToJson.results.length; index++) {
        subUrl.push({ url: responseToJson.results[index].url });
    }
    fetchSubURLs(responseToJson.results);
}

async function fetchSubURLs(responseToJson) {
    let promises = await Promise.all(responseToJson.map(async item => {
        return (await fetch(item.url)).json();
    }));

    for (let index = 0; index < promises.length; index++) {
        pokeData.push(promises[index]);
        pokeImg.push({ name: promises[index].name, url: promises[index].sprites.other["dream_world"]["front_default"] });
    }

    renderPokemon(promises);
}

async function fetchEvoChain(id) {
    let response = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
    let responseToJson = await response.json();

    await fetchEvoChainData(responseToJson);
}

async function fetchEvoChainData(responseToJson) {
    let promises = await fetch(responseToJson.evolution_chain.url);
    let promisesToJson = await promises.json();

    evoChainData.push(promisesToJson.chain);
}

function renderPokemon(promises) {
    for (let index = 0; index < promises.length; index++) {
        let pokemon = promises[index];

        singlePokeCard.innerHTML += getSinglePokemonTemplate(pokemon);
        hideUndefinedTypes(pokemon);
    }

    showLoadMoreButton();
    showFooter();
}

function hideUndefinedTypes(pokemon) {
    if (pokemon.types[1] === undefined) {
        document.getElementById(`secondType-${pokemon.id}`).innerHTML = "";
    }
}

function openSinglePokemonDialog(id) {
    let pokemon = pokeData.find(pokemon => pokemon.id === id) || filteredPokemon.find(pokemon => pokemon.id === id);
    singlePokeDialog.showModal();

    if (pokemon) {
        singlePokeDialog.innerHTML = getSinglePokemonDialogTemplate(pokemon);
    }

    hideDialogUndefinedTypes(id);
    showMainInfo(id);
}

function hideDialogUndefinedTypes(id) {
    let pokemon = pokeData.find(pokemon => pokemon.id === id) || filteredPokemon.find(pokemon => pokemon.id === id);

    if (pokemon.types[1] === undefined) {
        document.getElementById(`dialogSecondType-${pokemon.id}`).innerHTML = "";
        document.getElementById(`dialogSecondType-${pokemon.id}`).style = "border: none";
    }
}

function closeDialog() {
    singlePokeDialog.close();
}

function showMainInfo(id) {
    let pokemon = pokeData.find(pokemon => pokemon.id === id) || filteredPokemon.find(pokemon => pokemon.id === id);
    let dialogInfoCon = document.getElementById("dialogInfoCon");
    dialogInfoCon.innerHTML = getMainInfoTemplate(pokemon);

    calculateHeightAndWeight(pokemon);
    showAbilities(pokemon);
}

function calculateHeightAndWeight(pokemon) {
    let height = document.getElementById("pokemonHeight");
    let heightCM = pokemon.height / 10;
    let weight = document.getElementById("pokemonWeight");
    let weightKG = pokemon.weight / 10;
    let baseExperience = document.getElementById("baseExperience");

    height.innerHTML = ("<strong>Height: </strong>" + heightCM + " m").replace(".", ",");
    weight.innerHTML = ("<strong>Weight: </strong>" + weightKG + " kg").replace(".", ",");
    baseExperience.innerHTML = "<strong>Base experience: </strong>" + pokemon.base_experience;
}

function showAbilities(pokemon) {
    let allAbilities = pokemon.abilities;
    document.getElementById("abilitiesHeaderCon").innerHTML = getAbilitiesHeaderTemplate();

    for (let index = 0; index < allAbilities.length; index++) {
        document.getElementById("abilitiesCon").innerHTML += getAbilitiesTemplate(pokemon, index);

        if (index < allAbilities.length - 1) {
            document.getElementById(`abilities-${index}`).innerHTML += ",";
        } else if (pokemon.abilities[index] === undefined) {
            document.getElementById(`abilities-${index}`).innerHTML = "";
        }
    }
}

function showStatsInfo(id) {
    let pokemon = pokeData.find(pokemon => pokemon.id === id) || filteredPokemon.find(pokemon => pokemon.id === id);
    let allStats = pokemon.stats;
    document.getElementById("dialogInfoCon").innerHTML = "";

    for (let index = 0; index < allStats.length; index++) {
        let stats = pokemon.stats[index].base_stat;
        document.getElementById("dialogInfoCon").innerHTML += getStatsInfoTemplate(pokemon, index);
        statsBar(stats, index);
    }
}

function statsBar(stats, index) {
    let singleStat = maxStats[index];

    if (stats === singleStat) {
        document.getElementById(`statusBar-${index}`).style = "width: 100%";
    } else {
        document.getElementById(`statusBar-${index}`).style = `width: ${(stats / singleStat) * 100}%`;
    }
}

async function showEvoChain(id) {
    evoChainData = [];
    await fetchEvoChain(id);

    document.getElementById("dialogInfoCon").innerHTML = "";
    document.getElementById("dialogInfoCon").innerHTML = getEvoChainTemplate(evoChainData[0]);

    evoChainUndefined(evoChainData);
    showEvoImg(id);
}

function evoChainUndefined(evoChainData) {
    if (evoChainData[0].evolves_to[0]?.species.name === undefined) {
        document.getElementById("secondEvoCon").innerHTML = "";
    }

    if (evoChainData[0].evolves_to[0]?.evolves_to[0]?.species.name === undefined) {
        document.getElementById("thirdEvoCon").innerHTML = "";
    }
}

async function showEvoImg(id) {
    let firstEvoCon = document.getElementById("firstEvoCon").textContent.trim();
    let secondEvoCon = document.getElementById("secondEvoCon").textContent.trim();
    let thirdEvoCon = document.getElementById("thirdEvoCon").textContent.trim();

    fillEvoChain();
    await showEvoImgForLoop(firstEvoCon, secondEvoCon, thirdEvoCon);
    evoChain = [];
    imgNotAvailable();
}

async function showEvoImgForLoop(firstEvoCon, secondEvoCon, thirdEvoCon) {
    for (let index = 0; index < evoChain.length; index++) {
        let pokeEvoName = evoChain[index];
        if (pokeEvoName === undefined) {
            evoChainUndefined(evoChainData);
            return
        }
        let response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokeEvoName}`);
        let pokemonObj = await response.json();

        showEvoImgHelper(firstEvoCon, secondEvoCon, thirdEvoCon, pokeEvoName, pokemonObj);
    }
}

function fillEvoChain() {
    evoChain.push(evoChainData[0].species.name,
        evoChainData[0]?.evolves_to[0]?.species.name,
        evoChainData[0]?.evolves_to[0]?.evolves_to[0]?.species?.name);
}

function showEvoImgHelper(firstEvoCon, secondEvoCon, thirdEvoCon, pokeEvoName, pokemonObj) {
    if (firstEvoCon.toLowerCase() === pokeEvoName) {
        document.getElementById("firstEvoImgCon").innerHTML = getEvoChainImagesTemplate(pokemonObj);
    } else if (secondEvoCon.toLowerCase() === pokeEvoName) {
        document.getElementById("secondEvoImgCon").innerHTML = getEvoChainImagesTemplate(pokemonObj);
    } else if (thirdEvoCon.toLowerCase() === pokeEvoName) {
        document.getElementById("thirdEvoImgCon").innerHTML = getEvoChainImagesTemplate(pokemonObj);
    }
}

function imgNotAvailable() {
    if (document.getElementById("firstEvoImgCon")?.innerHTML.trim() === "") {
        document.getElementById("firstEvoCon").innerHTML = "";
    }

    if (document.getElementById("secondEvoImgCon")?.innerHTML.trim() === "") {
        document.getElementById("secondEvoCon").innerHTML = "";
    }

    if (document.getElementById("thirdEvoImgCon")?.innerHTML.trim() === "") {
        document.getElementById("thirdEvoCon").innerHTML = "";
    }
}

function findPokemon() {
    let inputValue = document.getElementById("inputField").value.toLowerCase();

    if (inputValue.length < 3) {
        document.getElementById("pokemonResultsContainer").innerHTML = "";
        renderPokemon(pokeData.slice(0, 20));
        return
    } else {
        fetchFoundPokemon(inputValue);
    }
}

async function fetchFoundPokemon(inputValue) {
    let response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=300&offset=0");
    let responseToJson = await response.json();
    let foundPokemon = responseToJson.results.filter(pokemon => pokemon.name.toLowerCase().includes(inputValue));
    let pokemon = await Promise.all(foundPokemon.map(async item => {
        return (await fetch(item.url)).json();
    }));

    emptyHtmlContainer(pokemon);
    findPokemonAndHideBtn(pokemon);
}

function emptyHtmlContainer(pokemon) {
    filteredPokemon = pokemon;
    singlePokeCard.innerHTML = "";
    document.getElementById("pokemonResultsContainer").innerHTML = "";
}

function findPokemonAndHideBtn(pokemon) {
    findSinglePokemon(pokemon);
    findPokemonHelper(pokemon);
    hideLoadMoreBtn(currentIndex + 20);
}

function findSinglePokemon(pokemon) {
    if (pokemon.length === 1) {
        document.getElementById("pokemonResultsContainer").innerHTML = getSinglePokemonTemplate(pokemon[0]);
    }
}

function findPokemonHelper(pokemon) {
    for (let index = 0; index < pokemon.length; index++) {
        let singlepokemon = pokemon[index];

        if (pokemon.length > 1) {
            document.getElementById("pokemonResultsContainer").innerHTML += getSinglePokemonTemplate(singlepokemon);
        }
        hideUndefinedTypes(singlepokemon);
    }
    findPokemonInputEmpty(pokemon);
}

function findPokemonInputEmpty(pokemon) {
    if (pokemon.length === 0) {
        document.getElementById("pokemonResultsContainer").innerHTML = getNotFoundMessageTemplate();
    }
}

function loadMore() {
    let nextIndex = currentIndex + 20;
    limit = 20;
    offset = currentIndex;
    fetchPokemon();

    for (let index = currentIndex; index < nextIndex && index < pokeData.length; index++) {
        let pokemon = pokeData[index];
        singlePokeCard.innerHTML += getSinglePokemonTemplate(pokemon);
        hideUndefinedTypes(pokemon);
    }
    currentIndex = nextIndex;
}

function hideLoadMoreBtn(nextIndex) {
    let loadMoreButton = document.getElementById("loadMore");
    let inputValue = document.getElementById("inputField").value;

    if (nextIndex >= pokeData.length || inputValue.length >= 3 || currentIndex >= 300) {
        loadMoreButton.style = "display: none";
    }
}

function showLoadMoreButton() {
    let loadMoreCon = document.getElementById("loadMoreCon");
    loadMoreCon.innerHTML = getLoadMoreTemplate();

    if (currentIndex === 300) {
        hideLoadMoreBtn();
    }
}

function showNextPokemon(id) {
    let pokemonIndex = pokeData.findIndex(pokemon => pokemon.id === id);
    let filteredPokemonIndex = filteredPokemon.findIndex(pokemon => pokemon.id === id);

    resolveNextPokemonIndex(pokemonIndex, filteredPokemonIndex);

    if (currentPokeIndex < singlePokeCard.children.length - 1) {
        currentPokeIndex++;
        singlePokeDialog.innerHTML = getSinglePokemonDialogTemplate(pokeData[currentPokeIndex]);
        showMainInfo(id + 1);
        hideDialogUndefinedTypes(id + 1);
    } else { showNextResultsPokemon(id) }
    nextLoop(id, filteredPokemonIndex);
}

function resolveNextPokemonIndex(pokemonIndex, filteredPokemonIndex) {
    if (pokemonIndex != -1) {
        currentPokeIndex = pokemonIndex;
    } else {
        currentPokeIndex = filteredPokemonIndex;
    }
}

function nextLoop(id, filteredPokemonIndex) {
    let pokemon = pokeData.find(pokemon => pokemon.id === id);

    if (pokemon?.id === singlePokeCard.children.length) {
        currentPokeIndex = 0;
        id = 1;
        singlePokeDialog.innerHTML = getSinglePokemonDialogTemplate(pokeData[currentPokeIndex]);
        showMainInfo(id);
    } else if (filteredPokemonIndex === filteredPokemon.length - 1) {
        filteredPokemonIndex = 0;
    }
}

function showPrevPokemon(id) {
    let pokemonIndex = pokeData.findIndex(pokemon => pokemon.id === id);
    let filteredPokemonIndex = filteredPokemon.findIndex(pokemon => pokemon.id === id);

    resolvePrevPokemonIndex(pokemonIndex, filteredPokemonIndex);
    showPrevPokemonHelper(id);
    prevLoop(id, filteredPokemonIndex);
}

function resolvePrevPokemonIndex(pokemonIndex, filteredPokemonIndex) {
    if (pokemonIndex != -1) {
        currentPokeIndex = pokemonIndex;
    } else {
        currentPokeIndex = filteredPokemonIndex;
    }
}

function showPrevPokemonHelper(id) {
    if ((currentPokeIndex > 0) && (currentPokeIndex < singlePokeCard.children.length)) {
        currentPokeIndex--;
        singlePokeDialog.innerHTML = getSinglePokemonDialogTemplate(pokeData[currentPokeIndex]);
        showMainInfo(id - 1);
        hideDialogUndefinedTypes(id - 1);
    } else {
        showPrevResultsPokemon(id);
    }
}

function prevLoop(id, filteredPokemonIndex) {
    let pokemonIndex = pokeData.findIndex(pokemon => pokemon.id === id);
    let pokemon = pokeData.find(pokemon => pokemon.id === id);

    if (pokemon?.id === 1 && singlePokeCard.children.length !== 0) {
        currentPokeIndex = singlePokeCard.children.length - 1;
        singlePokeDialog.innerHTML = getSinglePokemonDialogTemplate(pokeData[currentPokeIndex]);
        showMainInfo(currentPokeIndex + 1);
        hideDialogUndefinedTypes(currentPokeIndex + 1);
    } else if (filteredPokemonIndex === 0) {
        filteredPokemonIndex = filteredPokemon.length - 1;
    }
}

function showNextResultsPokemon(id) {
    let filteredPokeIndex = filteredPokemon.findIndex(pokemon => pokemon.id === id);

    if (filteredPokemon.length === 0) {
        return
    } else if (filteredPokeIndex === filteredPokemon.length - 1) {
        showNextResultsPokemonLoop(id, filteredPokeIndex);
    } else if (filteredPokemon.length > 1) {
        filteredPokeIndex++;
        showPokemonInfoAndTypes(filteredPokeIndex);
    }
}

function showNextResultsPokemonLoop(id, filteredPokeIndex) {
    filteredPokeIndex = 0;
    showPokemonInfoAndTypes(filteredPokeIndex);
}

function showPrevResultsPokemon(id) {
    let filteredPokeIndex = filteredPokemon.findIndex(pokemon => pokemon.id === id);

    if (filteredPokeIndex > 0) {
        filteredPokeIndex--;
        showPokemonInfoAndTypes(filteredPokeIndex);
    } else if (filteredPokeIndex === 0) {
        showPrevResultsLoop(id);
    }
}

function showPrevResultsLoop(id) {
    filteredPokeIndex = filteredPokemon.length - 1;
    showPokemonInfoAndTypes(filteredPokeIndex);
}

function showPokemonInfoAndTypes(filteredPokeIndex) {
    singlePokeDialog.innerHTML = getSinglePokemonDialogTemplate(filteredPokemon[filteredPokeIndex]);
    showMainInfo(filteredPokemon[filteredPokeIndex].id);
    hideDialogUndefinedTypes(filteredPokemon[filteredPokeIndex].id);
}

function showFooter() {
    let footerCon = document.getElementById("footer");
    footerCon.innerHTML = getFooterTemplate();
}