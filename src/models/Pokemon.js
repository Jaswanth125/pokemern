const mongoose = require('mongoose');

const pokemonSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  types: {
    type: [String],
    required: true
  },
  stats: {
    hp: { type: Number, required: true, default: 0 },
    attack: { type: Number, required: true, default: 0 },
    defense: { type: Number, required: true, default: 0 },
    specialAttack: { type: Number, required: true, default: 0 },
    specialDefense: { type: Number, required: true, default: 0 },
    speed: { type: Number, required: true, default: 0 }
  },
  abilities: {
    type: [String],
    required: true
  },
  sprite: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Pokemon', pokemonSchema);
