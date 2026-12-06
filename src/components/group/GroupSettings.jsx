import { Button, Alert } from 'react-bootstrap'
import { useState, useEffect } from 'react'
import axios from 'axios'

function GroupSettings({showPopUp, closePopUp, groupId}) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState ({})
  const [usernames, setUsernames] = useState([])
  const [selectedUserName, setSelectedUserName] = useState([])
  const [kickButtonPressed, setKickButtonPressed] = useState(false)

  if(!showPopUp) {return <></>}

  const deleteGroup = async () => {
    setIsDeleting(true)
    try {
      await axios.delete(`/api/groups/${groupId}/remove-group`)

      setErrors({ form: undefined }) // Flush error/success to not have both render at the same time.
      setSuccess({ form: 'Ryhmä on poistettu!' })
    } catch (error) {
      setSuccess({ form: undefined })
      setErrors({ form: error.response.data.message })
    } finally {
      setIsDeleting(false)
    }
  }

  const leaveGroup = async () => {
    setIsDeleting(true)
    try {
      const response = await axios.delete(`/api/groups/${groupId}/leave-group`)

      setErrors({ form: undefined }) // Flush error/success to not have both render at the same time.
      setSuccess({ form: response.data.message })
    } catch (error) {
      setSuccess({ form: undefined })
      setErrors({ form: error.response.data.message })
    } finally {
      setIsDeleting(false)
    }
  }

  const kickUserFromGroup = async () => {
    try {
        console.log(selectedUserName)
        const response = await axios.delete(`/api/groups/${(groupId)}/${(selectedUserName)}/kick-user-from-group`)

        setErrors({ form: undefined }) // Flush error/success to not have both render at the same time.
        setSuccess({ form: response.data.message })
    } catch (error) {
        setSuccess({ form: undefined })
        setErrors({ form: error.response.data.message })
    }
  }

  useEffect(() => {
    const loadUsernames = async () => {
      try {
        const response = await axios.get(`/api/groups/${(groupId)}/users-excluding-self`)
        setUsernames(response.data.usernames)
        setSelectedUserName(response.data.usernames[0])
        
      } catch (error) {
        setErrors({ form: 'Failed to load usernames.' })
      }
    }

    loadUsernames()
  }, [kickButtonPressed])

  return(
    <>
        <div className='group-creation-foundation'>
            {kickButtonPressed === true
            ?   <div className='group-creation-form'>
                    <h2 className='title'>Poista jäsen ryhmästä</h2>
                    <div className='group-creation-alert-field'>
                        {errors.form && <Alert className='group-creation-error' variant="danger" role="alert">{errors.form}</Alert>}
                        {success.form && <Alert className='group-creation-success' variant="success" role="alert">{success.form}</Alert>}
                    </div>

                    <div className='group-selection-group'>
                        <label className='form-label'>Käyttäjä:</label>
                        <select
                            className='group-select'
                            id='selection'
                            onChange={(event) => setSelectedUserName(event.target.value)}
                        >
                            {usernames.map((usernames) => (
                                <option value={usernames} key={usernames} >{usernames}</option>
                            ))}
                        </select>
                    </div>

                    <div id='settings' className='group-create-buttons-container'>
                        <Button id='settings' className="group-create-buttons" onClick={kickUserFromGroup}>
                            Poistä jäsen ryhmästä
                        </Button>

                        <Button id='settings' className="group-create-buttons group-back-button" 
                        onClick={() => {
                            setKickButtonPressed(false)
                            setErrors({ form: undefined })
                            setSuccess({ form: undefined })
                        }} >Takaisin</Button>
                    </div>
                </div>

            :   <div className='group-creation-form'>
                    <h2 className='title'>Asetukset</h2>
                    <div className='group-creation-alert-field'>
                        {errors.form && <Alert className='group-creation-error' variant="danger" role="alert">{errors.form}</Alert>}
                        {success.form && <Alert className='group-creation-success' variant="success" role="alert">{success.form}</Alert>}
                    </div>

                    <div id='settings' className='group-create-buttons-container'>
                        <Button id='settings' className="group-create-buttons" onClick={() => setKickButtonPressed(true)}>
                            Poista jäsen valitusta ryhmästä
                        </Button>

                        <Button id='settings' className="group-create-buttons" onClick={leaveGroup} disabled={isDeleting} >
                            {isDeleting ? 'Lähdetään...' : 'Lähde valitusta ryhmästä'}
                        </Button>

                        <Button id='settings' className="group-create-buttons" onClick={deleteGroup} disabled={isDeleting} >
                            {isDeleting ? 'Poistetaan...' : 'Poista valittu ryhmä'}
                        </Button>

                        <Button id='settings' className="group-create-buttons group-back-button" onClick={closePopUp}>Takaisin</Button>
                    </div>
                </div>
            }
        </div>
    </>
  )
}

export default GroupSettings