import { createMessage, getMessages } from '../models/message.js'
import { updateGroupMemberLastReadAt } from '../models/group.js'

const postMessage = async (req, res, next) => {
  const message = req.body.message 

  if (typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ message: 'Message text is required' })
  }

  try {
    const savedMessage = await createMessage(req.params.groupId, req.user.id, message.trim())
    return res.status(201).json({ message: savedMessage })
  } catch (error) {
    return next(error)
  }
}

const getMessageList = async (req, res, next) => {
  const requestedLimit = Number(req.query.limit)
  const requestedOffset = Number(req.query.offset)
  const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
    ? Math.min(requestedLimit, 50)
    : 25
  const offset = Number.isSafeInteger(requestedOffset) && requestedOffset >= 0
    ? requestedOffset
    : 0

  try {
    const messages = await getMessages(req.params.groupId, limit + 1, offset)
    const hasMore = messages.length > limit

    if (offset === 0) {
      await updateGroupMemberLastReadAt(req.params.groupId, req.user.id)
    }

    return res.status(200).json({ messages: messages.slice(0, limit), hasMore })
  } catch (error) {
    return next(error)
  }
}

export { postMessage, getMessageList }