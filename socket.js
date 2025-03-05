const room = new WebsimSocket();

// Listen for connection and disconnection events
room.onmessage = (event) => {
  const data = event.data;
  switch (data.type) {
    case "connected":
      console.log(`User connected: ${data.username} (${data.clientId})`);
      break;
    case "disconnected":
      console.log(`User disconnected: ${data.username} (${data.clientId})`);
      break;
  }
};

// Export any necessary functions or variables
window.room = room;

