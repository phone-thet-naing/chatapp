export interface ChatMessage {
    id: string;
    senderId: string;
    username: string;
    text: string;
    timestamp: number;
    roomId: string;
}

export interface ServerToClientEvents {
    receive_message: (data: any) => void;
}

export interface ClientToServerEvents {
    send_message: (data: any) => void;
    join_room: (roomId: string) => void;
}