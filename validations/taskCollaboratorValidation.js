import Joi from 'joi';

const addCollaboratorSchema = Joi.object({
  email: Joi.string().email().required(),
  role: Joi.string().valid('editor', 'viewer').required(),
});

export {addCollaboratorSchema};
