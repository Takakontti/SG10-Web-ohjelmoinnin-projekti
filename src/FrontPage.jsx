import { Form } from 'react-bootstrap'
import { useNavigate } from 'react-router'
import './FrontPage.css'
import { useState } from 'react'
import NavBar from './components/NavBar.jsx'
import FrontPageMovieCards from './FrontPageMovieCards.jsx'

export default function FrontPage() {
  const [query,setQuery] = useState('')
  const navigate = useNavigate()
  const date = new Date()

  const searchPage = (event) => {
    event.preventDefault()
    navigate(`/search?query=${query.replaceAll(' ','_')}`)
  }

  function resolveDate(){
    const curYear = date.getFullYear()
    const curMonth = date.getMonth() + 1

    if(curMonth === 12){
      return String((curYear + 1) + '-' + '01' + '-' + 28)
    }else{
      return String(curYear + '-' + (curMonth + 1) + '-' + 28)
    }
  }

  return(
    <div className='main-foundation'>
    
      <NavBar />
  
      <div className='main-container'>
        <h1 className='logo-colour-2' >MovCha</h1>

        <Form className='search-bar-fp' role='search' onSubmit={event => searchPage(event)}>
          <input size="40" type="text" placeholder="Hae elokuvia..." onChange={event => setQuery(event.target.value)} />
          <button style={{ margin: '10px'}} type="submit">
            <i className="bi bi-search" aria-hidden='true' />
          </button>
        </Form>
        <h2>Suositut elokuvat:</h2>
        <FrontPageMovieCards sortType='popularity.desc'/>
        <h2>Uudet ja tulossa olevat kansainväliset elokuvat:</h2>
        <FrontPageMovieCards sortType={`primary_release_date.desc&primary_release_date.lte=${resolveDate()}`}/>
        <h2>Suositut suomalaiset elokuvat:</h2>
        <FrontPageMovieCards sortType='popularity.desc&with_origin_country=FI'/>
        <h2>Uudet ja tulossa olevat suomalaiset elokuvat:</h2>
        <FrontPageMovieCards sortType={`primary_release_date.desc&primary_release_date.lte=${resolveDate()}&with_origin_country=FI`}/>
      </div>
    </div>
  )
}