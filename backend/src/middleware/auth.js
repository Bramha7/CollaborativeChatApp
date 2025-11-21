import User from '../models/User.js';
import { verifyToken } from '../utils/token.js';

export async function authenticate(req, res, next) {
  const bearer = req.headers.authorization;
  const token = bearer?.startsWith('Bearer ') ? bearer.split(' ')[1] : req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = user;
    req.token = token;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function requireOrganizationRole(role) {
  // This middleware is reused for multiple routes, so we return a function that closes over the role we need.
  return (req, res, next) => {
    const { user } = req;
    const organizationId = req.params.organizationId ?? req.body.organizationId;

    if (!organizationId) {
      return res.status(400).json({ message: 'organizationId is required' });
    }

    const membership = user.organizations.find((org) => org.organization.toString() === organizationId);

    if (!membership) {
      return res.status(403).json({ message: 'You are not part of this organization' });
    }

    if (role && membership.role !== role && membership.role !== 'owner') {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    req.membership = membership;
    return next();
  };
}
