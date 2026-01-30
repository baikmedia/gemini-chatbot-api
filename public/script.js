document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const conversation = [];

    const addMessage = (role, text) => {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${role}-message`);
    
        if (role === 'bot') {
            // Untuk pesan bot, ubah markdown sederhana ke HTML agar mudah dibaca
            let html = text
                // Keamanan dasar: hindari tag HTML mentah dalam respons
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                // Ubah **teks** menjadi tebal
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                // Ubah baris baru menjadi tag <br> untuk mempertahankan paragraf
                .replace(/\n/g, '<br />');
    
            messageElement.innerHTML = html;
        } else {
            // Untuk pesan pengguna, gunakan textContent untuk keamanan
            messageElement.textContent = text;
        }
    
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    };    chatForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const userMessage = userInput.value.trim();
        if (!userMessage) return;

        addMessage('user', userMessage);
        conversation.push({ role: 'user', text: userMessage });
        userInput.value = '';

        const thinkingMessageElement = addMessage('bot', 'Thinking<<.');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ conversation }),
            });

            if (!response.ok) {
                thinkingMessageElement.textContent = 'Failed to get response from server.';
                return;
            }

            const data = await response.json();

            if (data.result) {
                thinkingMessageElement.textContent = data.result;
                conversation.push({ role: 'model', text: data.result });
            } else {
                thinkingMessageElement.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Error fetching chat response:', error);
            thinkingMessageElement.textContent = 'Failed to get response from server.';
        }
    });
});