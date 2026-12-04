import { isGroupMember } from '../models/group.js'
import * as uuid from 'uuid'

const requireGroupMember = async (req, res, next) => {
  const { groupId } = req.params

  if (!uuid.validate(groupId)) {
    return res.status(400).json({ message: 'A valid group ID is required' })
  }

  try {
    const isMember = await isGroupMember(groupId, req.user.id)

    if (!isMember) {
      return res.status(403).json({ message: 'Only members of groups can access their messages' })
    }

    return next()
  } catch (error) {
    return next(error)
  }
}

export { requireGroupMember }