import { Router } from 'express'
import { getGroupUsers, getAvailableGroups, createMovieList, createNewGroup, inviteUser, deleteSelectedGroup } from '../controllers/groupController.js'
import { requireAuth } from '../middleware/auth.js'
import { requireGroupAdmin } from '../middleware/requireGroupAdmin.js'
import { requireGroupMember } from '../middleware/requireGroupMember.js'
import { getMessageList, postMessage } from '../controllers/messageController.js'

const router = Router()

router.get('/:groupId/messages', requireAuth, requireGroupMember, getMessageList)

router.post('/:groupId/messages', requireAuth, requireGroupMember, postMessage)

router.get('/:groupId/users', getGroupUsers)

router.get('/user-groups', requireAuth, getAvailableGroups)

router.post('/:groupId/lists/create', requireAuth, requireGroupAdmin, createMovieList)

router.post('/new-group', requireAuth, createNewGroup)

router.post('/:groupId/invite-into-group', requireAuth, inviteUser)

router.delete('/:groupId/remove-group', requireAuth, requireGroupAdmin, deleteSelectedGroup)

export default router