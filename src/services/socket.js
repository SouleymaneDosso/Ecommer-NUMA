// import { io } from "socket.io-client";

// const API_URL = import.meta.env.VITE_API_URL || "";

// export const socket = io(API_URL || undefined, {
//   autoConnect: true,
//   transports: ["websocket", "polling"],
// });


import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL || "";

export const socket = io(API_URL || undefined, {
  autoConnect: false,
  transports: ["websocket", "polling"],

  auth: (callback) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("tokenLivreur") ||
      localStorage.getItem("adminToken");

    callback({ token });
  },
});
