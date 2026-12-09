import { API_HOST, api } from "@/lib/api";

const LOCAL = ["localhost", "127.0.0.1", "::1"];

export function listen({ key, host, port, tls }, channel, onEvent) {
  const name = `private-${channel}`;
  const target = LOCAL.includes(host) ? API_HOST : host;
  let socket;
  let timer;
  let closed = false;
  let delay = 1000;

  const send = (current, event, data) => {
    if (current.readyState === WebSocket.OPEN) current.send(JSON.stringify({ event, data }));
  };

  const connect = () => {
    const current = new WebSocket(`${tls ? "wss" : "ws"}://${target}:${port}/app/${key}?protocol=7&client=js&version=1.0`);
    socket = current;

    current.onmessage = async ({ data }) => {
      const message = JSON.parse(data);
      const payload = typeof message.data === "string" ? JSON.parse(message.data) : message.data;

      if (message.event === "pusher:ping") {
        send(current, "pusher:pong", {});
      } else if (message.event === "pusher:connection_established") {
        try {
          const { auth } = await api("broadcasting/auth", {
            method: "POST",
            body: { socket_id: payload.socket_id, channel_name: name },
          });
          send(current, "pusher:subscribe", { auth, channel: name });
          delay = 1000;
        } catch {
          current.close();
        }
      } else if (message.channel === name && !message.event.startsWith("pusher")) {
        onEvent(payload);
      }
    };

    current.onerror = () => {};

    current.onclose = () => {
      if (closed) return;
      timer = setTimeout(connect, delay);
      delay = Math.min(delay * 2, 30000);
    };
  };

  connect();

  return () => {
    closed = true;
    clearTimeout(timer);
    socket.close();
  };
}
