import { getIdByUser } from '../models/user.js'
import { 
  getGroupUsernames,
  getUserGroups,
  getUserReviewGroups,
  getGroupUsernamesExcludingSelf,
  createGroupMovieList,
  getGroupMovieLists,
  makeNewGroup,
  inviteNewUser,
  deleteGroup,
  isGroupMember,
  leaveGroup,
  kickUserFromGroup
} from '../models/group.js'
import * as uuid from 'uuid'

const getGroupUsers = async (req, res, next) => {
    const { groupId } = req.params
  
    if (!uuid.validate(groupId)) {
      return res.status(400).json({ message: 'A valid group ID is required' })
    }
  
    try {
      const usernames = await getGroupUsernames(groupId)
      return res.status(200).json({ usernames })
    } catch (error) {
      return next(error)
    }
  },
  getAvailableGroups = async (req, res, next) => {
    try {
      const groups = await getUserGroups(req.user.id)
      return res.status(200).json({ groups })
    } catch (error) {
      return next(error)
    }
  },
  getAvailableReviewGroups = async (req, res, next) => {
    try {
      const groups = await getUserReviewGroups(req.user.id)
      return res.status(200).json({ groups })
    } catch (error) {
      return next(error)
    }
  }

const getGroupUsersExcludingSelf = async (req, res, next) => {
  const { groupId } = req.params
  const userId = req.user.id
  
  try {
    const usernames = await getGroupUsernamesExcludingSelf(groupId, userId)
    return res.status(200).json({ usernames })
  } catch (error) {
    return next(error)
  }
}

const createMovieList = async (req, res, next) => {
  const { groupId } = req.params
  const listName = req.body.listName

  if (listName.length === 0 || listName.length > 30) {
    return res.status(400).json({ message: 'List name must be between 1 and 30 characters' })
  }

  try {
    const list = await createGroupMovieList(groupId, listName)

    return res.status(201).json({ message: 'Movie list created successfully', list })
  } catch (error) {
    return next(error)
  }
}

const getMovieLists = async (req, res, next) => {
  const { groupId } = req.params

  try {
    const lists = await getGroupMovieLists(groupId)
    return res.status(200).json({ lists })
  } catch (error) {
    return next(error)
  }
}

const createNewGroup = async (req, res, next) => {
  const groupName = req.body.groupName
  const userId = req.user.id

  if (!groupName.trim()) {
    return res.status(422).json({ message: 'Ryhmän nimi vaaditaan.' })
  }
  
  if (/[@#$€%&*^¨~=¿;|§½+\\,/£{}()<>`´¸[\]":]/.test(groupName)) {
    return res.status(422).json({ message: 'Sallitut erikoismerkit on = ! ? \' _ -' })
  }

  try {
    const result = await makeNewGroup(groupName, userId)

    return res.status(201).json({ message: 'Group created successfully', result })
  } catch (error) {
    // ? detailissa katsoo että onko se undefined vaikko ei
    if(error.detail?.includes('already exists')){
      return res.status(409).json({ message: 'Ryhmän nimi on jo käytössä' })
    }
    next(error)
  }
}

const inviteUser = async (req, res, next) => {
  const { groupId } = req.params
  const userName = req.body.userName

  if (!userName.trim()) {
    return res.status(422).json({ message: 'Käyttäjän nimi vaaditaan.' })
  }

  if (!groupId.trim()) {
    return res.status(422).json({ message: 'Ryhmä vaaditaan.' })
  }

  const userId = await getIdByUser(userName)
  if (!userId){
    return res.status(409).json({ message: 'Käyttäjää ei löydy' })
  }

  const checkMemberStatus = await isGroupMember(groupId, userId)
  if (checkMemberStatus) {
    return res.status(409).json({ message: 'Käyttäjä on jo ryhmässä' })
  }

  try {
    const result = await inviteNewUser(userName, groupId)
    return res.status(201).json({ message: 'User invited successfully', result })
  } catch (error) {
    next(error)
  }
}

const deleteSelectedGroup = async (req, res, next) => {
  const { groupId } = req.params

  if (!groupId.trim()) {
    return res.status(422).json({ message: 'Ryhmä vaaditaan.' })
  }

  try {
    await deleteGroup(groupId)
    return res.status(201).json({ message: 'Group deleted successfully' })
  } catch (error) {
    next(error)
  }
}

const leaveFromGroup = async (req, res, next) => {
  const { groupId } = req.params
  const userId = req.user.id

  if (!groupId.trim()) {
    return res.status(422).json({ message: 'Ryhmä vaaditaan.' })
  }

  if (!userId.trim()) {
    return res.status(422).json({ message: 'Et ole käyttäjä.' })
  }

  try {
    const result = await leaveGroup(groupId, userId)

    if (!result) {
      return res.status(409).json({ message: 'Et ole ryhmän jäsen.' })
    }

    return res.status(201).json({ message: 'Ryhmästä lähdetty onnistuneesti' })
  } catch (error) {
    next(error)
  }
}

const kickUser = async (req, res, next) => {
  const { groupId } = req.params
  const { userName } = req.params

  if (!groupId.trim()) {
    return res.status(422).json({ message: 'Ryhmä vaaditaan.' })
  }

  if (!userName.trim()) {
    return res.status(422).json({ message: 'Valitse käyttäjä.' })
  }

  try {
    const result = await kickUserFromGroup(groupId, userName)

    if (!result) {
      return res.status(409).json({ message: 'Jäsen ei ole ryhmässä.' })
    }

    return res.status(201).json({ message: 'Jäsen poistettu ryhmästä onnistuneesti' })
  } catch (error) {
    next(error)
  }
}

export {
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
}
