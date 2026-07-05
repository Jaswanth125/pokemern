require('dotenv').config();
const mongoose = require('mongoose');
const axios = require('axios');
const connectDB = require('../src/config/db');
const Pokemon = require('../src/models/Pokemon');

const seedPokemon = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('Clearing existing Pokemon data...');
    await Pokemon.deleteMany({});
    console.log('Existing Pokemon data cleared.');

    console.log('Fetching Pokemon list from PokeAPI...');
    const listResponse = await axios.get('https://pokeapi.co/api/v2/pokemon?limit=151');
    const pokemonList = listResponse.data.results;

    console.log(`Found ${pokemonList.length} Pokemon. Fetching details...`);
    
    const seededData = [];
    
    // Fetch details sequentially to avoid hammering the API
    for (let i = 0; i < pokemonList.length; i++) {
      const p = pokemonList[i];
      try {
        console.log(`[${i + 1}/151] Fetching details for ${p.name}...`);
        const detailResponse = await axios.get(p.url);
        const details = detailResponse.data;

        // Map stats
        const getStatValue = (statsArray, name) => {
          const statObj = statsArray.find(s => s.stat.name === name);
          return statObj ? statObj.base_stat : 0;
        };

        const stats = {
          hp: getStatValue(details.stats, 'hp'),
          attack: getStatValue(details.stats, 'attack'),
          defense: getStatValue(details.stats, 'defense'),
          specialAttack: getStatValue(details.stats, 'special-attack'),
          specialDefense: getStatValue(details.stats, 'special-defense'),
          speed: getStatValue(details.stats, 'speed')
        };

        // Map types and abilities
        const types = details.types.map(t => t.type.name);
        const abilities = details.abilities.map(a => a.ability.name);

        // Map sprite
        const sprite = details.sprites.front_default || 
                       (details.sprites.other && details.sprites.other['official-artwork'] && details.sprites.other['official-artwork'].front_default) || 
                       '';

        seededData.push({
          name: details.name,
          types,
          stats,
          abilities,
          sprite
        });
      } catch (err) {
        console.error(`Failed to fetch details for ${p.name}: ${err.message}`);
      }
    }

    console.log(`Saving ${seededData.length} Pokemon to database...`);
    await Pokemon.insertMany(seededData);
    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedPokemon();
