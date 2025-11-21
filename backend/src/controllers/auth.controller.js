import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Organization from '../models/Organization.js';
import { signToken } from '../utils/token.js';

export async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { fullName, email, password, organizationName } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const user = await User.create({ fullName, email, password });

  if (organizationName) {
    // We create a default organization for the first user so that they can invite others later.
    const organization = await Organization.create({
      name: organizationName,
      owner: user._id,
      members: [{ user: user._id, role: 'owner' }],
    });

    user.organizations.push({ organization: organization._id, role: 'owner' });
    await user.save();
  }

  const token = signToken({ sub: user._id.toString() });

  res.status(201).json({
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      organizations: user.organizations,
    },
    token,
  });
}

export async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = signToken({ sub: user._id.toString() });

  res.json({
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      organizations: user.organizations,
    },
    token,
  });
}

export async function currentUser(req, res) {
  res.json({ user: req.user });
}
