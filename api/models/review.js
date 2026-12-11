import { pool } from './db.js'

// Tää näyttää tyhmältä mutta javascript ottaa tässä annetun arvon vain jos groupID on undefined.
const createReview = async (
    user,
    stars,
    review,
    movie,
    movieTitle,
    movieOriginalTitle,
    moviePosterPath,
    movieReleaseYear,
    groupID = '10000000-0000-8000-b000-000000000000'
  ) => { 
    const result = await pool.query(
      `INSERT INTO reviews(
        user_id,
        stars,
        review,
        movie_id,
        movie_title,
        movie_original_title,
        movie_poster_path,
        movie_release_year,
        group_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        user,
        stars,
        review,
        movie,
        movieTitle,
        movieOriginalTitle,
        moviePosterPath,
        movieReleaseYear,
        groupID
      ]
    )
    return result
  }, 
  showReview = async (movieID) => {
    const result = await pool.query(
      `SELECT reviews.user_id, users.username, reviews.stars, reviews.review, reviews.posted_date,
        reviews.movie_id, reviews.movie_title, reviews.movie_original_title,
        reviews.movie_poster_path, reviews.movie_release_year
      FROM reviews 
      LEFT JOIN users 
      ON reviews.user_id = users.id 
      WHERE reviews.movie_id = $1
      AND reviews.group_id = '10000000-0000-8000-b000-000000000000'
      ORDER BY reviews.posted_date ASC`,
      [movieID]
    )
    return result.rows
  },
  showGroupReviews = async (groupID, limit, offset) => {
    const result = await pool.query(
      `SELECT reviews.id, reviews.user_id, users.username, reviews.stars, reviews.review,
        reviews.movie_id, reviews.movie_title, reviews.movie_original_title, reviews.movie_poster_path, 
        reviews.movie_release_year, reviews.group_id, reviews.posted_date
      FROM reviews
      LEFT JOIN users
      ON reviews.user_id = users.id
      WHERE reviews.group_id = $1
      ORDER BY reviews.posted_date DESC, reviews.id DESC
      LIMIT $2 OFFSET $3`,
      [groupID, limit, offset]
    )
    return result.rows
  }

export { 
  createReview,
  showReview,
  showGroupReviews
}

export const showAllUserGroupReviews = async (userID,movieID) => {
  const result = await pool.query(
    `WITH review_creators AS (
      	SELECT users.id, users.username
      	FROM users
      )
    SELECT reviews.id, review_creators.username, reviews.stars, reviews.review, reviews.posted_date, reviews.movie_id
      FROM reviews
      LEFT JOIN review_creators
      ON reviews.user_id = review_creators.id
      LEFT JOIN group_members
      ON reviews.group_id = group_members.group_id
      LEFT JOIN users
      ON group_members.user_id = users.id
      WHERE users.id = $1
      AND reviews.movie_id = $2
      AND NOT reviews.group_id = '10000000-0000-8000-b000-000000000000'
      ORDER BY reviews.posted_date DESC;`,
    [userID,movieID]
  )
  return result.rows
}

export const getUserOwnReviews = async (userID) => {
  const result = await pool.query(
    `SELECT * FROM reviews WHERE user_id = $1`,
    [userID]
  )
  return result.rows
}

export const removeReview = async (reviewId) => {
  const result = await pool.query(
    `DELETE FROM reviews WHERE id = $1`,
    [reviewId]
  )
  return result.rowCount > 0
}

export const updateReview = async (stars, reviewContent, reviewId, userId) => {
  const result = await pool.query(
    `UPDATE reviews SET stars = $1, review = $2,  WHERE id = $3 AND user_id = $4`, //Should probably also update the posted_date
    [stars, reviewContent, reviewId, userId]
  )
  return result.rowCount > 0
}