# 💬 Realtime Chat Application

A full-stack real-time chat application built with **React Native (Expo)**, **Node.js**, **Express.js**, **Socket.IO**, and **MongoDB**.

Users can join the chat using a username, send and receive messages instantly, view chat history, and see typing indicators.

---

## 📱 Features

- ✅ User login using username
- ✅ Real-time messaging using Socket.IO
- ✅ Stores chat history in MongoDB
- ✅ Automatically loads previous messages
- ✅ Typing indicator
- ✅ Online user tracking
- ✅ Responsive React Native UI
- ✅ Error handling
- ✅ REST API for chat history
- ✅ Socket.IO real-time communication

---

## 📷 Screenshots

### Front Page
<p align="center">
  <img src="Screenshots/FrontPage.jpeg" width="250">
</p>

### Login Screen
<p align="center">
  <img src="Screenshots/Login%20Page.jpeg" width="250">
</p>

### Chat Screen (User 1)
<p align="center">
  <img src="Screenshots/Chat%20of%20chatuser.jpeg" width="250">
</p>

### Chat Screen (User 2)
<p align="center">
  <img src="Screenshots/Chat%20of%20siva%20kasi%20raja.jpeg" width="250">
</p>

### MongoDB Database
<p align="center">
  <img src="Screenshots/Data%20stored%20in%20database.png" width="700">
</p>

---

# 🚀 Demo

This application allows users to:

- Join the chat using a username
- Send and receive messages in real time
- View previous chat history
- See typing indicators
- Store messages permanently in MongoDB

---

# 🏗️ Project Structure

```text
RealtimeChatApp
│
├── backend
│   ├── config
│   ├── controllers
│   ├── models
│   ├── routes
│   ├── socket
│   ├── server.js
│   └── package.json
│
├── frontend
│   ├── assets
│   ├── src
│   │   ├── components
│   │   ├── navigation
│   │   ├── screens
│   │   ├── services
│   │   └── utils
│   ├── App.js
│   ├── app.json
│   ├── package.json
│   └── .env.example
│
├── Screenshots
├── RealtimeChatApp.postman_collection.json
└── README.md
```

---

# 🛠️ Technologies Used

## Frontend

- React Native
- Expo
- React Navigation
- AsyncStorage
- Socket.IO Client

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- dotenv
- CORS

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/sivakasiraja/RealtimeChatApp.git
cd RealtimeChatApp
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CORS_ORIGIN=*
```

Run the server:

```bash
npm start
```

Expected output:

```text
MongoDB Connected
Server listening on port 5000
```

---

## Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
EXPO_PUBLIC_API_URL=http://YOUR_PC_IP:5000
```

Example:

```env
EXPO_PUBLIC_API_URL=http://192.168.29.68:5000
```

Run Expo:

```bash
npx expo start --clear
```

Scan the QR code using **Expo Go**.

---

# 🌐 REST API

## Get Chat History

```http
GET /api/messages
```

Example Response

```json
[
  {
    "_id": "...",
    "username": "John",
    "message": "Hello",
    "timestamp": "..."
  }
]
```

---

# 🔌 Socket.IO Events

## Client → Server

### Send Message

```javascript
socket.emit("send_message", {
  username,
  message,
});
```

### Typing

```javascript
socket.emit("typing", {
  username,
});
```

### Stop Typing

```javascript
socket.emit("stop_typing", {
  username,
});
```

---

## Server → Client

### New Message

```javascript
socket.on("new_message", (data) => {});
```

### Typing Indicator

```javascript
socket.on("typing", (data) => {});
```

### Stop Typing

```javascript
socket.on("stop_typing", (data) => {});
```

### Online Users

```javascript
socket.on("online_users", (users) => {});
```

---

# 🔐 Environment Variables

## Backend

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CORS_ORIGIN=*
```

## Frontend

```env
EXPO_PUBLIC_API_URL=http://YOUR_PC_IP:5000
```

---

# 🚀 Future Improvements

- Private messaging
- Group chat
- Image sharing
- Message reactions
- Read receipts
- Push notifications
- JWT Authentication
- Profile pictures
- Emoji support
- Voice messages

---

# 👨‍💻 Author

**Siva Kasi Raja M**

---

# 💡 Skills Demonstrated

- React Native
- Expo
- Node.js
- Express.js
- MongoDB
- Socket.IO
- REST APIs
- AsyncStorage
- Real-time Communication
- Mobile App Development