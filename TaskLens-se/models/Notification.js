const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, default: 'info' },
    taskId: { type: String, default: null },
    recipientId: { type: String, default: null },
    read: { type: Boolean, default: false },
    time: { type: String, default: 'Just now' }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model('Notification', notificationSchema, 'notifications');
