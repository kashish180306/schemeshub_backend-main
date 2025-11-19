const Scheme = require('../models/schemes');
const { uploadToS3, deleteFromS3 } = require('../utils/s3');
const Joi = require('joi');

const schemeSchema = Joi.object({
  name: Joi.string().required(),
  category: Joi.string().required(),
  details: Joi.string().required(),
  content: Joi.string().allow(""),
  link: Joi.string().allow("")
});

exports.listSchemes = async (req, res) => {
  const page = parseInt(req.query.page || 1);
  const limit = parseInt(req.query.limit || 20);

  const data = await Scheme.find()
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Scheme.countDocuments();

  res.json({ data, page, limit, total });
};

exports.getScheme = async (req, res) => {
  const data = await Scheme.findById(req.params.id);
  if (!data) return res.status(404).json({ error: "Not found" });
  res.json(data);
};

exports.createScheme = async (req, res) => {
  const payload = {
    name: req.body.name,
    category: req.body.category,
    details: req.body.details,
    content: req.body.content || "",
    link: req.body.link || ""
  };

  const { error } = schemeSchema.validate(payload);
  if (error) return res.status(400).json({ error: error.message });

  let imageUrl = "";
  let imageKey = "";

  if (req.file) {
    const uploaded = await uploadToS3(req.file);
    imageUrl = uploaded.Location;
    imageKey = uploaded.Key;
  }

  const scheme = await Scheme.create({ ...payload, imageUrl, imageKey });
  res.status(201).json(scheme);
};

exports.updateScheme = async (req, res) => {
  const scheme = await Scheme.findById(req.params.id);
  if (!scheme) return res.status(404).json({ error: "Not found" });

  const update = req.body;

  if (req.file) {
    if (scheme.imageKey) await deleteFromS3(scheme.imageKey);
    const uploaded = await uploadToS3(req.file);
    update.imageUrl = uploaded.Location;
    update.imageKey = uploaded.Key;
  }

  Object.assign(scheme, update);
  await scheme.save();

  res.json(scheme);
};

exports.deleteScheme = async (req, res) => {
  const scheme = await Scheme.findById(req.params.id);
  if (!scheme) return res.status(404).json({ error: "Not found" });

  if (scheme.imageKey) await deleteFromS3(scheme.imageKey);

  await scheme.deleteOne();
  res.json({ ok: true });
};
