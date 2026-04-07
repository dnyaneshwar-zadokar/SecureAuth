const User = require('../models/User');
const AppError = require('../utils/AppError');

exports.updateUserProfile = async (userId, name, email) => {
  const userFields = {};
  if (name) userFields.name = name;
  if (email) userFields.email = email;

  const user = await User.findByIdAndUpdate(userId, userFields, {
    new: true,
    runValidators: true
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

exports.deleteUserAccount = async (userId) => {
  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return true;
};
