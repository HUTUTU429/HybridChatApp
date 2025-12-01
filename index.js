const WebSocket = require('ws');
const http = require('http');
const express = require('express');

// 创建Express应用和HTTP服务器
const app = express();
const server = http.createServer(app);

// 将HTTP服务器与WebSocket服务器关联
const wss = new WebSocket.Server({ server });

// 存储所有连接的客户端（用户）
const clients = new Map(); // 使用Map，key可以是用户ID
let messageHistory = []; // 存储聊天记录

// 当有WebSocket连接接入时
wss.on('connection', (ws) => {
    console.log('新的客户端已连接');

    // 1. 当收到客户端发来的消息时
    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);
            console.log('收到消息：', message);

            // 处理不同类型的消息
            switch (message.type) {
                case 'login':
                    // 用户登录，将其ID和连接关联起来
                    clients.set(message.userId, ws);
                    ws.userId = message.userId;
                    console.log(`用户 ${message.userId} 登录成功`);

                    // 可以发送历史消息给新用户
                    // ws.send(JSON.stringify({ type: 'history', data: messageHistory.slice(-50) })); // 发送最近50条
                    break;

                case 'chat':
                    // 构建要广播的消息对象
                    const chatMessage = {
                        type: 'chat',
                        userId: ws.userId,
                        text: message.text,
                        timestamp: Date.now()
                    };
                    // 将消息存入历史
                    messageHistory.push(chatMessage);

                    // 广播给所有连接的客户端（简单实现，广播给所有人）
                    clients.forEach((client, userId) => {
                        if (client.readyState === WebSocket.OPEN) {
                            client.send(JSON.stringify(chatMessage));
                        }
                    });
                    break;

                // 可以在这里添加其他消息类型，如‘image’，‘file’等
            }

        } catch (error) {
            console.error('处理消息时出错：', error);
        }
    });

    // 2. 当连接关闭时
    ws.on('close', () => {
        console.log(`客户端 ${ws.userId} 断开连接`);
        clients.delete(ws.userId); // 从Map中移除
    });
});

// 启动服务器，监听3000端口
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});