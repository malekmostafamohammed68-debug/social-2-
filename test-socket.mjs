import { io } from "socket.io-client";

const URL = process.env.SOCKET_URL || "http://localhost:3000";
const TOKEN = process.env.TEST_TOKEN || "PUT_YOUR_JWT_ACCESS_TOKEN_HERE";
const RECEIVER_ID = process.env.RECEIVER_ID || "PUT_OTHER_USER_ID_HERE";
const GROUP_ID = process.env.GROUP_ID || "";

const socket = io(URL, {
  auth: {
    authorization: `Bearer ${TOKEN}`,
  },
  transports: ["websocket", "polling"],
});

socket.on("connect", () => {
  console.log("Connected:", socket.id);

  // 1) اختبار رسالة OVO مع ACK
  socket.emit(
    "send_message",
    { sendTo: RECEIVER_ID, content: "Test OVO message from Node script" },
    (ack) => {
      console.log("send_message ACK:", ack);
    }
  );

  // 2) اختبار الانضمام لـ Room + رسالة جروب (لو معاك groupId)
  if (GROUP_ID) {
    socket.emit("join_room", { roomId: GROUP_ID });
    socket.emit(
      "send_group_message",
      { groupId: GROUP_ID, content: "Test Group message from Node script" },
      (ack) => {
        console.log("send_group_message ACK:", ack);
      }
    );
  }
});

socket.on("new_ovo_message", (payload) => console.log("new_ovo_message:", payload));
socket.on("message_sent", (payload) => console.log("message_sent:", payload));
socket.on("joined_room", (payload) => console.log("joined_room:", payload));
socket.on("new_group_message", (payload) => console.log("new_group_message:", payload));
socket.on("custom_connect_error", (err) => console.error("custom_connect_error:", err));
socket.on("connect_error", (err) => console.error("connect_error:", err.message));
