const express = require('express');
const mongoose = require('mongoose');
const Pokemon = require('../models/Pokemon');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { pokemonSchema } = require('../utils/validation');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { name, type, sort, order, page = 1, limit = 20 } = req.query;

    const query = {};

    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }

    if (type) {
      query.types = { $regex: new RegExp('^' + type + '$', 'i') };
    }

    let sortField = sort || 'name';
    const sortOrder = order === 'desc' ? -1 : 1;
    
    if (['hp', 'attack', 'defense', 'specialAttack', 'specialDefense', 'speed'].includes(sortField)) {
      sortField = `stats.${sortField}`;
    }

    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    const skip = (parsedPage - 1) * parsedLimit;

    const total = await Pokemon.countDocuments(query);
    const data = await Pokemon.find(query)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(parsedLimit);

    res.status(200).json({
      total,
      page: parsedPage,
      pages: Math.ceil(total / parsedLimit),
      limit: parsedLimit,
      data
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let pokemon;

    if (mongoose.Types.ObjectId.isValid(id)) {
      pokemon = await Pokemon.findById(id);
    } else {
      pokemon = await Pokemon.findOne({ name: { $regex: new RegExp('^' + id + '$', 'i') } });
    }

    if (!pokemon) {
      return res.status(404).json({ message: 'Pokemon not found' });
    }

    res.status(200).json(pokemon);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', auth, validate(pokemonSchema), async (req, res) => {
  try {
    const { name, types, stats, abilities, sprite } = req.body;

    const existingPokemon = await Pokemon.findOne({ name: { $regex: new RegExp('^' + name.trim() + '$', 'i') } });
    if (existingPokemon) {
      return res.status(400).json({ message: 'Pokemon with this name already exists' });
    }

    const pokemon = new Pokemon({
      name,
      types,
      stats,
      abilities,
      sprite
    });

    await pokemon.save();
    res.status(201).json(pokemon);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:id', auth, validate(pokemonSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, types, stats, abilities, sprite } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid Pokemon ID format' });
    }

    const existingWithName = await Pokemon.findOne({
      name: { $regex: new RegExp('^' + name.trim() + '$', 'i') },
      _id: { $ne: id }
    });
    if (existingWithName) {
      return res.status(400).json({ message: 'Another Pokemon with this name already exists' });
    }

    const pokemon = await Pokemon.findByIdAndUpdate(
      id,
      { name, types, stats, abilities, sprite },
      { new: true, runValidators: true }
    );

    if (!pokemon) {
      return res.status(404).json({ message: 'Pokemon not found' });
    }

    res.status(200).json(pokemon);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid Pokemon ID format' });
    }

    const pokemon = await Pokemon.findByIdAndDelete(id);

    if (!pokemon) {
      return res.status(404).json({ message: 'Pokemon not found' });
    }

    res.status(200).json({ message: 'Pokemon deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
