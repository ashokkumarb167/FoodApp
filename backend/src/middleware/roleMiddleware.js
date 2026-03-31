// Middleware to check if user is platform admin
const isPlatformAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'platform_admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Platform admin only.' });
    }
};

// Middleware to check if user is admin (legacy support)
const isAdmin = (req, res, next) => {
    if (req.user && (req.user.role === 'platform_admin' || req.user.role === 'admin')) {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admin only.' });
    }
};

// Middleware to check if user is rider
const isRider = (req, res, next) => {
    if (req.user && req.user.role === 'rider') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Rider only.' });
    }
};

// Middleware to check if user is customer
const isCustomer = (req, res, next) => {
    if (req.user && req.user.role === 'customer') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Customer only.' });
    }
};

// Middleware to check if user is platform admin or rider
const isAdminOrRider = (req, res, next) => {
    if (req.user && (req.user.role === 'platform_admin' || req.user.role === 'admin' || req.user.role === 'rider')) {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admin or Rider only.' });
    }
};

// Middleware to check if user is accessing their own resource
const isOwner = (paramName = 'id') => {
    return (req, res, next) => {
        if (req.user && (req.user.role === 'platform_admin' || req.user.role === 'admin' || req.user._id.toString() === req.params[paramName])) {
            next();
        } else {
            res.status(403).json({ message: 'Access denied. Not authorized.' });
        }
    };
};

module.exports = {
    isPlatformAdmin,
    isAdmin,
    isRider,
    isCustomer,
    isAdminOrRider,
    isOwner
};
