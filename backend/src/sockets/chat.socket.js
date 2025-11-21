export default function registerChatSocket(io) {
  io.on('connection', (socket) => {
    socket.on('joinRoom', ({ roomId }) => {
      socket.join(roomId);
    });

    socket.on('typing', ({ roomId, user }) => {
      socket.to(roomId).emit('typing', { user });
    });

    socket.on('stopTyping', ({ roomId, user }) => {
      socket.to(roomId).emit('stopTyping', { user });
    });
  });
}
