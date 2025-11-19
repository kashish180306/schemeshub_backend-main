const mongoose = require('mongoose');

const SchemeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  details: { type: String, required: true },
  content: { type: String, default: "" },
  link: { type: String, default: "" },
  imageUrl: { type: String, default: "" },
  imageKey: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model('Scheme', SchemeSchema);
