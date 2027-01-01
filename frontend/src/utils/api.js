import { API_BASE } from '../config';

// Sends a change to the API. Never throws: check `ok`, then `error`.
export const sendRequest = async (method, path, token, body) => {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body && { 'Content-Type': 'application/json' })
      },
      ...(body && { body: JSON.stringify(body) })
    });
    const data = response.status === 204 ? null : await response.json();
    return {
      ok: response.ok,
      status: response.status,
      data,
      error: response.ok ? '' : data?.error || 'Something went wrong. Please try again.'
    };
  } catch (err) {
    return { ok: false, status: 0, data: null, error: 'Could not reach the server. Please try again.' };
  }
};
