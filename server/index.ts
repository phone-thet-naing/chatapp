import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import type { ChatMessage, ClientToServerEvents, ServerToClientEvents } from '../shared/types.js';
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

    socket.on("join_room", (roomId: string) => {
        socket.join(roomId);
        console.log(`User ${socket.id} joined room ${roomId}`);
    })

    // Listen for a message from a client
    socket.on("send_message", (data: ChatMessage) => {
        // Logic to send it to others
    });

    socket.on("disconnect", () => {
        console.log(`User disconnected: ${socket.id}`);
    })
});

httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})
