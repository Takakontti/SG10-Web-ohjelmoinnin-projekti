import { Router } from 'express'
import { postReview, getReview, getGroupReviews, getAllUserGroupReviews, getOwnReviews, removeUserReview, updateUserReview } from '../controllers/reviewController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/post', requireAuth, postReview)

router.get('/get/group/:groupID', getGroupReviews)

router.get('/get/:id', getReview)

router.get('/get/user/:id', requireAuth, getAllUserGroupReviews)

router.get('/ownReviews', requireAuth, getOwnReviews)

router.delete('/delete/:reviewId', requireAuth, removeUserReview)

router.put('/put/update/:reviewId', requireAuth, updateUserReview)

export default router