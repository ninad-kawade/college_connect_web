import { io, type Socket } from 'socket.io-client'

import { API_ORIGIN } from '../api/client'
import { useAuthStore } from '../stores/authStore'

let socket: Socket | null = null

export const getSocket = () => {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL || API_ORIGIN, {
      auth: { token: useAuthStore.getState().token },
      autoConnect: false,
      withCredentials: true,
    })
  }
  socket.auth = { token: useAuthStore.getState().token }
  return socket
}
