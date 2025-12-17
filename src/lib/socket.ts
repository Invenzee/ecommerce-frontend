import { io } from "socket.io-client";

const URL = "https://ecommerce-nodejs-production-4abd.up.railway.app/";

export const socket = io(URL, {
    transports: ["websocket"],
    autoConnect: false,
});
