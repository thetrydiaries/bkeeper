const BASE = 'https://photoslibrary.googleapis.com/v1'

export async function fetchPhotos(accessToken, pageSize = 50, pageToken = null) {
  const params = new URLSearchParams({ pageSize: String(pageSize) })
  if (pageToken) params.set('pageToken', pageToken)

  const res = await fetch(`${BASE}/mediaItems?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Google Photos ${res.status}: ${body}`)
  }

  const data = await res.json()
  return {
    photos: (data.mediaItems || []).filter(item =>
      item.mimeType?.startsWith('image/')
    ),
    nextPageToken: data.nextPageToken || null,
  }
}

// Append Google's image-serving size params to a baseUrl
export function photoUrl(baseUrl, width = 1200) {
  return `${baseUrl}=w${width}`
}

export function thumbUrl(baseUrl, size = 400) {
  return `${baseUrl}=w${size}-h${size}-c`
}
