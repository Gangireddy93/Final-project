const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated.' });
    }

    // Owner and Admin always have super-access
    if (req.user.role === 'owner' || req.user.role === 'admin') {
      return next();
    }

    // Check if user's role is in the allowed list
    if (roles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).json({
      message: `Access denied. Role '${req.user.role}' is not authorized to access this resource.`
    });
  };
};

module.exports = { authorize };

