const express = require('express');
const mongoose = require('mongoose');
const Pokemon = require('../models/Pokemon');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { pokemonSchema } = require('../utils/validation');

const router = express.Router();

/**
 * @swagger
 * /pokemon:
 *   get:
 *     summary: Retrieve a list of Pokemon
 *     tags: [Pokemon]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Search by name (case-insensitive, partial match)
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: Filter by Pokemon type (case-insensitive)
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [name, hp, attack, defense, specialAttack, specialDefense, speed]
 *         description: Field to sort by
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Sort order
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: A paginated list of Pokemon
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 pages:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Pokemon'
 */
router.get('/', async (req, res) => {
  try {
    const { name, type, sort, order, page = 1, limit = 20 } = req.query;

    const query = {};

    // Search by name
    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }

    // Filter by type
    if (type) {
      query.types = { $regex: new RegExp('^' + type + '$', 'i') };
    }

    // Build sort
    let sortField = sort || 'name';
    const sortOrder = order === 'desc' ? -1 : 1;
    
    // Map stats to stats.field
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

/**
 * @swagger
 * /pokemon/{id}:
 *   get:
 *     summary: Get a single Pokemon by ID or Name
 *     tags: [Pokemon]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The Pokemon ID or Name
 *     responses:
 *       200:
 *         description: Pokemon details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Pokemon'
 *       404:
 *         description: Pokemon not found
 *       500:
 *         description: Server error
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let pokemon;

    if (mongoose.Types.ObjectId.isValid(id)) {
      pokemon = await Pokemon.findById(id);
    } else {
      // Allow searching by exact name if not a valid ObjectID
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

/**
 * @swagger
 * /pokemon:
 *   post:
 *     summary: Create a new Pokemon
 *     tags: [Pokemon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PokemonInput'
 *     responses:
 *       201:
 *         description: Pokemon created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Pokemon'
 *       400:
 *         description: Validation error or Pokemon name already exists
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /pokemon/{id}:
 *   put:
 *     summary: Update an existing Pokemon
 *     tags: [Pokemon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The Pokemon ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PokemonInput'
 *     responses:
 *       200:
 *         description: Pokemon updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Pokemon'
 *       400:
 *         description: Validation error or Pokemon name already exists
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Pokemon not found
 *       500:
 *         description: Server error
 */
router.put('/:id', auth, validate(pokemonSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, types, stats, abilities, sprite } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid Pokemon ID format' });
    }

    // Check if name is taken by another Pokemon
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

/**
 * @swagger
 * /pokemon/{id}:
 *   delete:
 *     summary: Delete a Pokemon
 *     tags: [Pokemon]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The Pokemon ID
 *     responses:
 *       200:
 *         description: Pokemon deleted successfully
 *       400:
 *         description: Invalid Pokemon ID format
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Pokemon not found
 *       500:
 *         description: Server error
 */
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
