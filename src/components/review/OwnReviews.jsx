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

  const logReview = async (reviewId) => {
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

            <div className='main-container'>
                <div id='own-review-list-container' className='movie-review-list-container'>
                    <h1>Omat arvostelut</h1>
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
                                    <button id='review-button' onClick={() => logReview(review.id)}>Poista</button>
                                    <button id='review-button'>Muokkaa</button>
                                </div>
                            </div>
                            <p className='review-comment'>{review.review}</p>
                        </li>
                    )
                    })}
                </div>
            </div>
        </div>
      </>
  )
}

export default OwnReviews
