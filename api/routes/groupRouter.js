import { Router } from 'express'
import {
  getGroupUsers,
  getAvailableGroups,
  getAvailableReviewGroups,
  getGroupUsersExcludingSelf,
  createMovieList,
  getMovieLists,
  createNewGroup,
  inviteUser,
  deleteSelectedGroup,
  leaveFromGroup,
  kickUser
} from '../controllers/groupController.js'
import { requireAuth } from '../middleware/auth.js'
import { requireGroupAdmin } from '../middleware/requireGroupAdmin.js'
import { requireGroupMember } from '../middleware/requireGroupMember.js'
import { getMessageList, postMessage } from '../controllers/messageController.js'

const router = Router()

router.get('/:groupId/messages', requireAuth, requireGroupMember, getMessageList)

router.post('/:groupId/messages', requireAuth, requireGroupMember, postMessage)

router.get('/:groupId/users', requireAuth, getGroupUsers)

router.get('/user-groups', requireAuth, getAvailableGroups)

router.get('/review-groups', requireAuth, getAvailableReviewGroups)

router.post('/:groupId/lists/create', requireAuth, requireGroupAdmin, createMovieList)

router.get('/:groupId/lists', requireAuth, requireGroupMember, getMovieLists)

router.post('/new-group', requireAuth, createNewGroup)

router.post('/:groupId/invite-into-group', requireAuth, inviteUser)

router.delete('/:groupId/remove-group', requireAuth, requireGroupAdmin, deleteSelectedGroup)

router.delete('/:groupId/leave-group', requireAuth, leaveFromGroup)

router.delete('/:groupId/:userName/kick-user-from-group', requireAuth, requireGroupAdmin, kickUser)

router.get('/:groupId/users-excluding-self', requireAuth, getGroupUsersExcludingSelf)

export default router