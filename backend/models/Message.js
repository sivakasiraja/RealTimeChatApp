const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 1
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 1
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: false
  }
);

// Keep a minimal, explicit validation surface.
messageSchema.pre('validate', function (next) {
  if (typeof this.username === 'string') this.username = this.username.trim();
  if (typeof this.message === 'string') this.message = this.message.trim();
  next();
});

module.exports = mongoose.model('Message', messageSchema);

