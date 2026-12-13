// @ts-nocheck
function getSinglePokemonTemplate(pokemon) {
    return `<button data-id="card" onclick="openSinglePokemonDialog(${pokemon.id})" aria-label="open_dialog"
                    class="thumbnail-buttons ${pokemon.types[0].type.name} ${pokemon.types[1]?.type.name}">
                <div class="pokemon-name-con">
                    <h2># ${pokemon.id}</h2>
                    <h2>${pokemon.forms[0].name.charAt(0).toUpperCase() + pokemon.forms[0].name.slice(1)}</h2>
                </div>

                <div class="poke-img-con">
                    <img data-id="card-image" class="poke-img" src="${pokemon.sprites.other["dream_world"].front_default}">
                </div>

                <div class="type-con">
                    <p class="single-type ${pokemon.types[0].type.name}">${pokemon.types[0].type.name}</p>
                    <p class="second-type ${pokemon.types[1]?.type.name}" id="secondType-${pokemon.id}">${pokemon.types[1]?.type.name}</p>
                </div>
            </button>
           `
}

function getSinglePokemonDialogTemplate(pokemon) {
    return `<div class="single-pokemon-card-main" data-id="overlay-pokemon-name">
                <div class="dialog-header">
                    <h2># ${pokemon.id}</h2>
                    <h2 class="dialog-poke-name">${pokemon.forms[0].name.charAt(0).toUpperCase() + pokemon.forms[0].name.slice(1)}</h2>
                    <button data-id="close-dialog-button" aria-label="close_dialog" onclick="closeDialog()" class="close-dialog-x">X</button>
                </div>

                <div class="dialog-poke-img-con ${pokemon.types[0].type.name} ${pokemon.types[1]?.type.name}">
                    <button data-id="prev-button" onclick="showPrevPokemon(${pokemon.id})" aria-label="prev_pokemon" id="prevPokemonBtn" class="prev-pokemon"><</button>
                    <img data-id="dialog-image" class="dialog-poke-img" src="${pokemon.sprites.other["dream_world"].front_default}">
                    <button data-id="next-button" onclick="showNextPokemon(${pokemon.id})" aria-label="next_pokemon" id="nextPokemonBtn" class="next-pokemon">></button>
                </div>

                <div class="dialog-type-con">
                    <p class="dialog-single-type ${pokemon.types[0].type.name}" id="dialogSingleType">${pokemon.types[0].type.name}</p>
                    <p class="dialog-second-type ${pokemon.types[1]?.type.name}" id="dialogSecondType-${pokemon.id}">${pokemon.types[1]?.type.name}</p>
                </div>

                <nav class="nav-con">
                    <button onclick="showMainInfo(${pokemon.id})" aria-label="show_main_info" id="mainInfo" class="nav-con-btn">Main</button>

                    <div class="separator"></div>

                    <button onclick="showStatsInfo(${pokemon.id})" aria-label="show_stats_info" id="statsInfo" class="nav-con-btn">Stats</button>

                    <div class="separator"></div>

                    <button onclick="showEvoChain(${pokemon.id})" aria-label="show_evo_chain" id="evoChainInfo" class="nav-con-btn">Evo Chain</button>
                </nav>

                <div id="dialogInfoCon" class="dialog-info-con">
                
                </div>
            </div>
           `
}

function getMainInfoTemplate(pokemon) {
    return `<div class="height-and-weight">
                <p class="height" id="pokemonHeight"></p>
                <p class="weight" id="pokemonWeight"></p>
                <p class="base-experience" id="baseExperience"></p>

                <div id="allAbilities" class="all-abilities">
                    <div id="abilitiesHeaderCon" class="abilities-header-con"></div>
                    <div id="abilitiesCon" class="abilities-con">
                                            
                    </div>
                </div>
            </div>
           `
}

function getAbilitiesHeaderTemplate() {
    return `<p class='abilities-header'><strong>Abilities: </strong></p>
           `
}

function getAbilitiesTemplate(pokemon, index) {
    return `<p id="abilities-${index}" class="abilities">${pokemon.abilities[index].ability.name}</p>
           `
}

function getStatsInfoTemplate(pokemon, index) {
    return `<div class="stats-con">
                <div class="stats-name-con"><strong>
                    ${pokemon.stats[index].stat.name.charAt(0).toUpperCase() + pokemon.stats[index].stat.name.slice(1)}</strong>
                </div>
               
                <div class="status">
                    <div id="statusBar-${index}" class="status-bar" role="statusbar" style="width: 0%">
                        
                    </div>

                    <div class="stats-points">
                        ${pokemon.stats[index].base_stat}/${maxStats[index]}
                    </div>
                </div>
            </div>
           `
}

function getEvoChainImagesTemplate(pokemonObj) {
    return `<img class="evo-chain-img" src="${pokemonObj.sprites.other["dream_world"].front_default}">
           `
}

function getEvoChainTemplate(pokemon, index) {
    return `<div id="evoCon" class="evo-con">                
                <div id="firstEvoCon" class="single-evo-con">
                    <div id="firstEvoImgCon">
                    
                    </div>

                    <p class="evo-names">${pokemon.species.name.charAt(0).toUpperCase() + 
                                           pokemon.species.name.slice(1)}
                    </p>
                </div>

                <div id="secondEvoCon" class="single-evo-con">
                    <div id="secondEvoImgCon">
                    
                    </div>
                    
                    <p class="evo-names">${pokemon.evolves_to[0]?.species.name.charAt(0).toUpperCase() + 
                                           pokemon.evolves_to[0]?.species.name.slice(1)}
                    </p>
                </div>

                <div id="thirdEvoCon" class="single-evo-con">
                    <div id="thirdEvoImgCon">
                    
                    </div>

                    <p class="evo-names">${pokemon.evolves_to[0]?.evolves_to[0]?.species.name.charAt(0).toUpperCase() + 
                                           pokemon.evolves_to[0]?.evolves_to[0]?.species.name.slice(1)}
                    </p>
                </div>
            </div>
           `
}

function getLoadMoreTemplate() {
    return `<button data-id="load-more-button" onclick="loadMore()" id="loadMore" aria-label="load_more_pokemon" class="load-more-button">
                Show more pokemon
            </button>
           `
}

function getNotFoundMessageTemplate() {
    return `<div data-id="not-found" class="not-found-message">
                <img class="pokemon-not-found" src="./pokemon-not-found.png" alt="Pokemon not found">
            </div>
           `
}

function getFooterTemplate() {
    return `<div class="footer">
                <p class="footer-text">Created with ♥️ by Marija Galiot 2026</p>
            </div>
           `
}


