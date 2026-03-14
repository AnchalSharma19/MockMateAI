const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  category: { type: String, enum: ['technical', 'hr', 'coding'], required: true },
  question: { type: String, required: true },
  userAnswer: { type: String, default: '' },
  evaluation: {
    accuracyScore: { type: Number, default: 0 },
    clarityScore: { type: Number, default: 0 },
    feedback: { type: String, default: '' },
    suggestions: [String],
  },
});

const interviewSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobRole: { type: String, required: true },
  resumeText: { type: String, default: '' },
  questions: [questionSchema],
  overallScore: { type: Number, default: 0 },
  confidenceScore: { type: Number, default: 0 },
  weaknesses: [String],
  strengths: [String],
  status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
}, { timestamps: true });

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
