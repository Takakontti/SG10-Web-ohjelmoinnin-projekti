import { useEffect, useState } from 'react'
import axios from 'axios'
import { getStarIcon, STARS } from './reviewUtils'
import './MovieReviewList.css'

function MovieReviewList({ movieId, refreshProp }) {
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    if (!movieId) {
      setReviews([])
      return
    }

    const loadReviews = async () => {
      try {
        const response = await axios.get(`/api/reviews/get/${movieId}`)
        setReviews(response.data.review)
      } catch (error) {
        setReviews([])
        console.error(`Failed to load reviews:`, error)
      }
    }

    loadReviews()
  }, [movieId, refreshProp])

  return (
    <div className='movie-review-list-container'>
      <h2 className='movie-review-list-title'>Julkiset arvostelut</h2>
      <ul className='movie-review-list'>
        {reviews.map((review) => {
          const reviewRating = review.stars / 2

          return (
            <li className='movie-review' key={`${review.user_id}-${review.posted_date}`}>
              <h2>{review.username || 'Käyttäjä'}</h2>
              <div className='movie-review-stars' role='img'>
                {STARS.map((star) => (
                  <i
                    className={`bi ${getStarIcon(reviewRating, star)} star-rating-icon`}
                    key={star}
                    aria-hidden='true'
                  />
                ))}
              </div>
              <pre>{String(review.review)}</pre>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default MovieReviewList