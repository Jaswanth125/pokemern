const Joi = require('joi');

const userSchema = Joi.object({
  username: Joi.string().min(3).max(30).required().messages({
    'string.empty': 'Username is required',
    'string.min': 'Username must be at least 3 characters long',
    'string.max': 'Username cannot exceed 30 characters'
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 6 characters long'
  })
});

const pokemonSchema = Joi.object({
  name: Joi.string().trim().required().messages({
    'string.empty': 'Pokemon name is required'
  }),
  types: Joi.array().items(Joi.string().trim().required()).min(1).required().messages({
    'array.min': 'At least one type is required'
  }),
  stats: Joi.object({
    hp: Joi.number().min(0).required(),
    attack: Joi.number().min(0).required(),
    defense: Joi.number().min(0).required(),
    specialAttack: Joi.number().min(0).required(),
    specialDefense: Joi.number().min(0).required(),
    speed: Joi.number().min(0).required()
  }).required().messages({
    'object.base': 'Stats must be an object containing hp, attack, defense, specialAttack, specialDefense, speed'
  }),
  abilities: Joi.array().items(Joi.string().trim().required()).required().messages({
    'array.base': 'Abilities must be an array'
  }),
  sprite: Joi.string().uri().allow('').required().messages({
    'string.empty': 'Sprite URL is required',
    'string.uri': 'Sprite must be a valid URL'
  })
});

module.exports = {
  userSchema,
  pokemonSchema
};
