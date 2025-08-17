const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    trim: true,
    lowercase: true,
    required: function () {
      return !this.mobile;
    },
    unique: true,
    sparse: true,
    match: [/.+\@.+\..+/, 'Please fill a valid email address'],
  },
  mobile: {
    type: String,
    trim: true,
    required: function () {
      return !this.email;
    },
    unique: true,
    sparse: true,
    match: [/^\d{10,15}$/, 'Please fill a valid mobile number'],
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);