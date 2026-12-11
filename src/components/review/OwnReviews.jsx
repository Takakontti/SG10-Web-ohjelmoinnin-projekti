import { useEffect, useState } from 'react'
import { Alert } from 'react-bootstrap'
import axios from 'axios'
import NavBar from '../NavBar.jsx'
import { getStarIcon, STARS } from './reviewUtils'
import './ReviewList.css'


function OwnReviews() {
  const [reviews, setReviews] = useState([])
  const [errors, setErrors] = useState ({})
  const [success, setSuccess] = useState ({})
  const [selectedReview, setSelectedReview] = useState({})
  const [editedReview, setEditedReview] = useState({})
  const [editFormPopUp, setEditFormPopUp] = useState(false)
  const [rating, setRating] = useState(0)
  const [oldRating, setOldRating] = useState(0)
  const [temporaryRating, setTemporaryRating] = useState(0)
  const visualRating = temporaryRating || rating

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccess({ form: undefined }) // This flushes error and success forms so we dont get both shown to the end user at once.
    setErrors({ form: undefined })
    const reviewId = selectedReview.id

    if (rating === 0) return

    // This and the IF below it just check if you made any changes to the review or not
    function handleChange(){
        for (let i = 0; i < reviews.length; i++) {
            if (reviews[i].id === reviewId) {
                return reviews[i].review
            }
        }
    }
    const oldReviewText = handleChange()

    if (rating === oldRating && editedReview === oldReviewText) {
        setErrors({ form: 'Tee vähintään yksi muutos arvosteluun.' })
        return
    }

    try {
      // API tallentaa tähdet kokonaisina numeroina 0:n ja 10:n välillä.
      await axios.put(`/api/reviews/put/update/${reviewId}`, {
        stars: rating * 2,
        reviewText: editedReview
      })

    setReviews(reviews.map(review =>
        review.id === reviewId
        ? { ...review, stars: rating * 2, review: editedReview }
        : review
    ))

      setSuccess({ form: `Arvostelu päivitetty onnistuneesti.` })
    } catch (error) {
      console.error('Failed to submit review:', error)
      setErrors({ form: `Arvostelun päivittäminen epäonnistui.` })
    }
  }

  function showEditForm() {
    if(editFormPopUp) {

        return (
            <div id='own-review-form-container' className='review-form-container'>
            <h2 className='review-title'>Päivitä arvostelu</h2>
            <form onSubmit={handleSubmit}>
                <div className='review-stars-box'>
                <label className='form-label'>Tähdet:</label>
                <div
                    className='star-rating'
                    onMouseLeave={() => setTemporaryRating(0)}
                >
                    {STARS.map((star) => (
                    <span className='star-rating-item' key={star}>
                        <i className={`bi ${getStarIcon(visualRating, star)} star-rating-icon`} aria-hidden='true' />
                        <button
                        className='star-rating-choice star-rating-half-left'
                        type='button'
                        onMouseEnter={() => setTemporaryRating(star - 0.5)}
                        onClick={() => setRating(star - 0.5)}
                        />
                        <button
                        className='star-rating-choice star-rating-half-right'
                        type='button'
                        onMouseEnter={() => setTemporaryRating(star)}
                        onClick={() => setRating(star)}
                        />
                    </span>
                    ))}
                </div>
                </div>
                
                <div className='review-comment-box'>
                <label className='form-label'>Arvostelu:</label>
                <textarea
                    className='rating-text'
                    rows={5}
                    placeholder='Kirjoita arvostelu...'
                    value={editedReview}
                    onChange={(event) => setEditedReview(event.target.value)}
                />
                </div>
                <button className='review-button' onClick={() => {
                    setEditFormPopUp(false)
                    setRating(0)
                    }}>Takaisin</button>
                <button className='review-button' type='submit'>Lähetä</button>
                {errors.form && <p className='submit-alert' role='alert'>{errors.form}</p>}
                {success.form && <p className='submit-success' role='status'>{success.form}</p>}
            </form>
            </div>
        )
    } else {
        console.log(reviews)

        return (
            <div id='own-review-list-container' className='movie-review-list-container'>
                <h1>Omat arvostelut</h1>
                <ul id='own-review'>
                {reviews.map((review) => {
                const title = review.movie_title || `Elokuva ${review.movie_id}`
                const originalTitle = review.movie_original_title
                const releaseYear = review.movie_release_year
                const postedDate = new Date(review.posted_date).toLocaleDateString('fi-FI')

                return (
                    <li id='own-review' className='review' key={review.id}>
                    <div className='review-card'>
                        {postedDate && <time className='review-post-date'>{postedDate}</time>}
                        <img
                            className='review-poster'
                            src={review.movie_poster_path || 'src/assets/posterNotFound.png'}
                            alt={`${title} poster`}
                        />
                        <div className='review-movie-rating'>
                            <div className='review-movie-details'>
                            <div className='review-title-row'>
                                <h3>{title}</h3>
                                {releaseYear && <span className='review-release-year'>({releaseYear})</span>}
                            </div>
                            {originalTitle && <p className='review-original-title'>{originalTitle}</p>}
                            </div>
                            <div className='review-stars' role='img'>
                            {STARS.map((star) => (
                                <i
                                className={`bi ${getStarIcon((review.stars / 2), star)} star-rating-icon`}
                                key={star}
                                aria-hidden='true'
                                />
                            ))}
                            </div>
                            <div id='review-error-form-settings' className='group-creation-alert-field'>
                            {errors[review.id] && <Alert className='group-creation-error' variant="danger" role="alert">{errors[review.id]}</Alert>}
                            {success[review.id] && <Alert className='group-creation-success' variant="success" role="alert">{success[review.id]}</Alert>}
                            </div>
                        </div>
                        <div className='review-button-container'>
                            <button id='review-button' onClick={() => deleteReview(review.id)}>Poista</button>
                            <button id='review-button' onClick={() => {
                                setSelectedReview(review)
                                setEditedReview(review.review)
                                setRating(review.stars / 2)
                                setOldRating(review.stars / 2)
                                setEditFormPopUp(true)
                                setSuccess({ form: undefined })
                                setErrors({ form: undefined })
                            }}>Muokkaa</button>
                        </div>
                    </div>
                    <p className='review-comment'>{review.review}</p>
                    </li>
                    )
                })}
                </ul>
            </div>
        )
        }
    }

  const deleteReview = async (reviewId) => {
    try {
        await axios.delete(`/api/reviews/delete/${reviewId}`)

        //This updates the array so we can actually visibly "Delete" the reviews
        //from the page without fetching the whole array again from the database.
        setReviews(reviews.filter(specificReview => specificReview.id !== reviewId))

        //The [reviewId] is used to get the error to show up on the actual review
        //it self instead of on all reviews at the same time
        setErrors({ [reviewId]: undefined })
        setSuccess({ [reviewId]: 'Poistaminen onnistui' })

    } catch {
        setSuccess({ [reviewId]: undefined })
        setErrors({ [reviewId]: 'Poistaminen epäonnistui' })
    }
  }
  
  useEffect(() => {
    const loadReviews = async () => {
      try {
        const response = await axios.get('/api/reviews/ownReviews')
        console.log(response.data.review)
        setReviews(response.data.review)

      } catch (error) {
        console.error('Failed to load review groups:', error)
      }
    }

    loadReviews()
  }, [])

  return (
    <>
    <div className='main-foundation'>

        <NavBar />

        <div id='own-review-container' className='main-container'>
            {showEditForm()}
        </div>
    </div>
    </>
  )
}

export default OwnReviews
