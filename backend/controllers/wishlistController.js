const User = require('../models/User');

// GET /api/wishlist
const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/wishlist/:productId — toggle (add if not there, remove if already there)
const toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const index = user.wishlist.indexOf(req.params.productId);

    if (index === -1) {
      user.wishlist.push(req.params.productId);
    } else {
      user.wishlist.splice(index, 1);
    }

    await user.save();
    const updated = await User.findById(req.user._id).populate('wishlist');
    res.json({ wishlist: updated.wishlist, added: index === -1 });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getWishlist, toggleWishlist };
