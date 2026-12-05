import { Button, Alert } from 'react-bootstrap'
import { useState } from 'react'
import axios from 'axios'

function GroupSettings({showPopUp, closePopUp, groupId}) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState ({})

  if(!showPopUp) {return <></>}

  const validateForm = () => {
    const newErrors = {}
    /*if (!userName.trim()) newErrors.form = 'Käyttäjän nimi vaaditaan.'*/
    return newErrors
  }

  const deleteGroup = async () => {

    setIsDeleting(true)
    try {
      await axios.delete(`/api/groups/${groupId}/remove-group`)

      setErrors({form: undefined }) // Flush error/success to not have both render at the same time.
      setSuccess({form: 'Ryhmä on poistettu!'})
    } catch (error) {
      setSuccess({form: undefined })
      setErrors({ form: error.response.data.message })
    } finally {
      setIsDeleting(false)
    }
  }

  return(
    <>
        <div className='group-creation-foundation'>
            <div className='group-creation-form'>
                <h2 className='title'>Asetukset</h2>
                <div className='group-creation-alert-field'>
                    {errors.form && <Alert className='group-creation-error' variant="danger" role="alert">{errors.form}</Alert>}
                    {success.form && <Alert className='group-creation-success' variant="success" role="alert">{success.form}</Alert>}
                </div>

                <div id='settings' className='group-create-buttons-container'>
                    <Button id='settings' className="group-create-buttons" onClick={deleteGroup} disabled={isDeleting} >
                        {isDeleting ? 'Poistetaan...' : 'Poista valittu ryhmä'}
                    </Button>

                    <Button id='settings' className="group-create-buttons" onClick={closePopUp}>Takaisin</Button>
                </div>
            </div>
        </div>
    </>
  )
}

export default GroupSettings