import axios from 'axios'

export const searchMovie = async (param,lang) => {
  const searchTerm = {...param}
  const HTTPOptions = {
    'method': 'GET',
    'url': `https://api.themoviedb.org/3/search/movie?query=${searchTerm.query}&include_adult=false&language=${lang}&page=${searchTerm.page}`,
    'headers': {
      'Authorization': `Bearer ${process.env.TMDB_API_READ_ACCESS}`
    }
  }
  const result = await axios(HTTPOptions)
  return result
}

export const getMovie = async (param,lang) => {
  const id = {...param}
  const HTTPOptions = {
    'method': 'GET',
    'url': `https://api.themoviedb.org/3/movie/${id.query}?language=${lang}`,
    'headers': {
      'Authorization': `Bearer ${process.env.TMDB_API_READ_ACCESS}`
    }
  }
  const result = await axios(HTTPOptions)
  return result
}

export const discoverMovie = async (param,lang) => {
  const searchTerm = {...param}
  console.log(param)
  const HTTPOptions = {
    'method': 'GET',
    'url': `https://api.themoviedb.org/3/discover/movie?include_adult=false&include_video=false&language=${lang}&page=1&sort_by=${searchTerm.query}`,
    'headers': {
      'Authorization': `Bearer ${process.env.TMDB_API_READ_ACCESS}`
    }
  }
  const result = await axios(HTTPOptions)
  return result
}