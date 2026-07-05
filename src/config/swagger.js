const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PokeMERN API',
      version: '1.0.0',
      description: 'A backend API for managing Pokemon data, seeded from PokeAPI and stored in MongoDB. Features authentication, validation, search, filter, sort, pagination, and Swagger docs.',
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token in the format: Bearer <token>',
        },
      },
      schemas: {
        Pokemon: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'The auto-generated MongoDB ID',
            },
            name: {
              type: 'string',
              description: 'Pokemon name',
            },
            types: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Types of the Pokemon (e.g. grass, poison)',
            },
            stats: {
              type: 'object',
              properties: {
                hp: { type: 'integer' },
                attack: { type: 'integer' },
                defense: { type: 'integer' },
                specialAttack: { type: 'integer' },
                specialDefense: { type: 'integer' },
                speed: { type: 'integer' },
              },
            },
            abilities: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Abilities of the Pokemon',
            },
            sprite: {
              type: 'string',
              description: 'URL to the Pokemon sprite image',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        PokemonInput: {
          type: 'object',
          required: ['name', 'types', 'stats', 'abilities', 'sprite'],
          properties: {
            name: {
              type: 'string',
            },
            types: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            stats: {
              type: 'object',
              required: ['hp', 'attack', 'defense', 'specialAttack', 'specialDefense', 'speed'],
              properties: {
                hp: { type: 'integer', minimum: 0 },
                attack: { type: 'integer', minimum: 0 },
                defense: { type: 'integer', minimum: 0 },
                specialAttack: { type: 'integer', minimum: 0 },
                specialDefense: { type: 'integer', minimum: 0 },
                speed: { type: 'integer', minimum: 0 },
              },
            },
            abilities: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            sprite: {
              type: 'string',
              format: 'uri',
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'], // Path to the API docs
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
