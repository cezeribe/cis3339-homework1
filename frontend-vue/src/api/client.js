export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function requestJson(path, body, method = 'POST') {
  let response

  try {
    response = await fetch(`/api${path}`, {
      method,
      ...(body === undefined
        ? {}
        : {
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
          }),
    })
  } catch (error) {
    throw new Error(
      'Unable to connect to the backend. Make sure the server is running at http://localhost:3000.',
      { cause: error },
    )
  }

  const responseText = await response.text()
  let data

  try {
    data = responseText ? JSON.parse(responseText) : null
  } catch {
    const message = response.ok
      ? 'The backend returned an invalid response.'
      : responseText.trim() || `Request failed with status ${response.status}.`
    throw new ApiError(message, response.status)
  }

  if (!response.ok) {
    throw new ApiError(
      data?.error || data?.message || `Request failed with status ${response.status}.`,
      response.status,
    )
  }

  return data
}
