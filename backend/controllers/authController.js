const User = require('../models/User');

const syncUser = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    // We expect req.user to have firebaseUid populated by verifyFirebaseToken
    const firebaseUid = req.user.firebaseUid;

    if (!firebaseUid) {
      return res.status(400).json({ success: false, message: 'Firebase UID missing' });
    }

    let user = await User.findOne({ firebaseUid });

    if (!user) {
      // Check if this is the first user
      const userCount = await User.countDocuments();
      const role = userCount === 0 ? 'admin' : (req.body.role || 'member');
      
      user = await User.create({
        firebaseUid,
        name: name || req.user.email.split('@')[0],
        email: email || req.user.email,
        role
      });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}, 'name email role');
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

module.exports = { syncUser, getAllUsers };
