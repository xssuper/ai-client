const form = document.getElementById('form');
const input = document.getElementById('input');
const chat = document.getElementById('chat');

function appendMessage(role, text) {
  const div = document.createElement('div');
  div.className = role === 'user' ? 'text-right my-2' : 'text-left my-2';
  div.innerHTML = `<div class="${role === 'user' ? 'bg-blue-100 inline-block rounded px-3 py-2' : 'bg-gray-200 inline-block rounded px-3 py-2'}">${text}</div>`;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const question = input.value.trim();
  if (!question) return;
  appendMessage('user', question);
  input.value = '';

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: question })
  });

  // 流式输出
  const reader = res.body.getReader();
  let decoder = new TextDecoder();
  appendMessage('assistant', '');
  let messageDiv = chat.lastChild.querySelector('div');
  let done, value;
  while (!( { done, value } = await reader.read()).done) {
    const chunk = decoder.decode(value);
    messageDiv.textContent += chunk;
    chat.scrollTop = chat.scrollHeight;
  }
});