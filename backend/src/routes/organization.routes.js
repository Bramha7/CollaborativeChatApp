import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createOrganization,
  getOrganizations,
  addMember,
  createTeam,
  listTeams,
  listOrganizationUsers,
} from '../controllers/organization.controller.js';
import { authenticate, requireOrganizationRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  [body('name').notEmpty().withMessage('Organization name is required')],
  createOrganization
);

router.get('/', getOrganizations);

router.post(
  '/:organizationId/members',
  [
    param('organizationId').isMongoId(),
    body('email').isEmail(),
    body('role').isIn(['admin', 'member']).withMessage('Role must be admin or member'),
  ],
  requireOrganizationRole('admin'),
  addMember
);

router.post(
  '/:organizationId/teams',
  [
    param('organizationId').isMongoId(),
    body('name').notEmpty(),
    body('members').isArray().withMessage('Members must be an array of user ids'),
  ],
  requireOrganizationRole('admin'),
  createTeam
);

router.get(
  '/:organizationId/teams',
  [param('organizationId').isMongoId()],
  requireOrganizationRole(),
  listTeams
);

router.get(
  '/:organizationId/users',
  [param('organizationId').isMongoId()],
  requireOrganizationRole('admin'),
  listOrganizationUsers
);

export default router;
