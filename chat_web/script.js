let ws = null;
let currentUserId = null;

// 登录函数
function login() {
    const userIdInput = document.getElementById('userIdInput');
    currentUserId = userIdInput.value.trim();

    if (!currentUserId) {
        alert('请输入用户ID');
        return;
    }

    const serverUrl = 'ws://localhost:3000';
    
    try {
        ws = new WebSocket(serverUrl);
    } catch (error) {
        console.error('创建WebSocket失败:', error);
        alert('创建连接失败: ' + error.message);
        return;
    }

    ws.onopen = () => {
        console.log('WebSocket连接成功');
        document.getElementById('loginPanel').style.display = 'none';
        document.getElementById('chatPanel').style.display = 'block';

        const loginMessage = {
            type: 'login',
            userId: currentUserId
        };
        
        try {
            ws.send(JSON.stringify(loginMessage));
        } catch (error) {
            console.error('发送登录消息失败:', error);
        }
        
        document.getElementById('messageInput').focus();
    };

    ws.onmessage = (event) => {
        try {
            const message = JSON.parse(event.data);
            console.log('收到消息:', message);
            displayMessage(message);
        } catch (error) {
            console.error('解析消息错误:', error, '原始数据:', event.data);
        }
    };

    ws.onerror = (error) => {
        console.error('WebSocket错误：', error);
    };

    ws.onclose = () => {
        console.log('WebSocket连接关闭');
    };
}

// 发送消息函数
function sendMessage() {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();

    if (!text) {
        alert('消息不能为空');
        return;
    }
    
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        alert('WebSocket连接未就绪');
        return;
    }

    const chatMessage = {
        type: 'chat',
        text: text,
        userId: currentUserId
    };

    try {
        ws.send(JSON.stringify(chatMessage));
        input.value = '';
    } catch (error) {
        console.error('发送消息失败:', error);
        alert('发送消息失败');
    }
}

// 显示消息函数
function displayMessage(message) {
    if (!message) {
        console.warn('收到空消息');
        return;
    }
    
    const messageContainer = document.getElementById('messageContainer');
    if (!messageContainer) {
        console.error('找不到消息容器');
        return;
    }

    const messageElement = document.createElement('div');
    messageElement.className = 'message';
    
    // 安全地处理可能为undefined的值
    const userId = message.userId || '未知用户';
    const text = message.text || '';
    
    if (userId === currentUserId) {
        messageElement.classList.add('own-message');
        messageElement.innerHTML = `<strong>我</strong>: ${text}`;
    } else {
        messageElement.classList.add('other-message');
        messageElement.innerHTML = `<strong>${userId}</strong>: ${text}`;
    }

    messageContainer.appendChild(messageElement);
    messageContainer.scrollTop = messageContainer.scrollHeight;
}

// 回车发送消息
document.getElementById('messageInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// 可选：添加一个清除聊天记录的函数
function clearChat() {
    const messageContainer = document.getElementById('messageContainer');
    if (messageContainer) {
        messageContainer.innerHTML = '';
    }
}