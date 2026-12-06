import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router'
import './FrontPageMovieCard.css'

export default function FrontPageMovieCards({sortType}) {
  const [discoveryData,setDiscoveryData] = useState([])

  useEffect(() => {
    async function discoverMovies() {
      try {
        console.log(sortType)
        const response = await axios.get('/api/movie/discover',{ params: {
          query: sortType
        }})
        console.log(response)
        setDiscoveryData(response.data.movies)
      } catch (error) {
        console.error('Failed to fetch movies:', error)
      }
    }
    discoverMovies()
  },[sortType])

  return (
    <ul className='discover-card-container'>
      {discoveryData.map(
        (movie) => {
          return(
            <li className='discover-card' key={movie.id}>
              <Link className='discover-card-content' to={`/movie?id=${movie.movieId}`}>
                <img src={movie.posterPath} alt={`${movie.title} poster`} />
                <div className='discover-card-text-box'>
                  <div className='discover-card-title-box'>
                    <h2>{movie.title}</h2>
                    <h3>{movie.originalTitle}{movie.releaseYear}</h3>
                  </div>
                  <p>{movie.overview}</p>
                </div>
              </Link>
            </li> 
          )
        }
      )}
    </ul>
  )
}