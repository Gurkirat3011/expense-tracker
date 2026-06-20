const express = require('express');
const router = express.Router();
const Goal = require('../models/Goal');
const protect = require('../middleware/auth');

// Create Goal
router.post('/', protect, async (req, res) => {
  try {
    const goal = await Goal.create({
      userId: req.user._id,
      title: req.body.title,
      targetAmount: req.body.targetAmount,
      savedAmount: req.body.savedAmount || 0,
      deadline: req.body.deadline
    });

    res.status(201).json({
      success: true,
      goal
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// Get All Goals
router.get('/', protect, async (req, res) => {
  try {
    const goals = await Goal.find({
      userId: req.user._id
    });

    res.json({
      success: true,
      goals
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// Update Goal
router.put('/:id', protect, async (req, res) => {
  try {
    const goal = await Goal.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      success: true,
      goal
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// Delete Goal
router.delete('/:id', protect, async (req, res) => {
  try {
    await Goal.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Goal deleted'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

module.exports = router;