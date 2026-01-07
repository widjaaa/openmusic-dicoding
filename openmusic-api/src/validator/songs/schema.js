const Joi = require("joi");

const SongPayloadSchema = Joi.object({
  title: Joi.string().required(),
  year: Joi.number().integer().required(),
  genre: Joi.string().required(),
  performer: Joi.string().required(),
  duration: Joi.number(), // Opsional (boleh tidak diisi)
  albumId: Joi.string(), // Opsional (boleh tidak diisi)
});

module.exports = { SongPayloadSchema };
