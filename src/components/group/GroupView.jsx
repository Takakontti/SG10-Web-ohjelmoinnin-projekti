import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router'
import axios from 'axios'
import './GroupView.css'
import NavBar from '../NavBar'
import ReviewList from '../review/ReviewList'
import MessageList from '../message/MessageList'
import GroupMembers from './GroupMembers'
import GroupCreation from './GroupCreation'
import AddUserToGroup from './AddUserToGroup'
import GroupSettings from './GroupSettings'
import MessagePost from '../message/MessagePost'
import GroupMovieLists from '../list/GroupMovieLists'

export default function GroupView() {
  const navigate = useNavigate()
  const location = useLocation()
  const requestedGroupId = location.state?.selectedGroupId || ''
  const [groups, setGroups] = useState([])
  const [selectedGroupId, setSelectedGroupId] = useState(requestedGroupId)
  const [groupsLoading, setGroupsLoading] = useState(true)
  const [groupsError, setGroupsError] = useState('')
  const [groupName, setGroupName] = useState('')
  const [groupContent, setGroupContent] = useState(location.state?.groupContent || 'reviews')
  const [creationPopUp, setCreationPopUp] = useState(false)
  const [addUserPopUp, setAddUserPopUp] = useState(false)
  const [groupSettingsPopUp, setGroupSettingsPopUp] = useState(false)
  const [refreshView, setRefreshView] = useState(0)
  const [refreshProp, setRefreshProp] = useState(false)

  // Have to use a callback so this doesn't get stuck in a loop. Looks stupid IK.
  const handleMessagesRead = useCallback((groupId) => {
    setGroups((currentGroups) => currentGroups.map((group) => (
      group.id === groupId 
        ? { ...group, hasUnreadMessages: false } 
        : group
    )))
  }, [])

  function groupNames(value) {
    const selectedGroup = groups.find((group) => group.id === value)

    if (selectedGroup) {
      setSelectedGroupId(selectedGroup.id)
      setGroupName(selectedGroup.name)
      sessionStorage.setItem('selectedGroupId', selectedGroup.id)
    }
  }

  function showChatPopUps() {
    if(creationPopUp && !addUserPopUp && !groupSettingsPopUp) {
      if(!refreshProp) {
        setRefreshProp(true)
      }
      return <GroupCreation showPopUp={creationPopUp} closePopUp={() => setCreationPopUp(false)} />
    } 
    else if (addUserPopUp && !creationPopUp && !groupSettingsPopUp) {
      if(!refreshProp) {
        setRefreshProp(true)
      }
      return <AddUserToGroup showPopUp={addUserPopUp} closePopUp={() => setAddUserPopUp(false)} groupName={groupName} groupId={selectedGroupId} />
    }
    else if (groupSettingsPopUp && !creationPopUp && !addUserPopUp) {
      if(!refreshProp) {
        setRefreshProp(true)
      }
      return <GroupSettings showPopUp={groupSettingsPopUp} closePopUp={() => setGroupSettingsPopUp(false)} groupId={selectedGroupId} />
    }
    else {
      if(creationPopUp || addUserPopUp || groupSettingsPopUp) { // This is here so we can never set these values to true permanently. 
        setAddUserPopUp(false)
        setCreationPopUp(false) 
        setGroupSettingsPopUp(false)
      }

      if (refreshProp) {
        setRefreshProp(false)
        setRefreshView((current) => current + 1)
      }

      return (
        <div className='group-review-list'>
          {/* Oh no */}
          {selectedGroupId === '' ? <p>Odotetaan</p> : (
            groupContent === 'reviews'
              ? <ReviewList groupId={selectedGroupId} />
              : groupContent === 'messages'
                ? <MessageList groupId={selectedGroupId} refresh={refreshView} onMessagesRead={handleMessagesRead}/>
                : <GroupMovieLists groupId={selectedGroupId} refresh={refreshView} />
          )}
        </div> )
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
        const savedGroupId = sessionStorage.getItem('selectedGroupId')
        const savedGroup = availableGroups.find((group) => group.id === savedGroupId)
        const groupToSelect = requestedGroup || savedGroup || availableGroups[0]

        if (groupToSelect) {
          setSelectedGroupId(groupToSelect.id)
          setGroupName(groupToSelect.name)
          sessionStorage.setItem('selectedGroupId', groupToSelect.id)
        } else {
          setSelectedGroupId('')
          setGroupName('')
          sessionStorage.removeItem('selectedGroupId')
        }
      } catch (error) {
        console.error('Failed to load review groups:', error)
        setGroupsError('Ryhmiä ei voitu hakea. Kirjaudu sisään ja yritä uudelleen.')
      } finally {
        setGroupsLoading(false)
      }
    }

    loadGroups()
  }, [requestedGroupId, refreshView])

  return(
    <>
      <div className='main-foundation'>
        <NavBar />

        <div className='main-group-container' /*onTouchEnd={handleSwipe}*/>
          <div id='button-parent' className='action group-chat-button-container'>
            <button className="group-buttons" onClick={() => setGroupSettingsPopUp(true)} >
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
                  title={`${group.name}`}
                >
                  {Array.from(group.name)[0].toUpperCase()} 
                  {Array.from(group.name)[1]?.toLowerCase()}
                  {group.hasUnreadMessages && <div className='group-unread-indicator' aria-hidden='true' />}
                </button>
              ))}
            </div>

            <button title='Luo ryhmä' className="group-buttons" onClick={() => setCreationPopUp(true)}>
              <i className="bi bi-plus-lg" aria-hidden="true" />
            </button>
          
            <button
              className="group-buttons"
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
            <div className='group-feed-switch' role='group' aria-label='Ryhmän sisältö'>
              <h1>{groupName}</h1>
              <button
                type='button'
                className='group-buttons'
                title='Arvostelut'
                aria-pressed={groupContent === 'reviews'}
                onClick={() => setGroupContent('reviews')}
              >
                <i className="bi bi-star-fill" aria-hidden="true" />
              </button>
              <button
                type='button'
                className='group-buttons'
                title='Viestit'
                aria-pressed={groupContent === 'messages'}
                onClick={() => setGroupContent('messages')}
              >
                <i className="bi bi-chat-left-text-fill" aria-hidden="true" />
              </button>
              <button
                type='button'
                className='group-buttons'
                title='Listat'
                aria-pressed={groupContent === 'lists'}
                onClick={() => setGroupContent('lists')}
              >
                <i className="bi bi-collection-play-fill" aria-hidden="true" />
              </button>
            </div>
            {showChatPopUps()}
            {groupContent === 'messages' && (
              <MessagePost groupId={selectedGroupId} onMessageSent={() => setRefreshView((current) => current + 1)} />
            )}
          </div>

          <div id='participants' className='action group-chat-participants'>
            <h1>Jäsenet</h1>
            {selectedGroupId === '' ? <p>Odotetaan</p> : <GroupMembers groupId={selectedGroupId} refresh={refreshView} />}

            <button title='Lisää käyttäjiä ryhmään' id='new-user-button' className="group-buttons" onClick={() => setAddUserPopUp(true)} >
              <i className="bi bi-plus-lg" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}