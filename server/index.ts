import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import type { ClientToServerEvents, JoinRoomData, MessageData, ServerToClientEvents } from '../shared/types.js';
import cors from 'cors';

const PORT = 3001;
const app = express();
app.use(cors())
const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("join_room", (data: JoinRoomData) => {
        socket.join(data.room);

        // Store the username on the socket object so we can use it during disconnect
        (socket as any).username = data.username;
        (socket as any).room = data.room;

        updateRoomCount(data.room);

        console.log(`User ${data.username} joined room ${data.room}`);

        // Notify other users in the room
        socket.to(data.room).emit('receive_message', {
            room: data.room,
            message: `${data.username} has joined the chat`,
            author: 'System',
            timestamp: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
            }),
            isSystem: true
        })
    })

    socket.on('typing', (data: { room: string; username: string; isTyping: boolean}) => {
        socket.to(data.room).emit('display_typing', data);
    })

    // Listen for a message from a client
    socket.on("send_message", (data: MessageData) => {
        socket.to(data.room).emit("receive_message", data)
    });

    socket.on("disconnect", () => {
        const username = (socket as any).username;
        const room = (socket as any).room;

        if (username && room) {
            socket.to(room).emit("receive_message", {
                room,
                message: `User ${username} has left the chat`,
                author: "System",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isSystem: true,
            })

            setTimeout(() => updateRoomCount(room), 100);
        }
        console.log(`User disconnected: ${socket.id}`);
    })
});

// Helper function to send the current user count to a room
const updateRoomCount = (room: string) => {
    const count = io.sockets.adapter.rooms.get(room)?.size || 0;
    io.to(room).emit('room_data', { room, count });
}

httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})
