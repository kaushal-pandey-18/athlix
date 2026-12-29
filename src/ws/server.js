import {WebSocket,WebSocketServer} from 'ws';

const HEARTBEAT_INTERVAL_MS = 30_000;

function sendJson(socket,payload){
    if(socket.readyState !== WebSocket.OPEN) return;

    socket.send(JSON.stringify(payload));
}

function broadcastJson(wss,payload){
    wss.clients.forEach((client) => {
        if(client.readyState === WebSocket.OPEN){
            sendJson(client,payload);
        }
    });
}

export function attachWebSocketServer(server){
    const wss = new WebSocketServer({ server ,path:'/ws',maxPayload: 1024 * 1024 }); // 1MB payload limit

    wss.on('connection', (socket) => {
        socket.isAlive = true;
        socket.on('pong', () => {
            socket.isAlive = true;
        });

        sendJson(socket, { message: 'Connected to WebSocket server.' });

        socket.on('error', (error) => {
            console.error('WebSocket error:', error);
        });
    });

    const heartbeatInterval = setInterval(() => {
        wss.clients.forEach((client) => {
            if (client.readyState !== WebSocket.OPEN) return;
            if (!client.isAlive) {
                client.terminate();
                return;
            }

            client.isAlive = false;
            client.ping();
        });
    }, HEARTBEAT_INTERVAL_MS);
    heartbeatInterval.unref();
    wss.on('close', () => clearInterval(heartbeatInterval));

    function broadcastMatchUpdate(match) {
        broadcastJson(wss, { type: 'match_update', data: match });
    }

    return {
        broadcastMatchUpdate
    };
}
