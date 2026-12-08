const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'] },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: { type: String, required: [true, 'Password is required'], select: false },
  phone: { type: String, default: '' },
  role: {
    type: String,
    enum: ['customer', 'agent', 'admin'],
    default: 'customer'
  }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
