const admin = require('../config/firebase');
const User = require('../models/User');

const verifyFirebaseToken = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Find user in DB and attach to req
    const user = await User.findOne({ firebaseUid: decodedToken.uid });
    
    if (!user) {
      // In case the user hasn't synced yet, we can attach the decoded token temporarily
      // But typically, they should sync first
      req.user = { firebaseUid: decodedToken.uid, email: decodedToken.email };
    } else {
      req.user = user;
    }
    
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

module.exports = { verifyFirebaseToken };
