import { createReview, showReview, showGroupReviews, showAllUserGroupReviews, getUserOwnReviews, removeReview, updateReview } from '../models/review.js'

const postReview = async (req, res, next) => {
    const {
      stars,
      reviewText,
      movieID,
      movieTitle,
      movieOriginalTitle,
      moviePosterPath,
      movieReleaseYear,
      groupID
    } = req.body

    try {
      const userId = req.user.id
      
      await createReview(
        userId,
        stars,
        reviewText,
        movieID,
        movieTitle || `Elokuva ${movieID}`,
        movieOriginalTitle || null,
        moviePosterPath || null,
        movieReleaseYear || null,
        groupID || undefined
      )
      return res.status(201).json({ message: 'Review created successfully' })
    }
    catch(err) {
      next(err)
    }
  }, 
  getReview = async (req, res, next) => {
    const reviewID = req.params.id
    try {
      const reviewData = await showReview(reviewID)
      return res.status(200).json({ message: 'Review search succesful', review: reviewData })
    }
    catch(err) {
      next(err)
    }
  },
  getGroupReviews = async (req, res, next) => {
    const { groupID } = req.params
    const requestedLimit = Number(req.query.limit)
    const requestedOffset = Number(req.query.offset)
    const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 20)
      : 5
    const offset = Number.isSafeInteger(requestedOffset) && requestedOffset >= 0
      ? requestedOffset
      : 0

    try {
      const reviewData = await showGroupReviews(groupID, limit + 1, offset)
      const hasMore = reviewData.length > limit
      return res.status(200).json({
        message: 'Group review search successful',
        review: reviewData.slice(0, limit),
        hasMore
      })
    } catch (err) {
      next(err)
    }
  }

export { 
  postReview,
  getReview,
  getGroupReviews
}

export const getAllUserGroupReviews = async (req,res,next) => {
  try {
    const reviewData = await showAllUserGroupReviews(req.user.id,req.params.id)
    return res.status(200).json({message: 'User group reviews fetch success', review: reviewData})
  } catch (err) {
    next(err)
  }
}

export const getOwnReviews = async (req, res, next) => {
  const userId = req.user.id
  try {
    const ownReviews = await getUserOwnReviews(userId)
    return res.status(200).json({ message: 'Fetch Success', review: ownReviews})
  } catch(err) {
    next(err)
  }
}

export const removeUserReview = async (req, res, next) => {
  const userId = req.user.id
  const reviewId = req.params.reviewId

  try {
    const response = await removeReview(reviewId, userId)
    
    if(!response) {
      return res.status(409).json({ message: 'Delete non successful' })
    }

    return res.status(200).json({ message: 'Delete Success' })
  } catch(error) {
    next(error)
  }
}

export const updateUserReview = async (req, res, next) => {
  const userId = req.user.id
  const reviewId = req.params.reviewId
  const stars = req.body.stars
  const review = req.body.reviewText

  try {
    const response = await updateReview(stars, review, reviewId, userId)
    
    if(!response) {
      return res.status(409).json({ message: 'Update not successful' })
    }

    return res.status(200).json({ message: 'Update Success' })
  } catch(error) {
    next(error)
  }
}