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

  /*function handleSwipe() {
    // define the minimum distance to trigger the action
    console.log('in swipe')
    const minDistance = -389
    const container = document.querySelector('.main-group-container')
    const buttonParent = document.getElementById('button-parent')
    const gButtons = document.getElementById('gBtn')
    const participants = document.getElementById('participants')
    const chat = document.getElementById('group-chat')
    // get the distance the user swiped
    const swipeDistance = container.scrollLeft - container.clientWidth;
    console.log(swipeDistance)
    if (swipeDistance <= -390) {
      console.log('in left')
      chat.style.visibility = 'hidden'
      participants.style.display = 'none'
      buttonParent.style.display = 'flex'
      gButtons.style.display = 'flex'
    } else if (swipeDistance > -230) {
      console.log('in right')
      chat.style.visibility = 'hidden'
      buttonParent.style.display = 'none'
      gButtons.style.display = 'none'
      participants.style.display = 'flex'
    } else {
      buttonParent.style.display = 'none'
      gButtons.style.display = 'none'
      participants.style.display = 'none'
      chat.style.visibility = 'visible'
    }
  }*/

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

        <div className='main-group-container' /*onTouchEnd={handleSwipe}*/>
          <div id='button-parent' className='action group-chat-button-container'>
            <button className="group-settings-btn" /*onClick={}*/>
              <i className="bi bi-gear" aria-hidden="true" />
            </button>
            <div className='group-select-container'>
              {groupsError && <p className='group-error' role='alert'>{groupsError}</p>}
              {groupsLoading && <p>Ladataan ryhmiä...</p>}
              {groups.map((group) => (
                <button
                  key={group.id}
                  id='gBtn'
                  className='group-select-btn'
                  onClick={() => groupNames(group.id)}
                  disabled={groupsLoading}
                >
                  {Array.from(group.name)[0].toUpperCase()}
                </button>
              ))}
            </div>

            <button title='Luo ryhmä' className="group-settings-btn" onClick={groupCreation}>
              <i className="bi bi-plus-lg" aria-hidden="true" />
            </button>
          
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

          <div id='group-chat' className='group-chat-section'>
            <h1>{groupName}</h1>
            <div className='group-review-list'>
              {selectedGroupId === '' ? <p>Odotetaan</p> : <ReviewList groupId={selectedGroupId} />}
            </div>
          </div>

          <div id='participants' className='action group-chat-participants'>
            <h1>Jäsenet</h1>
            {selectedGroupId === '' ? <p>Odotetaan</p> : <GroupMembers groupId={selectedGroupId} />}
          </div>
        </div>
      </div>
    </>
  )
}