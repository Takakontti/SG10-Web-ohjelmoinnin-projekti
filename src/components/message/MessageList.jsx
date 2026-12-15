import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Virtuoso } from 'react-virtuoso'
import './MessageList.css'

const PAGE_SIZE = 8
const FIRST_ITEM_INDEX = 100000

function MessageList({ groupId, refresh, onMessagesRead }) {
  const [messages, setMessages] = useState([])
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [firstItemIndex, setFirstItemIndex] = useState(FIRST_ITEM_INDEX)
  const virtuosoRef = useRef(null)
  const loadingOlderRef = useRef(false)
  const scrollAnchorRef = useRef(null)

  const route = `/api/groups/${groupId}/messages`

  useEffect(() => {
    if (!groupId) return

    const controller = new AbortController()
    setMessages([])
    setHasMore(false)
    setError('')
    setFirstItemIndex(FIRST_ITEM_INDEX)
    setLoading(true)

    async function loadMessages() {
      try {
        const response = await axios.get(route, {
          params: { limit: PAGE_SIZE, offset: 0 },
          signal: controller.signal
        })
        onMessagesRead(groupId)
        const initialMessages = [...response.data.messages].reverse()
        scrollAnchorRef.current = {
          index: FIRST_ITEM_INDEX + initialMessages.length - 1
        }
        setMessages(initialMessages)
        setHasMore(Boolean(response.data.hasMore))
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError('Viestejä ei voitu hakea.')
          console.error('Failed to load messages:', requestError)
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadMessages()

    return () => controller.abort()
  }, [route, groupId, refresh, onMessagesRead])

  useLayoutEffect(() => {
    if (scrollAnchorRef.current !== null) {
      virtuosoRef.current?.scrollToIndex({
        index: scrollAnchorRef.current.index,
      })
      scrollAnchorRef.current = null
    }
  }, [messages, firstItemIndex])

  const loadOlderMessages = useCallback(async () => {
    if (loadingOlderRef.current || !hasMore) return

    loadingOlderRef.current = true
    setError('')

    try {
      const response = await axios.get(route, {
        params: { limit: PAGE_SIZE, offset: messages.length }
      })
      const olderMessages = [...response.data.messages].reverse()

      if (olderMessages.length) {
        const addedCount = olderMessages.length
        setFirstItemIndex((index) => index - addedCount)
        setMessages((previous) => [...olderMessages, ...previous])
      }
      setHasMore(Boolean(response.data.hasMore))
    } catch (requestError) {
      setError('Viestejä ei voitu hakea.')
      console.error('Failed to load additional messages:', requestError)
    } finally {
      loadingOlderRef.current = false
    }
  }, [hasMore, messages, route])

  if (loading && messages.length === 0) {
    return <div className='message-list-status'>Haetaan viestejä...</div>
  }

  if (error) {
    return <div className='message-list-status'>{error}</div>
  }

  return (
    <Virtuoso
      ref={virtuosoRef}
      key={groupId}
      style={{ height: '100%', width: '100%' }}
      data={messages}
      firstItemIndex={firstItemIndex}
      startReached={loadOlderMessages}
      computeItemKey={(_, message) => message.id}
      skipAnimationFrameInResizeObserver
      increaseViewportBy={{ top: 300 }}
      itemContent={(_, message) => {
        const postedDate = new Date(message.created_at).toLocaleString()

        return (
          <li className='message-item'>
            <h2 className='message-username'>{message.username || 'Tuntematon Käyttäjä'}</h2>
            <time className='message-post-date' dateTime={message.created_at}>{postedDate}</time>
            <p className='message-content'>{message.message}</p>
          </li>
        )
      }}
    />
  )
}

export default MessageList