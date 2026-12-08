import { Routes, Route } from 'react-router'
// uncomment if you wanna use bootstrap properly
// BREAKS EVERYTHING
// import 'bootstrap/dist/css/bootstrap.min.css'
import './App.css'
import FrontPage from './FrontPage'
import AboutBar from './components/AboutBar'
import Register from './components/Register'
import Login from './components/Login'
import GroupView from './components/group/GroupView'
import SearchResults from './components/search/SearchResults'
import CreateMovieList from './components/list/CreateMovieList'
import OwnReviews from './components/review/OwnReviews'
import MoviePage from './components/search/MoviePage'
import TopBar from './components/TopBar'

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
        <Route path='/CreateMovieList' element={<CreateMovieList />} />
        <Route path='/OwnReviews' element={<OwnReviews />} />
        <Route path='/movie' element={<MoviePage />} />
      </Routes>
      <AboutBar />
    </div>
  )
}

export default App
