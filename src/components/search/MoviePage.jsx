import { useEffect,useState } from 'react'
import axios from 'axios'
import { useSearchParams, useNavigate } from 'react-router'
import './MoviePage.css'
import ReviewForm from '../review/ReviewForm.jsx'
import MovieReviewList from '../review/MovieReviewList.jsx'
import MovieGroupReviewList from '../review/MovieGroupReviewList.jsx'
import NavBar from '../NavBar.jsx'

export default function MoviePage() {
  const [searchParams] = useSearchParams()
  const [movieData,setMovieData] = useState({
    genres: [] 
  }) // Interesting syntax
  const [refreshProp,setRefreshProp] = useState(0)
  const [error,setError] = useState('')
  const [groupIDs,setGroupIDs] = useState('')
  const movieSearchPhrase = searchParams.get('id') //64690
  const navigate = useNavigate()

  useEffect(() =>{
    async function loadMovies() {
      try{
        console.log(movieSearchPhrase)
        const response = await axios.get('/api/movie/id',{ params: {
          query: movieSearchPhrase
        }})

        const data = response.data
        setMovieData(data.movieDetails)
      }catch(err){
        if(err.status === 404){
          setError('Elokuvaa ei löytynyt')
        }
        else setError('Jotain meni pieleen, yritä uudestaan myöhemmin')
      }
    }
    
    async function checkAuth() {  
      try {
        const response = await axios.get('api/groups/user-groups')
        // Stupid workaround for not having a dedicated auth route
        const mappedGroups = response.data.groups.map(groupID => groupID.id)
        const exclusiveGroups = mappedGroups.slice(1)
        const groupString = '\'' + exclusiveGroups.join('\',\'') + '\''
        setGroupIDs(groupString)
      }catch (err) {
        console.error('Failed to check user authentication:', err)
      }
    }

    checkAuth()
    loadMovies()
  },[])

  function handlePosterName(){
    if(movieData.title === undefined){
      return 'Movie poster'
    }else{
      return `${movieData.title} poster`
    }
  }

  function errorHandler(){
    if(error === ''){
      return (
        <div className='movie-info-container'>
          <img src={movieData.posterPath} alt={handlePosterName()}/>
          <div className="movie-text-container">
            <h1>{movieData.title}</h1>
            <h2>{movieData.originalTitle}{movieData.releaseYear}</h2>
            <p id='movie-studios'>{movieData.studios}</p>
            <ul className='movie-genres'>
              {movieData.genres.map(
                (genre,index) => {
                  return(
                    <li key={index} className='movie-genre-item'>
                      <p>{genre}</p>
                    </li>
                  )
                }
              )}
            </ul>
            <p>{movieData.overview}</p>
          </div>
        </div>
      )
    }else{
      return(
        <div className='movie-info-container'>
          <p className='movie-error-card'>{error}</p>
        </div>
      )
    }
  }

  function handlePublicUser(){
    if(groupIDs === ''){
      return(
        <div className='movie-review-container'>
          <MovieReviewList movieId={movieSearchPhrase} refreshProp={refreshProp}/>
        </div>
      ) 
    }else{
      return(
        <div className='movie-review-container'>
          <div className='movie-review-form-box'>
            <ReviewForm
              movieId={movieSearchPhrase}
              movieTitle={movieData.title}
              movieOriginalTitle={movieData.originalTitle || null}
              moviePosterPath={movieData.posterPath}
              movieReleaseYear={movieData.releaseYear ? Number(movieData.releaseYear) : null}
              onSubmitted={() => setRefreshProp((value) => value + 1)}
            />
          </div>
          <div className='movie-review-list-box'>
            <MovieGroupReviewList movieId={movieSearchPhrase} refreshProp={refreshProp}/>
            <MovieReviewList movieId={movieSearchPhrase} refreshProp={refreshProp}/>
          </div>        
        </div>
      )
    }
  }

  return(
    <>
      <div className='movie-foundation'>
        <NavBar />
        <div className='movie-container'>
          <button className='movie-back-button' onClick={() => navigate(-1)}>
            <i className='bi bi-arrow-left-square' aria-hidden='true' />
          </button>
          {errorHandler()}
          {handlePublicUser()}
        </div>
      </div>
    </>
  )
}