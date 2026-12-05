import { useNavigate } from 'react-router'
import './TopBar.css'
import axios from 'axios'

export default function TopBar(){
  const navigate = useNavigate()

  const authPage = () => {
    navigate('/Authentication/Login')
  }

  const logout = async () => {
    try {
      await axios.post('/api/user/logout')
      navigate('/')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return(
    <header>
      <button className='service-logo' onClick={() => navigate('/')}>
        <img type='svg' src="src/assets/MovCha_logo.svg" alt="MovCha logo" />
      </button>
      <div className='auth-buttons'>
        <button className="logout_button" onClick={logout}>
          <i className='bi bi-box-arrow-in-left' alt="Kirjaudu ulos" />
        </button>
        <button className="profile_button" onClick={authPage}>
          <i className='bi bi-person-fill' alt="Profiili"  />
        </button>
      </div>
    </header>
  )
}
