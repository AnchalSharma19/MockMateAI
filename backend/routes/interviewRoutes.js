const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const InterviewSession = require('../models/InterviewSession');
const { generateQuestions, evaluateAnswer, generateOverallReport } = require('../services/geminiService');

// POST /api/interview/start — Generate questions & create session
router.post('/start', protect, async (req, res) => {
  try {
    const { jobRole, resumeText } = req.body;
    if (!jobRole) return res.status(400).json({ message: 'Job role is required' });

    const generated = await generateQuestions(jobRole, resumeText);

    const questions = [
      ...generated.technical.map(q => ({ category: 'technical', question: q.question })),
      ...generated.hr.map(q => ({ category: 'hr', question: q.question })),
      ...generated.coding.map(q => ({ category: 'coding', question: q.question })),
    ];

    const session = await InterviewSession.create({
      user: req.userId,
      jobRole,
      resumeText: resumeText || '',
      questions,
    });

    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/interview/:id/answer — Submit answer for a question
router.post('/:id/answer', protect, async (req, res) => {
  try {
    const { questionId, answer } = req.body;
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.userId });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const questionDoc = session.questions.id(questionId);
    if (!questionDoc) return res.status(404).json({ message: 'Question not found' });

    questionDoc.userAnswer = answer;
    const evaluation = await evaluateAnswer(
      questionDoc.question, answer, session.jobRole, questionDoc.category
    );
    questionDoc.evaluation = evaluation;

    await session.save();
    res.json({ evaluation, questionId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/interview/:id/complete — Finalize session & get overall report
router.post('/:id/complete', protect, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.userId });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const report = await generateOverallReport(session.jobRole, session.questions);
    session.overallScore = report.overallScore;
    session.confidenceScore = report.confidenceScore;
    session.weaknesses = report.weaknesses;
    session.strengths = report.strengths;
    session.status = 'completed';

    await session.save();
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/interview/sessions — Get all sessions for user
router.get('/sessions', protect, async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ user: req.userId })
      .select('jobRole overallScore confidenceScore status createdAt')
      .sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/interview/:id — Get single session details
router.get('/:id', protect, async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.userId });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
