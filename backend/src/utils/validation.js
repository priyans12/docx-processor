const Joi = require('joi');

// Template validation schema
const templateSchema = Joi.object({
  header: Joi.object({
    enabled: Joi.boolean().required(),
    content: Joi.string().allow('').max(1000),
    logo: Joi.object({
      url: Joi.string().allow(''),
      position: Joi.string().valid('left', 'center', 'right').default('left'),
      width: Joi.number().min(10).max(500).default(100),
      height: Joi.number().min(10).max(500).default(50),
    }),
    backgroundColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).default('#ffffff'),
    textColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).default('#000000'),
    fontSize: Joi.number().min(8).max(72).default(12),
    fontFamily: Joi.string().max(50).default('Arial'),
    padding: Joi.object({
      top: Joi.number().min(0).max(100).default(10),
      bottom: Joi.number().min(0).max(100).default(10),
      left: Joi.number().min(0).max(100).default(20),
      right: Joi.number().min(0).max(100).default(20),
    }),
  }),
  footer: Joi.object({
    enabled: Joi.boolean().required(),
    content: Joi.string().allow('').max(1000),
    logo: Joi.object({
      url: Joi.string().allow(''),
      position: Joi.string().valid('left', 'center', 'right').default('right'),
      width: Joi.number().min(10).max(500).default(80),
      height: Joi.number().min(10).max(500).default(40),
    }),
    backgroundColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).default('#ffffff'),
    textColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).default('#000000'),
    fontSize: Joi.number().min(8).max(72).default(10),
    fontFamily: Joi.string().max(50).default('Arial'),
    padding: Joi.object({
      top: Joi.number().min(0).max(100).default(10),
      bottom: Joi.number().min(0).max(100).default(10),
      left: Joi.number().min(0).max(100).default(20),
      right: Joi.number().min(0).max(100).default(20),
    }),
    pageNumbers: Joi.boolean().default(true),
  }),
  document: Joi.object({
    margins: Joi.object({
      top: Joi.number().min(0).max(200).default(72),
      bottom: Joi.number().min(0).max(200).default(72),
      left: Joi.number().min(0).max(200).default(72),
      right: Joi.number().min(0).max(200).default(72),
    }),
    pageSize: Joi.string().valid('A4', 'Letter', 'Legal', 'A3', 'A5').default('A4'),
    orientation: Joi.string().valid('portrait', 'landscape').default('portrait'),
    lineSpacing: Joi.number().min(0.5).max(3).default(1.15),
    paragraphSpacing: Joi.number().min(0).max(50).default(6),
    fontFamily: Joi.string().max(50).default('Calibri'),
    fontSize: Joi.number().min(8).max(72).default(11),
    backgroundColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).default('#ffffff'),
  }),
  replacements: Joi.array().items(
    Joi.object({
      find: Joi.string().required().max(200),
      replace: Joi.string().required().max(500),
      caseSensitive: Joi.boolean().default(false),
      wholeWord: Joi.boolean().default(false),
    })
  ).default([]),
});

// File validation
const validateFiles = (files) => {
  const errors = [];
  
  if (!files || files.length === 0) {
    errors.push('No files provided');
    return errors;
  }

  files.forEach((file, index) => {
    if (!file.id || !file.name) {
      errors.push(`File ${index + 1}: Missing required fields`);
    }
    
    if (!file.name.toLowerCase().endsWith('.docx')) {
      errors.push(`File ${index + 1}: Only DOCX files are supported`);
    }
  });

  return errors;
};

// Template validation middleware
const validateTemplate = (req, res, next) => {
  const { error, value } = templateSchema.validate(req.body.template, {
    allowUnknown: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid template configuration',
      errors: error.details.map(detail => detail.message),
    });
  }

  req.body.template = value;
  next();
};

module.exports = {
  templateSchema,
  validateFiles,
  validateTemplate,
};