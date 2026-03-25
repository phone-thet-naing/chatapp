'use client';

import { useSocket } from "@/context/SocketContext";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MessageData, TypingEventData } from "../../../shared/types";



export default function Home() {
  const { socket, isConnected } = useSocket();
  const [userCount, setUserCount] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'joined'>('idle');
  const [username, setUsername] = useState<string>('');
  const [room, setRoom] = useState<string>('');
  const [currentMessage, setCurrentMessage] = useState('');
  const [messageList, setMessageList] = useState<MessageData[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const [rooms, setRooms] = useState<string[]>([]);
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
  
  // Scroll to the bottom of the message list when a new message arrives
  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messageList]);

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
        <div className="w-full max-w-2xl bg-white rounded-lg shadow-xl h-150 flex flex-col">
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
            {messageList.map((msgContent, index) => {
              if (msgContent.isSystem) {
                return (
                  <div key={index} className="text-center my-2 animate-message-pop">
                    <span className="bg-gray-100 text-gray-500 text-[10px] px-3 py-1 rounded-full italic">
                      {msgContent.message}
                    </span>
                  </div>
                )
              }

              // For user messages 
              return (
                <div key={index}
                  className={`p-3 mb-1 rounded-2xl max-w-[75%] shadow-sm animate-message-pop ${username === msgContent.author
                    ? "bg-blue-500 text-white self-end rounded-br-none"
                    : "bg-white border border-gray-100 text-gray-800 self-start rounded-bl-none"
                    }`}
                >
                  <p className="font-bold text-xs mb-1 tracking-wide opacity-80">
                    {msgContent.author}
                  </p>
                  <p className="text-sm leading-relaxed">{msgContent.message}</p>
                  <p className="text-[10px] text-right mt-1.5 opacity-60 font-mono font-bold">{msgContent.timestamp}</p>

                </div>
              )
            })}
            <div ref={messageEndRef} />
          </div>


          <div className="px-4 py-1 h-6">
            {typingUser && (
              <div className="flex items-center gap-2 text-gray-400 animate-pulse">
                <div className="flex gap-1">
                  <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
                <p className="text-[11px] italic">{typingUser} is typing...</p>
              </div>
            )}
          </div>
          <div className="p-4 border-t flex gap-2">
            <input
              type="text"
              className="p-4 rounded flex-1 border text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={currentMessage}
              placeholder="Type a message..."
              onChange={(e) => {
                setCurrentMessage(e.target.value);
                handleTyping();
              }}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button
              className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-600"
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
