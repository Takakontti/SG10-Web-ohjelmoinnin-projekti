import { Routes, Route } from 'react-router'
// uncomment if you wanna use bootstrap properly
// BREAKS EVERYTHING
// import 'bootstrap/dist/css/bootstrap.min.css'
import './App.css'
import FrontPage from './FrontPage'
import AboutBar from './components/AboutBar'
import Register from './components/Register'
import Login from './components/Login'
import SearchResults from './components/search/SearchResults'
import GroupView from './components/GroupView'
import CreateMovieList from './components/CreateMovieList'
import Review from './components/review/Review'
import MoviePage from './components/search/MoviePage'
import TopBar from './components/TopBar'
import GroupCreation from './components/GroupCreation'

function App() {

  return (
    <div className='app-parent'>
      <TopBar />
      <Routes>
        <Route path='/' element={<FrontPage />} />
        <Route path='/Authentication/Register' element={<Register />} />
        <Route path='/Authentication/Login' element={<Login />} />
        <Route path='/search' element={<SearchResults />} />
        <Route path='/GroupView' element={<GroupView />} />
        <Route path='/GroupCreation' element={<GroupCreation />} />
        <Route path='/CreateMovieList' element={<CreateMovieList />} />
        <Route path='/MovieReviews' element={<Review />} />
        <Route path='/movie' element={<MoviePage />} />
      </Routes>
      <AboutBar />
    </div>
  )
}

export default App
