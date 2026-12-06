import { checkGroupExistence, isGroupAdmin } from '../models/group.js'
import * as uuid from 'uuid'

const requireGroupAdmin = async (req, res, next) => {
  if (!req.user.id) {
    return res.status(401).json({ message: 'Authentication is required' })
  }

  const { groupId } = req.params
  const isUuid = uuid.validate(groupId)

  if (!isUuid) {
    return res.status(400).json({ message: 'A valid group ID is required' })
  }

  try {
    const groupExistence = await checkGroupExistence(groupId)
    
    if (!groupExistence) {
      return res.status(404).json({ message: 'Ryhmää ei löydy' })
    }
    
    const isAdmin = await isGroupAdmin(groupId, req.user.id)
    
    if (!isAdmin) {
      return res.status(403).json({ message: 'Vain ryhmän ylläpitäjät voivat käyttää tätä' })
    }

    return next()
  } catch (error) {
    return next(error)
  }
}

export { requireGroupAdmin }
