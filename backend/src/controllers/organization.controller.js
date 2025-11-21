import crypto from 'crypto';
import { validationResult } from 'express-validator';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import Team from '../models/Team.js';

const ALLOWED_ADMIN_EMAIL = 'prashanna@gmail.com';

export async function createOrganization(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, description } = req.body;

  const inviteCode = crypto.randomBytes(4).toString('hex');

  const organization = await Organization.create({
    name,
    description,
    owner: req.user._id,
    inviteCode,
    members: [{ user: req.user._id, role: 'owner' }],
  });

  req.user.organizations.push({ organization: organization._id, role: 'owner' });
  await req.user.save();

  res.status(201).json({ organization });
}

export async function getOrganizations(req, res) {
  const memberships = req.user.organizations ?? [];
  const ids = memberships.map((org) => org.organization);

  const organizations = ids.length
    ? await Organization.find({ _id: { $in: ids } }).populate('members.user', 'fullName email')
    : [];

  res.json({ organizations });
}

export async function addMember(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, role } = req.body;
  const { organizationId } = req.params;

  const organization = await Organization.findById(organizationId);
  if (!organization) {
    return res.status(404).json({ message: 'Organization not found' });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  // Enforce admin restriction: only the allowed email may ever be assigned 'admin'
  if (role === 'admin' && user.email !== ALLOWED_ADMIN_EMAIL) {
    return res.status(403).json({ message: 'Only the designated admin can have the admin role' });
  }

  const alreadyMember = organization.members.find((member) => member.user.toString() === user._id.toString());
  if (alreadyMember) {
    return res.status(400).json({ message: 'User already in organization' });
  }

  organization.members.push({ user: user._id, role });
  await organization.save();

  user.organizations.push({ organization: organization._id, role });
  await user.save();

  res.status(201).json({ message: 'Member added' });
}

export async function createTeam(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, description, members } = req.body;
  const { organizationId } = req.params;

  const organization = await Organization.findById(organizationId);
  if (!organization) {
    return res.status(404).json({ message: 'Organization not found' });
  }

  const team = await Team.create({
    name,
    description,
    organization: organization._id,
    members,
  });

  // We synchronize the membership in the user document for quick checks later.
  await User.updateMany(
    { _id: { $in: members } },
    {
      $addToSet: {
        'organizations.$[membership].teams': team._id,
      },
    },
    {
      arrayFilters: [{ 'membership.organization': organization._id }],
    }
  );

  res.status(201).json({ team });
}

export async function listTeams(req, res) {
  const { organizationId } = req.params;

  const teams = await Team.find({ organization: organizationId }).populate('members', 'fullName email');

  res.json({ teams });
}

export async function listOrganizationUsers(req, res) {
  const { organizationId } = req.params;

  // Find all users who have a membership entry for this organization
  const users = await User.find({ 'organizations.organization': organizationId }).select('fullName email');

  res.json({ users });
}
