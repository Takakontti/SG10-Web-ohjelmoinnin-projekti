import { Form, Button, Alert } from 'react-bootstrap'
import { useState } from 'react'
import axios from 'axios'

function AddUserToGroup({showPopUp, closePopUp, groups}) {
  const [userName, setUserName] = useState('')
  const [groupId, setGroupId] = useState('')
  const [isInviting, setIsInviting] = useState(false)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState ({})

  if(!showPopUp) {return <></>}

  const validateForm = () => {
    const newErrors = {}
    if (!groupId.trim()) newErrors.form = 'Valitse ryhmä.'
    if (!userName.trim()) newErrors.form = 'Käyttäjän nimi vaaditaan.'
    return newErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const formErrors = validateForm()
    setErrors(formErrors)

    if (Object.keys(formErrors).length > 0) {
      return
    }

    setIsInviting(true)
    try {
      await axios.post('/api/groups/invite-into-group', {
        userName: userName,
        groupId: groupId
      })
      console.log('Past axios')
      setSuccess({form: 'Käyttäjä on lisätty ryhmään!'})
    } catch (error) {
      setErrors({ form: error.response.data.message })
    } finally {
      setIsInviting(false)
    }
  }

  return(
    <>
        <div className='group-creation-foundation'>
            <div className='group-creation-form'>
                <h2 className='title' >Lisää käyttäjä ryhmään</h2>
                <Form onSubmit={handleSubmit}>
                    <div className='group-creation-alert-field'>
                        {errors.form && <Alert className='group-creation-error' variant="danger" role="alert">{errors.form}</Alert>}
                        {success.form && <Alert className='group-creation-success' variant="success" role="alert">{success.form}</Alert>}
                    </div>
                    <Form.Group id='select-group' className="group-creation-form-group">
                        <Form.Label>Ryhmä:</Form.Label>
                        <Form.Select
                            className='group-selection'
                            value={groupId}
                            onChange={(event) => setGroupId(event.target.value)}
                            disabled={groups.length === 0}
                        >
                            {groups.map((group) => (
                            <option value={group.id} key={group.id}>{group.name}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="group-creation-form-group">
                        
                        <Form.Label>Käyttäjän nimi:</Form.Label>
                        <Form.Control
                        className='group-input'
                        id='input-field'
                        type="text"
                        placeholder="Nimi tähän..."
                        value={userName}
                        onChange={(e) => {
                            setUserName(e.target.value)
                            // Tyhjentää errorit ja success messaget kun kenttään kirjoitetaan
                            setErrors((currentErrors) => ({ ...currentErrors, form: undefined }))
                            setSuccess((success) => ({ ...success, form: undefined }))
                        }} />
                    </Form.Group>
                    <div className='group-create-buttons-container'>
                        <Button className="group-create-buttons" onClick={closePopUp}>Takaisin</Button>
                        <Button variant="primary" type="submit" 
                            className="group-create-buttons"
                            onClick={() => {
                                // Tyhjentää success kentän jotta voit tehdä monta ryhmää ilman että success field on kokoajan näkyvillä
                                setSuccess((success) => ({ ...success, form: undefined }))
                            }}
                            disabled={isInviting}>
                                {isInviting ? 'Kutsutaan...' : 'Kutsu'}
                        </Button>
                    </div>
                </Form>
            </div>
        </div>
    </>
  )
}

export default AddUserToGroup