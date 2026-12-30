const User = require('../models/user.model');

const getById = async (id) => {
  const user = await User.findById(id)
    .select('-refreshToken -email')
    .populate('teams', 'name');
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  return user;
};

const updateProfile = async (userId, updates) => {
  // Sanitize array fields — remove duplicates and empty strings
  ['skills', 'interests', 'availability'].forEach((field) => {
    if (updates[field]) {
      updates[field] = [...new Set(updates[field].filter(Boolean))];
    }
  });

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  ).select('-refreshToken');

  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  return user;
};

const search = async ({ skills, role, q }) => {
  const query = {};

  // Filter by role
  if (role) {
    query.role = role;
  }

  // Filter by skills — match any skill in the array
  if (skills) {
    const skillArray = skills.split(',').map((s) => s.trim());
    query.skills = { $in: skillArray };
  }

  // Search by name or college (case-insensitive)
  if (q) {
    // Escape user input so it is matched literally (avoids regex errors and ReDoS)
    const pattern = String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { name: { $regex: pattern, $options: 'i' } },
      { college: { $regex: pattern, $options: 'i' } },
    ];
  }

  const users = await User.find(query)
    .select('-refreshToken -email')
    .limit(20)
    .sort({ createdAt: -1 });

  return users;
};

const getTeams = async (userId) => {
  const user = await User.findById(userId)
    .populate({
      path: 'teams',
      select: 'name hackathon isOpen maxSize members leader',
      populate: { path: 'hackathon', select: 'title startDate mode' },
    })
    .select('teams');

  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  return user.teams;
};

module.exports = { getById, updateProfile, search, getTeams };