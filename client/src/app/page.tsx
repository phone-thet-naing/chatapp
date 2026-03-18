'use client';

import { useSocket } from "@/context/SocketContext";
import Image from "next/image";
import { useEffect, useState } from "react";



export default function Home() {
  const { socket, isConnected } = useSocket()

  const [status, setStatus] = useState<'idle' | 'loading' | 'joined'>('idle');
  const [username, setUsername] = useState<string>('');
  const [room, setRoom] = useState<string>('');
  const [currentMessage, setCurrentMessage] = useState('');
  const [messageList, setMessageList] = useState<any[]>([])

  const sendMessage = async () => {
    if (socket && currentMessage !== '') {
      const messageData = {
        room: room,
        author: username,
        message: currentMessage,
        timestamp: new Date(Date.now()).getHours() + ":" + new Date(Date.now()).getMinutes(),
      }

      socket.emit('send_message', messageData);

      setMessageList((list) => [...list, messageData])
      setCurrentMessage('')
    }
  }

  // Listen for incoming messages
  useEffect(() => {
    if (socket) {
      socket.on('receive_message', (data) => {
        setMessageList((list) => [...list, data])
      })
    }

    return () => {
      socket?.off('receive_message')
    }
  }, [socket])

  const handleJoin = () => {
    if (username !== '' && room !== '') {
      setStatus('loading');

      // Send the room id to server so that server knows where to put the user
      socket?.emit('join_room', room)

      setTimeout(() => {
        setStatus('joined')
      }, 1000)

      console.log({ username, room, isConnected })
    }
  }
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      {/* IDLE STATE: The Login Form */}
      {status === 'idle' && (
        <div className="bg-white p-8 rounded-lg shawdow-md width-full max-w-md">
          <h1 className="text-2xl text-center font-bold mb-8">Join Chat</h1>
          <input
            type="text"
            placeholder="Username..."
            className="w-full p-2 mb-4 border rounded"
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="text"
            placeholder="Room ID (e.g. KpopTrend)"
            className="w-full p-2 mb-4 border rounded"
            onChange={(e) => setRoom(e.target.value)}
          />

          <button
            onClick={handleJoin}
            disabled={!isConnected}
            className="w-full bg-blue-600 text-white p-2 rounded cursor-pointer hover:bg-blue-700 disable:bg-gray-400"
          >
            Join
          </button>
        </div>
      )}

      {/* LOADING STATE */}
      {status === 'loading' && (
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-b-2 rounded-full mb-4 border-blue-400"></div>
          <p className="text-gray-600">Joining {room}...</p>
        </div>
      )}

      {/* JOINED STATE */}
      {status === 'joined' && (
        <div className="w-full max-w-2xl bg-white rounded-lg shadow-xl h-[600px] flex flex-col">
          <div className="p-4 border-b bg-blue-600 text-white rounded-t-lg">
            <h2 className="font-bold">Room: {room}</h2>
            <p className="text-xs opacity-80">Logged in as user: {username}</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <p className="text-gray-400 italic text-center">Welcome to the room</p>
          </div>

          <div className="p-4 border-t flex gap-2">
            <input
              type="text"
              className="p-4 rounded flex-1 border"
              placeholder="Type a message..."
            />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
