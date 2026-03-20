export interface MessageData {
    room: string;
    author: string;
    message: string;
    timestamp: string;
    isSystem?: boolean;
}

export interface ServerToClientEvents {
    receive_message: (data: MessageData) => void;
    room_data: ({ room, count }: { room: string, count: number }) => void;
    display_typing: (data: TypingEventData) => void;
}

export interface ClientToServerEvents {
    send_message: (data: MessageData) => void;
    join_room: (data: JoinRoomData) => void;
    typing: (data: TypingEventData) => void;
}

export interface JoinRoomData {
    room: string,
    username: string
}

export interface TypingEventData {
    room: string;
    username: string;
    isTyping: boolean;
}