/* =============================================================================
 * TRỢ LÝ STUDEAL (chạy trên mọi trang)
 * - Hỏi đáp qua POST /api/chat; bot gợi ý thẻ sản phẩm và mở trang (chi tiết tin, đăng bán, đăng nhập, đơn hàng).
 * - Lịch sử: đã đăng nhập thì lưu theo tài khoản trên server, chưa đăng nhập thì lưu trên máy (localStorage).
 * - Gửi kèm ảnh bằng Ctrl+V hoặc nút đính kèm (thu nhỏ về cạnh dài 1280px trước khi gửi, ảnh không được lưu).
 * - Mỗi câu hỏi gửi kèm ngữ cảnh: trang đang mở, tin đang xem, chữ đang hiện trên màn hình.
 * ========================================================================== */
(() => {
  'use strict';

  const TOKEN_KEY = 'studeal_token';
  const GUEST_KEY = 'studeal_chat';
  const GUEST_MAX = 40;
  const IMAGE_MAX_SIDE = 1280;
  const FALLBACK_IMG = 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80';
  const SUGGESTIONS = ['Tìm giáo trình dưới 100k', 'Cách đăng bán đồ?', 'Mua hàng có an toàn không?', 'Giải thích trang này'];

  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const vnd = (value) => `${new Intl.NumberFormat('vi-VN').format(Math.round(Number(value) || 0))}đ`;
  const token = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; } };

  const chat = { messages: [], busy: false, loadedFor: null, image: '' };

  /* ---------- Lịch sử ---------- */
  const readGuest = () => {
    try { return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]') || []; } catch { return []; }
  };
  const writeGuest = () => {
    // Không lưu dữ liệu ảnh vào máy (localStorage chỉ vài MB), chỉ đánh dấu has_image.
    const slim = chat.messages.slice(-GUEST_MAX).map(({ role, content, has_image: hasImage, products }) => ({ role, content, ...(hasImage ? { has_image: true } : {}), ...(products && products.length ? { products } : {}) }));
    try { localStorage.setItem(GUEST_KEY, JSON.stringify(slim)); } catch { /* đầy bộ nhớ: bỏ qua */ }
  };

  async function request(path, { method = 'GET', body } = {}) {
    const headers = { Accept: 'application/json' };
    if (body) headers['Content-Type'] = 'application/json';
    if (token()) headers.Authorization = `Bearer ${token()}`;
    let response;
    try {
      response = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    } catch {
      throw new Error('Không kết nối được máy chủ Studeal. Bạn thử lại nhé.');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || `Yêu cầu thất bại (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function loadHistory() {
    const owner = token() || 'guest';
    if (chat.loadedFor === owner) return;
    chat.loadedFor = owner;
    if (owner === 'guest') {
      chat.messages = readGuest();
    } else {
      try {
        chat.messages = (await request('/api/chat/history')).messages || [];
      } catch {
        chat.messages = []; // token hết hạn: coi như chưa có lịch sử
      }
    }
    renderChat();
  }

  async function clearHistory() {
    if (!chat.messages.length || chat.busy) return;
    if (!window.confirm('Xóa toàn bộ lịch sử trò chuyện với trợ lý?')) return;
    if (token()) {
      try { await request('/api/chat/history', { method: 'DELETE' }); } catch (error) { window.alert(error.message); return; }
    } else {
      try { localStorage.removeItem(GUEST_KEY); } catch { /* bỏ qua */ }
    }
    chat.messages = [];
    renderChat();
  }

  /* ---------- Ngữ cảnh trang ---------- */
  const isOpen = (el) => el && !el.classList.contains('hidden');

  function visibleText() {
    const overlay = [$('#marketModal'), $('#marketCartRoot')].find(isOpen);
    const root = overlay || $('#main') || document.body;
    const parts = [];
    let length = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest('#chatWidget, script, style, noscript, svg')) return NodeFilter.FILTER_REJECT;
        return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    while (walker.nextNode() && length < 1800) {
      const rect = walker.currentNode.parentElement.getBoundingClientRect();
      if (!rect.width || rect.bottom < 0 || rect.top > window.innerHeight) continue;
      const text = walker.currentNode.nodeValue.replace(/\s+/g, ' ').trim();
      parts.push(text);
      length += text.length + 1;
    }
    return parts.join(' ').slice(0, 1800);
  }

  function pageContext() {
    const match = /^#sp-(\d+)$/.exec(window.location.hash);
    return {
      path: window.location.pathname,
      title: document.title,
      product_id: match && isOpen($('#marketModal')) ? Number(match[1]) : null,
      view: visibleText(),
    };
  }

  /* ---------- Ảnh đính kèm ---------- */
  function shrinkImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, IMAGE_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; // ảnh PNG trong suốt -> nền trắng khi đổi sang JPEG
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Không đọc được ảnh này.')); };
      img.src = url;
    });
  }

  async function attachImage(file) {
    if (!file || !/^image\//.test(file.type)) return;
    if (file.size > 15 * 1024 * 1024) { window.alert('Ảnh quá lớn (tối đa 15MB).'); return; }
    try {
      chat.image = await shrinkImage(file);
    } catch (error) {
      window.alert(error.message);
      return;
    }
    renderAttachment();
    $('#chatInput').focus();
  }

  function renderAttachment() {
    const box = $('#chatAttachment');
    box.classList.toggle('hidden', !chat.image);
    box.innerHTML = chat.image ? `
      <div class="relative inline-block">
        <img src="${chat.image}" alt="Ảnh sẽ gửi kèm" class="h-16 w-16 rounded-xl object-cover ring-1 ring-slate-200">
        <button type="button" data-chat-unattach class="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-slate-800 text-xs text-white" aria-label="Bỏ ảnh"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      </div>` : '';
  }

  /* ---------- Hiển thị ---------- */
  // Markdown tối giản cho câu trả lời: **đậm**, dòng gạch đầu dòng, xuống dòng.
  const markup = (text) => esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .split('\n')
    .map((line) => (/^\s*[-•]\s+/.test(line) ? `<span class="block pl-3 -indent-3">• ${line.replace(/^\s*[-•]\s+/, '')}</span>` : line))
    .join('<br>')
    .replace(/<\/span><br>/g, '</span>');

  function bubble(message) {
    const mine = message.role === 'user';
    const image = mine && message.image_preview
      ? `<img src="${message.image_preview}" alt="Ảnh đã gửi" class="ml-auto max-h-40 rounded-2xl object-cover">`
      : (mine && message.has_image ? '<span class="block text-right text-xs text-slate-500"><i class="fa-solid fa-image" aria-hidden="true"></i> Có ảnh đính kèm</span>' : '');
    const cards = (message.products || []).map((product) => `
      <button type="button" data-chat-product="${Number(product.id)}" class="flex w-full items-center gap-3 rounded-2xl bg-white p-2 text-left ring-1 ring-slate-200 transition hover:ring-sky-300">
        <img src="${esc(product.image_url || FALLBACK_IMG)}" alt="" class="h-12 w-12 shrink-0 rounded-xl object-cover" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'">
        <span class="min-w-0"><span class="block truncate text-sm font-semibold text-slate-800">${esc(product.title)}</span><span class="text-sm font-bold text-sky-600">${vnd(product.price)}</span></span>
      </button>`).join('');
    return `
      <div class="flex ${mine ? 'justify-end' : 'justify-start'}">
        <div class="max-w-[85%] space-y-2">
          ${image}
          <div class="rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${mine ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-800'}">${mine ? esc(message.content) : markup(message.content)}</div>
          ${cards}
        </div>
      </div>`;
  }

  function renderChat() {
    const log = $('#chatLog');
    if (!log) return;
    const intro = bubble({ role: 'assistant', content: 'Chào bạn! Mình là trợ lý Studeal. Mình tìm đồ đang bán, chỉ cách mua và đăng bán, giải thích trang bạn đang xem, và xem được ảnh bạn dán vào (Ctrl+V).' });
    const chips = chat.messages.length ? '' : `<div class="flex flex-wrap gap-2">${SUGGESTIONS.map((text) => `<button type="button" data-chat-suggest="${esc(text)}" class="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50">${esc(text)}</button>`).join('')}</div>`;
    const typing = chat.busy ? '<div class="flex"><div class="rounded-2xl bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"><i class="fa-solid fa-ellipsis fa-beat-fade" aria-hidden="true"></i> Đang tìm câu trả lời…</div></div>' : '';
    log.innerHTML = intro + chips + chat.messages.map(bubble).join('') + typing;
    log.scrollTop = log.scrollHeight;
    $('#chatSaveNote').textContent = token() ? 'Lịch sử lưu theo tài khoản của bạn' : 'Lịch sử lưu trên máy này · đăng nhập để lưu theo tài khoản';
  }

  const isPhone = () => window.matchMedia('(max-width: 639px)').matches;

  // Điện thoại: khung chat phủ đúng phần màn hình còn nhìn thấy (visualViewport co lại khi bàn phím iOS bật),
  // để tiêu đề và tin nhắn không bị đẩy ra ngoài; ẩn nút nổi cho khỏi đè lên khung.
  function fitChat() {
    const widget = $('#chatWidget');
    const panel = $('#chatPanel');
    const toggle = $('#chatToggle');
    const full = !panel.classList.contains('hidden') && isPhone();
    const vv = window.visualViewport;
    Object.assign(widget.style, full
      ? { top: `${vv ? vv.offsetTop : 0}px`, left: '0', right: '0', bottom: 'auto', height: `${vv ? vv.height : window.innerHeight}px` }
      : { top: '', left: '', right: '', bottom: '', height: '' });
    Object.assign(panel.style, full ? { width: '100%', height: '100%', borderRadius: '0', border: '0' } : { width: '', height: '', borderRadius: '', border: '' });
    toggle.style.display = full ? 'none' : '';
    document.documentElement.style.overflow = full ? 'hidden' : '';
  }

  function toggleChat(open) {
    const panel = $('#chatPanel');
    const show = open == null ? panel.classList.contains('hidden') : open;
    panel.classList.toggle('hidden', !show);
    $('#chatToggle').setAttribute('aria-expanded', String(show));
    fitChat();
    if (show) {
      renderChat();
      loadHistory();
      if (!isPhone()) $('#chatInput').focus(); // điện thoại: không tự bật bàn phím che khung chat
    }
  }

  /* ---------- Hành động mở trang ---------- */
  function runAction(action, product) {
    if (!action) return;
    const market = window.StudealMarket;
    if (isPhone()) toggleChat(false); // màn hẹp: nhường chỗ cho trang vừa mở
    if (action.type === 'open_product') {
      if (market) market.openProduct(product || { id: action.product_id });
      else window.location.href = `/cho/#sp-${Number(action.product_id)}`;
    } else if (action.type === 'open_sell') {
      if (market) market.openSell(); else window.location.href = '/cho/#dang-ban';
    } else if (action.type === 'open_login') {
      if (market) market.openLogin(); else window.location.href = '/cho/#dang-nhap';
    } else if (action.type === 'open_orders') {
      if (market) market.openOrders(); else window.location.href = '/cho/#tai-khoan';
    }
  }

  const findProduct = (id) => {
    for (const message of chat.messages) {
      const found = (message.products || []).find((p) => Number(p.id) === Number(id));
      if (found) return found;
    }
    return null;
  };

  /* ---------- Gửi câu hỏi ---------- */
  async function send(text) {
    const image = chat.image;
    const content = String(text || '').trim().slice(0, 1000) || (image ? 'Bạn xem giúp mình ảnh này.' : '');
    if (!content || chat.busy) return;
    await loadHistory();
    const question = { role: 'user', content, ...(image ? { has_image: true, image_preview: image } : {}) };
    chat.messages.push(question);
    chat.image = '';
    renderAttachment();
    chat.busy = true;
    renderChat();
    try {
      const data = await request('/api/chat', {
        method: 'POST',
        body: {
          messages: chat.messages.slice(-12).map(({ role, content: body, has_image: hasImage }) => ({ role, content: body, ...(hasImage ? { has_image: true } : {}) })),
          image: image || undefined,
          context: pageContext(),
        },
      });
      chat.messages.push({ role: 'assistant', content: data.reply || '', products: data.products || [] });
      chat.busy = false;
      if (!data.saved) writeGuest();
      renderChat();
      const opened = data.action && data.action.type === 'open_product' ? (data.products || []).find((p) => p.id === data.action.product_id) : null;
      runAction(data.action, opened);
    } catch (error) {
      chat.messages.pop(); // câu hỏi lỗi không vào lịch sử
      chat.busy = false;
      renderChat();
      $('#chatLog').insertAdjacentHTML('beforeend', `<p class="text-center text-xs text-rose-600">${esc(error.message || 'Trợ lý đang bận, bạn thử lại sau nhé.')}</p>`);
      $('#chatInput').value = content;
      if (image) { chat.image = image; renderAttachment(); }
    }
  }

  /* ---------- Khởi tạo ---------- */
  function init() {
    if ($('#chatWidget')) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div id="chatWidget" class="fixed bottom-4 right-4 z-[120] flex flex-col items-end gap-3">
        <section id="chatPanel" class="hidden flex h-[min(600px,calc(100svh-6rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl" role="dialog" aria-label="Trợ lý Studeal">
          <header class="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky-600 text-white"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i></span>
            <div class="min-w-0 flex-1"><p class="text-sm font-bold text-slate-900">Trợ lý Studeal</p><p id="chatSaveNote" class="truncate text-xs text-slate-500"></p></div>
            <button type="button" data-chat-clear class="grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="Xóa lịch sử trò chuyện" title="Xóa lịch sử"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button>
            <button type="button" data-chat-close class="grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="Đóng trợ lý"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
          </header>
          <div id="chatLog" class="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite"></div>
          <div id="chatAttachment" class="hidden border-t border-slate-200 px-4 pt-3"></div>
          <form id="chatForm" class="flex items-center gap-2 border-t border-slate-200 p-3">
            <input id="chatFile" type="file" accept="image/*" class="hidden">
            <button type="button" data-chat-attach class="grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="Đính kèm ảnh" title="Đính kèm ảnh (hoặc Ctrl+V)"><i class="fa-solid fa-image" aria-hidden="true"></i></button>
            <label for="chatInput" class="sr-only">Câu hỏi cho trợ lý</label>
            <input id="chatInput" type="text" maxlength="1000" autocomplete="off" placeholder="Hỏi hoặc dán ảnh (Ctrl+V)…" class="h-11 min-w-0 flex-1 rounded-full border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 focus:border-sky-400 focus:ring-sky-400">
            <button type="submit" class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sky-600 text-white hover:bg-sky-700" aria-label="Gửi"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i></button>
          </form>
        </section>
        <button id="chatToggle" type="button" class="flex h-14 items-center gap-2 rounded-full bg-sky-600 px-5 text-sm font-bold text-white shadow-lg transition hover:bg-sky-700" aria-expanded="false" aria-controls="chatPanel">
          <i class="fa-solid fa-comments text-lg" aria-hidden="true"></i><span class="hidden sm:inline">Hỏi trợ lý</span><span class="sr-only sm:hidden">Mở trợ lý Studeal</span>
        </button>
      </div>`);

    const widget = $('#chatWidget');
    widget.addEventListener('click', (event) => {
      const target = event.target.closest('button');
      if (!target) return;
      if (target.id === 'chatToggle') toggleChat();
      else if (target.hasAttribute('data-chat-close')) toggleChat(false);
      else if (target.hasAttribute('data-chat-clear')) clearHistory();
      else if (target.hasAttribute('data-chat-attach')) $('#chatFile').click();
      else if (target.hasAttribute('data-chat-unattach')) { chat.image = ''; renderAttachment(); }
      else if (target.dataset.chatSuggest) send(target.dataset.chatSuggest);
      else if (target.dataset.chatProduct) {
        const id = Number(target.dataset.chatProduct);
        runAction({ type: 'open_product', product_id: id }, findProduct(id));
      }
    });
    $('#chatFile').addEventListener('change', (event) => {
      attachImage(event.target.files && event.target.files[0]);
      event.target.value = '';
    });
    $('#chatPanel').addEventListener('paste', (event) => {
      const item = [...((event.clipboardData && event.clipboardData.items) || [])].find((i) => i.kind === 'file' && /^image\//.test(i.type));
      if (!item) return;
      event.preventDefault();
      attachImage(item.getAsFile());
    });
    $('#chatForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const input = $('#chatInput');
      send(input.value);
      input.value = '';
    });
    widget.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') toggleChat(false);
    });
    // iOS báo đổi kích thước khi bàn phím còn đang đóng/mở dở: đo lại thêm sau khi hoạt ảnh xong.
    let refitTimer = 0;
    const refit = () => {
      fitChat();
      window.clearTimeout(refitTimer);
      refitTimer = window.setTimeout(fitChat, 400);
    };
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', refit);
      window.visualViewport.addEventListener('scroll', refit);
    }
    window.addEventListener('resize', refit);
    $('#chatInput').addEventListener('focus', refit);
    $('#chatInput').addEventListener('blur', refit);
    // Đăng nhập / đăng xuất (trang này hoặc tab khác): nạp lại lịch sử đúng chủ.
    const reload = () => {
      if (chat.busy || chat.loadedFor === null || chat.loadedFor === (token() || 'guest')) return; // sự kiện auth bắn cả khi làm mới phiên
      chat.loadedFor = null;
      if (!$('#chatPanel').classList.contains('hidden')) loadHistory();
    };
    document.addEventListener('studeal:auth', reload);
    window.addEventListener('storage', (event) => { if (event.key === TOKEN_KEY) reload(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
