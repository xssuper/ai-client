export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 模型列表
    if (url.pathname === "/api/models") {
      const models = [
        { name: "gemini-2.5-flash", displayName: "Gemini 2.5 Flash (快速轻量)" },
        { name: "gemini-2.5-pro", displayName: "Gemini 2.5 Pro (高性能)" }
      ];
      return new Response(JSON.stringify({ models }), {
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    // 聊天逻辑
    if (request.method === "POST") {
      const { query, model } = await request.json();

      // 构造真实模型请求 URL
      const apiUrl = `https://ai-gateway-intl.eo-edgefunctions7.com/v1/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`;

      // 标准化 body
      const body = JSON.stringify({
        contents: [
          {
            parts: [{ text: query }]
          }
        ]
      });

      const headers = {
        "OE-Key": "cc4b2d3a0b5e4082b67519d9341d6299",
        "OE-Gateway-Name": "gemini",
        "OE-AI-Provider": "gemini",
        "Content-Type": "application/json"
      };

      const aiRes = await fetch(apiUrl, { method: "POST", headers, body });
      const text = await aiRes.text();
      return new Response(text, { headers: { "Content-Type": "application/json" } });
    }

    // 前端页面
    if (request.method === "GET") {
      return new Response(generateHtmlPage(), {
        headers: { "content-type": "text/html;charset=utf-8" }
      });
    }

    return new Response("Method not allowed", { status: 405 });
  }
};

function generateHtmlPage() {
  return `
  <!DOCTYPE html>
  <html lang="zh">
  <head>
    <meta charset="UTF-8">
    <title>Gemini 2.5 Chat Pro</title>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
    <style>
      .msg{animation:fadeIn .3s ease} 
      @keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
      .fadeText span{opacity:0;animation:appear .02s forwards}
      @keyframes appear{to{opacity:1}}
    </style>
  </head>
  <body class="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200 min-h-screen flex flex-col items-center">
    <div class="w-full max-w-2xl my-6 flex flex-col bg-white dark:bg-gray-800 shadow-2xl rounded-lg overflow-hidden">
      <div class="p-4 border-b dark:border-gray-700 flex justify-between items-center">
        <h1 class="font-semibold text-lg">🤖 Gemini 2.5 Chat Pro</h1>
        <div class="flex items-center gap-3 text-sm">
          <label class="flex items-center gap-1 cursor-pointer">
            <input id="contextToggle" type="checkbox" class="accent-indigo-500">
            <span>上下文记忆</span>
          </label>
          <button id="theme" title="切换主题" class="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-gray-700">🌗</button>
          <button id="clear" class="text-gray-500 hover:text-red-500">清空</button>
        </div>
      </div>
  
      <div class="px-4 py-2 border-b dark:border-gray-700 flex justify-between items-center">
        <label class="flex items-center text-sm">
          模型：
          <select id="model"
            class="ml-2 px-2 py-1 rounded bg-white dark:bg-gray-700 border dark:border-gray-600 focus:ring focus:ring-indigo-300">
          </select>
        </label>
        <div id="stats" class="text-xs text-gray-400">—</div>
      </div>
  
      <div id="chat" class="flex-1 overflow-y-auto p-4 space-y-4 h-[60vh] bg-gray-50 dark:bg-gray-900"></div>
  
      <div class="border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4">
        <form id="form" class="flex gap-2">
          <textarea id="q" class="flex-1 border dark:border-gray-600 rounded-lg p-2 text-sm min-h-[60px] max-h-[200px]
                 resize-y focus:ring focus:ring-indigo-300 bg-white dark:bg-gray-800"
            placeholder="输入问题后 Enter 发送，Shift+Enter 换行"></textarea>
          <button class="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 text-sm rounded-lg transition">发送</button>
        </form>
      </div>
    </div>
  
    <script>
    const chatBox=document.getElementById('chat');
    const input=document.getElementById('q');
    const form=document.getElementById('form');
    const clearBtn=document.getElementById('clear');
    const stats=document.getElementById('stats');
    const contextToggle=document.getElementById('contextToggle');
    const themeBtn=document.getElementById('theme');
  
    // 🌗 主题切换
    themeBtn.onclick=()=>{
      document.documentElement.classList.toggle('dark');
      localStorage.theme=document.documentElement.classList.contains('dark')?'dark':'light';
    };
    if(localStorage.theme==='dark')document.documentElement.classList.add('dark');
  
    // 🧹 清空对话
    clearBtn.onclick=()=>{ chatBox.innerHTML=''; localStorage.removeItem('chatHistory'); stats.textContent='—'; };
  
    // ↩️ 键盘发送优化
    document.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.shiftKey&&document.activeElement===input){ e.preventDefault(); form.requestSubmit(); }
    });
  
    // 💬 消息展示
    function appendMessage(role,html,model){
      const div=document.createElement('div');
      div.className=(role==='user'?'justify-end':'justify-start')+' flex gap-2 msg';
      const avatar= role==='user'
        ? '<div class="w-8 h-8 flex items-center justify-center bg-indigo-500 text-white rounded-full">👤</div>'
        : '<div class="w-8 h-8 flex items-center justify-center bg-gray-300 dark:bg-gray-700 rounded-full">🤖</div>';
      const bubble=document.createElement('div');
      bubble.className='max-w-[80%]';
      bubble.innerHTML=\`
        <div class="\${role==='user'?'bg-indigo-100 dark:bg-indigo-800':'bg-gray-200 dark:bg-gray-700'} rounded-lg px-3 py-2 text-sm">
          \${html}
        </div>
        \${model?'<div class="text-[10px] text-gray-400 mt-1">'+model+'</div>':''}
      \`;
      div.innerHTML= role==='user'?bubble.outerHTML+avatar:avatar+bubble.outerHTML;
      chatBox.appendChild(div);
      chatBox.scrollTop=chatBox.scrollHeight;
    }
  
    // ⚙️ 渐进打印
    async function typeText(container,text){
      container.innerHTML='';
      for(let i=0;i<text.length;i++){
        container.innerHTML+=text[i];
        await new Promise(r=>setTimeout(r,8));
        chatBox.scrollTop=chatBox.scrollHeight;
      }
    }
  
    // 📄 历史记忆加载
    function loadHistory(){
      const his=JSON.parse(localStorage.getItem('chatHistory')||'[]');
      his.forEach(it=>{
        appendMessage('user',marked.parse(it.q));
        appendMessage('ai',marked.parse(it.a),it.m);
      });
    }
  
    function save(q,a,m){
      const his=JSON.parse(localStorage.getItem('chatHistory')||'[]');
      his.push({q,a,m}); localStorage.setItem('chatHistory',JSON.stringify(his));
    }
  
    // 🌐 模型加载
    async function loadModels(){
      const res=await fetch('/api/models');
      const data=await res.json();
      const sel=document.getElementById('model');
      (data.models||[]).forEach(m=>{
        const opt=document.createElement('option');
        opt.textContent=m.displayName;
        opt.value=m.name;
        sel.appendChild(opt);
      });
    }
  
    // 📨 主逻辑
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const q=input.value.trim();
      if(!q)return;
      const m=document.getElementById('model').value;
      appendMessage('user',marked.parse(q));
      input.value='';
      const tmp=document.createElement('div');
      tmp.className='text-sm min-h-[1em] text-gray-500';
      tmp.innerHTML='思考中…';
      appendMessage('ai',tmp.outerHTML);
      const useCtx=contextToggle.checked;
      const context = useCtx ? JSON.parse(localStorage.getItem('chatHistory')||'[]').slice(-4) : [];
      const contextTexts=context.map(c=>({role:"user",content:c.q}));
      stats.textContent='...';
      try{
        const res= await fetch('/',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify({query:q,model:m,context:contextTexts})
        });
        const dataText=await res.text();
        const data=JSON.parse(dataText);
        const txt=data.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||'[无输出]';
        const usage=data.usageMetadata||{};
        stats.textContent=\`Token:\${usage.totalTokenCount||'?'} (\${usage.promptTokenCount||0}+ \${usage.candidatesTokenCount||0})\`;
        chatBox.lastChild.remove();
        const span=document.createElement('div');
        span.className='text-sm fadeText';
        appendMessage('ai','',m);
        const target=chatBox.lastChild.querySelector('.text-sm');
        await typeText(target,txt);
        save(q,txt,m);
      }catch(err){
        chatBox.lastChild.remove();
        appendMessage('ai','⚠️ 出错：'+err.message);
        stats.textContent='请求失败';
      }
    });
  
    window.onload=()=>{loadModels();loadHistory();}
    </script>
  </body>
  </html>`;
  }