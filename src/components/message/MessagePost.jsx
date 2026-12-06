import { useState } from 'react';
import axios from 'axios';
import { Form } from 'react-bootstrap';
import './MessagePost.css';


function MessagePost({ groupId, onMessageSent }) {
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!message.trim()) return;

    try {
      await axios.post(`/api/groups/${groupId}/messages`, { message: message });
      setMessage('');
      onMessageSent();
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <Form className='message-input' onSubmit={message => handleSubmit(message)}>
      <input type="text" placeholder="Kirjoita viesti..." value={message} onChange={(event) => setMessage(event.target.value)} />
      <button type="submit">
        <i className="bi bi-send-fill" aria-hidden='true' />
      </button>
    </Form>
  );
}

export default MessagePost;