const { createClerkClient, verifyToken } = require('@clerk/backend');
const User = require('../models/User');

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
      authorizedParties: [
        process.env.FRONTEND_URL,
        'http://localhost:5173',
        'http://localhost:5174',
      ],
    });
    const clerkUserId = payload.sub;

    // Find or create a MongoDB user linked to this Clerk user
    let user = await User.findOne({ clerkId: clerkUserId });

    if (!user) {
      // First time this Clerk user hits our API — fetch their info and create a record
      const clerkUser = await clerkClient.users.getUser(clerkUserId);
      const email = clerkUser.emailAddresses[0]?.emailAddress || '';
      const name = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || email;

      user = await User.create({
        clerkId: clerkUserId,
        name,
        email,
        password: 'clerk-managed',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token invalid', error: error.message });
  }
};

module.exports = protect;
