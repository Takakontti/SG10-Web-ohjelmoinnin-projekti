import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import axios from 'axios'
import NavBar from '../NavBar.jsx'
import { getStarIcon, STARS } from './reviewUtils'
import './ReviewList.css'


function OwnReviews() {
  
  const [reviews, setReviews] = useState([])
  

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
                <div className='movie-review-list-container'>
                    <h1>Omat arvostelut</h1>
                    {reviews.map((review) => {
                    const title = review.movie_title || `Elokuva ${review.movie_id}`
                    const originalTitle = review.movie_original_title
                    const releaseYear = review.movie_release_year
                    const postedDate = new Date(review.posted_date).toLocaleDateString('fi-FI')

                    return (
                        <li className='review' /*ADD SOME KEY HERE*/>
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
