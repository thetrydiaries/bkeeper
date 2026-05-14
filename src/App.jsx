import { useState, useEffect } from 'react'
import Onboard from './screens/Onboard'
import Connect from './screens/Connect'
import Review  from './screens/Review'
import Library from './screens/Library'
import { getApiKey } from './lib/storage'

export default function App() {
  const [screen, setScreen]           = useState('onboard')
  const [accessToken, setAccessToken] = useState(null)
  const [photos, setPhotos]           = useState([])

  useEffect(() => {
    if (getApiKey()) setScreen('connect')
  }, [])

  switch (screen) {
    case 'onboard':
      return <Onboard onComplete={() => setScreen('connect')} />

    case 'connect':
      return (
        <Connect
          onConnect={token => {
            setAccessToken(token)
            setScreen('review')
          }}
        />
      )

    case 'review':
      return (
        <Review
          accessToken={accessToken}
          photos={photos}
          setPhotos={setPhotos}
          onLibrary={() => setScreen('library')}
        />
      )

    case 'library':
      return (
        <Library
          photos={photos}
          onReview={() => setScreen('review')}
        />
      )

    default:
      return <Onboard onComplete={() => setScreen('connect')} />
  }
}
