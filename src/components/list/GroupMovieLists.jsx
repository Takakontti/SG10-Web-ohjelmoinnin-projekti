import { useEffect, useState } from 'react'
import axios from 'axios'
import './GroupMovieLists.css'

export default function GroupMovieLists({ groupId, refresh }) {
  const [lists, setLists] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!groupId) return

    setLists([])
    setLoading(true)
    setError('')

    async function loadLists() {
      try {
        const response = await axios.get(`/api/groups/${groupId}/lists`)
        setLists(response.data.lists || [])
      } catch (error) {
        setError('Listoja ei voitu hakea.')
        console.error('Failed to load group movie lists:', error)
      } finally{
        setLoading(false)
      }
    }

    loadLists()
    return
  }, [groupId, refresh])

  if (loading) {
    return <p className='group-movie-lists-status'>Haetaan listoja...</p>
  }

  if (error) {
    return <p className='group-movie-lists-status'>{error}</p>
  }

  if (lists.length === 0) {
    return <p className='group-movie-lists-status'>Ryhmällä ei ole vielä listoja.</p>
  }

  return (
    <ul className='group-movie-lists'>
      {lists.map((list) => (
        <li className='group-movie-list-card' key={list.id}>
          <i className='bi bi-collection-play-fill' aria-hidden='true' />
          <div>
            <h2>{list.list_name}</h2>
              <time dateTime={list.created_at}>
                Luotu {new Date(list.created_at).toLocaleDateString('fi-FI')}
              </time>
          </div>
        </li>
      ))}
    </ul>
  )
}
