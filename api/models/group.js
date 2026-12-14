import { pool } from './db.js'

const getGroupUsernames = async (groupId) => {
  const result = await pool.query(
    `SELECT DISTINCT users.username
		 FROM movie_groups AS groups
		 JOIN group_members AS member ON member.group_id = groups.id
		 JOIN users ON users.id = member.user_id
     WHERE groups.id = $1
		 ORDER BY users.username`,
    [groupId]
  )

  return result.rows.map((row) => row.username)
}

const getGroupUsernamesExcludingSelf = async (groupId, userId) => {
  const result = await pool.query(
    `WITH get_group_user_id AS(
      SELECT user_id
      FROM group_members
      WHERE group_id = $1
    )
    SELECT username
    FROM users
    RIGHT JOIN get_group_user_id ON users.id = get_group_user_id.user_id
    WHERE NOT users.id = $2`,
    [groupId, userId]
  )

  return result.rows.map((row) => row.username)
}

// Warning! BS ahead!
const getUserGroups = async (userId) => {
  const result = await pool.query(
    `SELECT groups.id, groups.group_name AS name,
       (member.user_id IS NOT NULL AND EXISTS (
         SELECT 1
         FROM messages
         WHERE messages.group_id = groups.id
           AND messages.created_at > member.last_read_at
      )) AS "hasUnreadMessages"
     FROM movie_groups AS groups
     LEFT JOIN group_members AS member
       ON member.group_id = groups.id AND member.user_id = $1
     WHERE member.user_id IS NOT NULL
     ORDER BY groups.group_name`,
    [userId]
  )

  return result.rows
}

const getUserReviewGroups = async (userId) => {
  const result = await pool.query(
    `SELECT id, group_name AS name
		 FROM movie_groups
		 WHERE group_name = 'Julkinen'
			 OR id IN (
				 SELECT group_id
				 FROM group_members
				 WHERE user_id = $1
			 )
		 ORDER BY group_name = 'Julkinen' DESC, group_name`,
    [userId]
  )

  return result.rows
}

const isGroupAdmin = async (groupId, userId) => {
  const result = await pool.query(
    `SELECT 1
		 FROM group_members
		 WHERE group_id = $1 AND user_id = $2 AND is_admin = TRUE`,
    [groupId, userId]
  )

  return result.rowCount > 0
}

const checkGroupExistence = async (groupId) => {
  const result = await pool.query(
    `SELECT 1
		 FROM movie_groups
		 WHERE id = $1`,
    [groupId]
  )

  return result.rowCount > 0
}

const isGroupMember = async (groupId, userId) => {
  const result = await pool.query(
    `SELECT 1
		 FROM group_members AS member
		 JOIN movie_groups AS groups ON groups.id = member.group_id
		 WHERE member.group_id = $1
			 AND member.user_id = $2
			 AND groups.id <> '10000000-0000-8000-b000-000000000000'::uuid`,
    [groupId, userId]
  )

  return result.rowCount > 0
}

const updateGroupMemberLastReadAt = async (groupId, userId) => {
  await pool.query(
    `UPDATE group_members
     SET last_read_at = CURRENT_TIMESTAMP
     WHERE group_id = $1 AND user_id = $2`,
    [groupId, userId]
  )
}

const createGroupMovieList = async (groupId, listName) => {
  const result = await pool.query(
    `INSERT INTO movie_lists (group_id, list_name)
		 VALUES ($1, $2)
		 RETURNING id, group_id, list_name, created_at`,
    [groupId, listName]
  )

  return result.rows[0]
}

const getGroupMovieLists = async (groupId) => {
  const result = await pool.query(
    `SELECT id, group_id, list_name, created_at
     FROM movie_lists
     WHERE group_id = $1
     ORDER BY created_at, list_name`,
    [groupId]
  )

  return result.rows
}

const makeNewGroup = async (groupName, userId) => {
  const result = await pool.query(
    `WITH new_group AS (
      INSERT INTO movie_groups (group_name)
      VALUES ($1)
      RETURNING id
    )
    INSERT INTO group_members (user_id, group_id, is_admin)
    SELECT $2, new_group.id, 't'
    FROM new_group`,
    [groupName, userId]
  )

  return result.rows[0]
}

const inviteNewUser = async (userName, groupId) => { // WITH "Blank" AS makes a temporary table with only the id from our query, no need for complicated join statements.
  const result = await pool.query(
    `WITH get_user_id AS (
      SELECT id FROM users WHERE username = $1 or email = $1
    )
    INSERT INTO group_members (user_id, group_id, is_admin)
    SELECT get_user_id.id, $2, 'f'
    FROM get_user_id`,
    [userName, groupId]
  )

  return result.rows[0]
}

const deleteGroup = async (groupId) => {
  const result = await pool.query(
    `DELETE FROM movie_groups
    WHERE id = $1`,
    [groupId]
  )

  return result.rows[0]
}

const leaveGroup = async (groupId, userId) => {
  const result = await pool.query(
    `DELETE FROM group_members
    WHERE group_id = $1 AND user_id = $2`,
    [groupId, userId]
  )

  return result.rowCount > 0
}

const kickUserFromGroup = async (groupId, userName) => {
  const result = await pool.query(
    `WITH target_user AS(
      SELECT id 
      FROM users
      WHERE username = $2
    )
    DELETE FROM group_members
    USING target_user
    WHERE group_id = $1 AND user_id = target_user.id`,
    [groupId, userName]
  )

  return result.rowCount > 0
}

export { 
  getGroupUsernames,
  getGroupUsernamesExcludingSelf,
  getUserGroups,
  getUserReviewGroups,
  isGroupAdmin,
  isGroupMember,
  updateGroupMemberLastReadAt,
  createGroupMovieList,
  getGroupMovieLists,
  makeNewGroup,
  inviteNewUser,
  deleteGroup,
  checkGroupExistence,
  leaveGroup,
  kickUserFromGroup
}
