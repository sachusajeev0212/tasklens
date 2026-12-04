const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema(
  {
    id: { type: mongoose.Schema.Types.Mixed, required: true },
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false }
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    authorId: { type: String },
    authorName: { type: String, required: true },
    authorRole: { type: String, default: 'employee' },
    text: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    status: {
      type: String,
      enum: ['To Do', 'In Progress', 'In Review', 'Completed'],
      default: 'To Do'
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium'
    },
    category: {
      type: String,
      default: 'Frontend',
      trim: true
    },
    sprint: {
      type: String,
      default: 'Sprint 24',
      trim: true
    },
    dueDate: {
      type: String,
      default: null
    },
    assigneeId: {
      type: String,
      default: null
    },
    assignee: {
      id: { type: String, default: null },
      name: { type: String, default: 'Unassigned' },
      email: { type: String, default: '' },
      department: { type: String, default: '' }
    },
    createdBy: {
      id: { type: String, default: null },
      name: { type: String, default: 'Manager' }
    },
    tags: {
      type: [String],
      default: []
    },
    subtasks: {
      type: [subtaskSchema],
      default: []
    },
    comments: {
      type: [commentSchema],
      default: []
    },
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model('Task', taskSchema, 'tasks');
