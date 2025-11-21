import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import {
  listRooms,
  createRoom,
  getMessages,
  sendMessage,
} from '../controllers/chat.controller.js';

const router = Router();

router.use(authenticate);

router.get('/rooms', listRooms);

router.post(
  '/rooms',
  [
    body('name').optional().isString(),
    body('type').isIn(['direct', 'group']),
    body('members').isArray().withMessage('Members must be an array'),
  ],
  createRoom
);

router.get('/rooms/:roomId/messages', [param('roomId').isMongoId()], getMessages);

router.post(
  '/rooms/:roomId/messages',
  [
    param('roomId').isMongoId(),
    body('content').notEmpty(),
    body('messageType').optional().isIn(['text', 'code', 'ai']),
  ],
  sendMessage
);

export default router;
