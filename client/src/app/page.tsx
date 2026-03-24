'use client';

import { useSocket } from "@/context/SocketContext";
import Image from "next/image";
import { useEffect, useState } from "react";
import { MessageData, TypingEventData } from "../../../shared/types";



export default function Home() {
  const { socket, isConnected } = useSocket()
  const [userCount, setUserCount] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'joined'>('idle');
  const [username, setUsername] = useState<string>('');
  const [room, setRoom] = useState<string>('');
  const [currentMessage, setCurrentMessage] = useState('');
  const [messageList, setMessageList] = useState<MessageData[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  let typingTimeout: NodeJS.Timeout;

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
      console.log({ currentMessage })
    }
  }

  const handleTyping = () => {
    if (socket) {
      socket.emit('typing', { room, username, isTyping: true });

      if (typingTimeout) clearTimeout(typingTimeout);

      typingTimeout = setTimeout(() => {
        socket.emit("typing", { username, room, isTyping: false });
      }, 2000)
    }
  }

  // Listen for incoming messages
  useEffect(() => {
    if (socket) {
      socket.on('room_data', (data: { count: number }) => {
        setUserCount(data.count);
      })

      socket.on('receive_message', (data) => {
        setMessageList((list) => [...list, data])
      })

      socket.on('display_typing', (data: TypingEventData) => {
        setTypingUser(data.isTyping ? data.username : null);
      })
    }

    return () => {
      socket?.off('room_data')
      socket?.off('receive_message')
      socket?.off('display_typing')
    }
  }, [socket]);

  const handleJoin = () => {
    if (username !== '' && room !== '') {
      setStatus('loading');

      // Send the room id to server so that server knows where to put the user
      socket?.emit('join_room', { room, username })

      setTimeout(() => {
        setStatus('joined')
      }, 500)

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
          <div className="p-4 border-b bg-blue-500 text-white rounded-t-lg">
            <h2 className="font-bold">Room: {room}</h2>
            <p className="text-xs opacity-80">Logged in as user: {username}</p>

            <div className="bg-blue-400 px-3 py-1 rounded-full border border-blue-300 flex gap-2 items-center text-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
              </span>
              {userCount} {userCount === 1 ? 'User' : 'Users'} Online
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <p className="text-gray-400 italic text-center">Welcome to the room</p>
            {messageList.map((msgContent, index) => (
              <div key={index} className="flex items-start gap-2.5 mb-2">

                <div className="flex flex-col w-full max-w-[320px] leading-1.5 p-4 bg-neutral-50 rounded-e-lg rounded-es-lg">
                  <div className="flex items-center space-x-1.5 rtl:space-x-reverse">
                    <span className="text-sm font-semibold text-heading">{msgContent.author}</span>
                    <span className="text-sm text-body">{msgContent.timestamp}</span>
                  </div>
                  <p className="text-sm py-2.5 text-body">{msgContent.message}</p>
                  <span className="text-xs text-body">Delivered</span>
                </div>
                <button id="dropdownMenuIconButton" data-dropdown-toggle="dropdownDots" data-dropdown-placement="bottom-start" className="inline-flex self-center items-center text-body hover:text-heading bg-neutral-primary box-border border border-transparent hover:bg-neutral-tertiary focus:ring-4 focus:ring-neutral-tertiary rounded-base p-1.5 focus:outline-none" type="button">
                  <svg className="w-6 h-6" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeWidth="3" d="M12 6h.01M12 12h.01M12 18h.01" /></svg>
                </button>
                <div id="dropdownDots" className="z-10 bg-neutral-primary-medium border border-default-medium rounded-base shadow-lg w-40 hidden">
                  <ul className="p-2 text-sm text-body font-medium" aria-labelledby="dropdownMenuIconButton">
                    <li>
                      <a href="#" className="block w-full p-2 hover:bg-neutral-tertiary-medium hover:text-heading rounded-md">Reply</a>
                    </li>
                    <li>
                      <a href="#" className="block w-full p-2 hover:bg-neutral-tertiary-medium hover:text-heading rounded-md">Forward</a>
                    </li>
                    <li>
                      <a href="#" className="block w-full p-2 hover:bg-neutral-tertiary-medium hover:text-heading rounded-md">Copy</a>
                    </li>
                    <li>
                      <a href="#" className="block w-full p-2 hover:bg-neutral-tertiary-medium hover:text-heading rounded-md">Report</a>
                    </li>
                    <li>
                      <a href="#" className="block w-full p-2 hover:bg-neutral-tertiary-medium hover:text-heading rounded-md">Delete</a>
                    </li>
                  </ul>
                </div>
              </div>
            ))}
          </div>


          <div className="px-4 py-1 h-6">
            {typingUser && (
              <p className="text-xs italic animate-pulse text-gray-500">{typingUser} is typing...</p>
            )}
          </div>
          <div className="p-4 border-t flex gap-2">
            <input
              type="text"
              className="p-4 rounded flex-1 border"
              value={currentMessage}
              placeholder="Type a message..."
              onChange={(e) => {
                setCurrentMessage(e.target.value);
                handleTyping();
              }}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button
              className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer"
              onClick={sendMessage}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
