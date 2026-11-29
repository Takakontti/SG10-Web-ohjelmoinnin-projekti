import { Form } from 'react-bootstrap'
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router'
import axios from 'axios'
import './GroupView.css'
import NavBar from './NavBar'
import ReviewList from './review/ReviewList'
import GroupMembers from './GroupMembers'

export default function GroupView() {
  const navigate = useNavigate()
  const location = useLocation()
  const requestedGroupId = location.state?.selectedGroupId || ''
  const [groups, setGroups] = useState([])
  const [selectedGroupId, setSelectedGroupId] = useState(requestedGroupId)
  const [groupsLoading, setGroupsLoading] = useState(true)
  const [groupsError, setGroupsError] = useState('')
  const [groupName, setGroupName] = useState('')

  const groupCreation = () => {
    navigate('/GroupCreation')
  }

  function groupNames(value) {
    const selectedGroup = groups.find((group) => group.id === value)

    if (selectedGroup) {
      setSelectedGroupId(selectedGroup.id)
      setGroupName(selectedGroup.name)
    }
  }

  useEffect(() => {
    const loadGroups = async () => {
      try {
        const response = await axios.get('/api/groups/user-groups')
        const availableGroups = response.data.groups || []
        setGroups(availableGroups)

        const requestedGroup = availableGroups.find((group) => group.id === requestedGroupId)
        const groupToSelect = requestedGroup || availableGroups[0]

        if (groupToSelect) {
          setSelectedGroupId(groupToSelect.id)
          setGroupName(groupToSelect.name)
        } else {
          setSelectedGroupId('')
          setGroupName('')
        }
      } catch (error) {
        console.error('Failed to load review groups:', error)
        setGroupsError('Ryhmiä ei voitu hakea. Kirjaudu sisään ja yritä uudelleen.')
      } finally {
        setGroupsLoading(false)
      }
    }

    loadGroups()
  }, [requestedGroupId])

  return(
    <>
      <div className='main-foundation'>
        
        <NavBar />

        <div className='main-group-container'>
          <div className='action group-chat-button-container'>
            <button className="group-settings-btn" onClick={groupCreation}>
              <i className="bi bi-plus-lg" aria-hidden="true" />
            </button>
            <div className='group-select-container'>
              {groupsError && <p className='group-error' role='alert'>{groupsError}</p>}
              {groupsLoading && <p>Ladataan ryhmiä...</p>}
              {groups.map((group) => (
                <button
                  key={group.id}
                  className='group-select-btn'
                  onClick={() => groupNames(group.id)}
                  disabled={groupsLoading}
                >
                  {Array.from(group.name)[0].toUpperCase()}
                </button>
              ))}
            </div>
          

            <button
              className="new-list-btn"
              type="button"
              title="Luo lista"
              disabled={groupsLoading || !selectedGroupId}
              onClick={() => navigate('/CreateMovieList', {
                state: { selectedGroupId, selectedGroupName: groupName }
              })}
            >
              <i className="bi bi-bookmark-plus-fill" aria-hidden="true" />
            </button>
          </div>

          <div className='group-chat-section'>
            <h1>{groupName}</h1>
            <div className='group-review-list'>
              {selectedGroupId === '' ? <p>Odotetaan</p> : <ReviewList groupId={selectedGroupId} />}
            </div>
          </div>

          <div className='action group-chat-participants'>
            <h1>Jäsenet</h1>
            {selectedGroupId === '' ? <p>Odotetaan</p> : <GroupMembers groupId={selectedGroupId} />}
          </div>
        </div>
      </div>
    </>
  )
}