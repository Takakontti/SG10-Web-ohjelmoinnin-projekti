import { pool } from './db.js'

const getMessages = async (groupId, limit, offset) => {
  const result = await pool.query(
    `SELECT messages.id, messages.group_id, messages.user_id,
       users.username, messages.message, messages.created_at
     FROM messages
     LEFT JOIN users ON users.id = messages.user_id
     WHERE messages.group_id = $1
     ORDER BY messages.created_at DESC, messages.id DESC
     LIMIT $2 OFFSET $3`,
    [groupId, limit, offset]
  )

  return result.rows
}

const createMessage = async (groupId, userId, message) => {
  const result = await pool.query(
    `INSERT INTO messages (group_id, user_id, message)
      VALUES ($1, $2, $3)
      RETURNING id, group_id, user_id, message, created_at`,
    [groupId, userId, message]
  )

  return result.rows[0]
}

export { getMessages, createMessage }