
const DATA = {
  settings: 'data/settings.json',
  notices: 'data/notices.json',
  gallery: 'data/gallery.json',
  deities: 'data/deities.json'
};

async function readJSON(path, fallback) {
  try {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error('資料讀取失敗');
    return await response.json();
  } catch (error) {
    console.error('讀取失敗：', path, error);
    return fallback;
  }
}

function safeText(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function formatDate(date = '') {
  return date ? String(date).replaceAll('-', '.') : '';
}

function sitePath(path = '') {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path)) return path;

  const parts = location.pathname.split('/').filter(Boolean);
  const base = location.hostname.endsWith('github.io') && parts.length
    ? '/' + parts[0] + '/'
    : '/';

  return base + String(path).replace(/^\/+/, '');
}

// 產生每則公告專屬識別碼
function noticeId(item, index) {
  if (item.id !== undefined && item.id !== null && String(item.id).trim()) {
    return String(item.id);
  }

  return 'notice-' + index;
}

// 將公告內文的 Markdown 轉成 HTML
function renderMarkdown(content = '') {
  const lines = String(content).replace(/\r\n/g, '\n').split('\n');
  const output = [];
  let paragraph = [];
  let listType = '';

  function inline(text) {
    let result = safeText(text);

    result = result.replace(
      /!\[([^\]]*)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/g,
      (_, alt, url) =>
        `<img src="${safeText(sitePath(url))}" alt="${alt}" style="max-width:100%;height:auto;border-radius:10px;margin:12px 0;">`
    );

    result = result.replace(
      /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    result = result.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    result = result.replace(/\*(.*?)\*/g, '<em>$1</em>');

    return result;
  }

  function flushParagraph() {
    if (paragraph.length) {
      output.push('<p>' + paragraph.map(inline).join('<br>') + '</p>');
      paragraph = [];
    }
  }

  function closeList() {
    if (listType) {
      output.push(`</${listType}>`);
      listType = '';
    }
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);

    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      output.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }

    const unordered = trimmed.match(/^[-*]\s+(.+)$/);
    const ordered = trimmed.match(/^\d+\.\s+(.+)$/);

    if (unordered || ordered) {
      flushParagraph();

      const type = unordered ? 'ul' : 'ol';

      if (listType !== type) {
        closeList();
        output.push(`<${type}>`);
        listType = type;
      }

      output.push(`<li>${inline((unordered || ordered)[1])}</li>`);
      continue;
    }

    closeList();
    paragraph.push(trimmed);
  }

  flushParagraph();
  closeList();

  return output.join('\n');
}

function noticeMarkup(item, index) {
  const label = item.pinned
    ? '重要置頂'
    : (item.category || '最新公告');

  const id = encodeURIComponent(noticeId(item, index));

  return `
    <a class="notice-row" href="announcements.html?id=${id}">
      <span class="notice-date">${safeText(formatDate(item.date))}</span>
      <span>
        <span class="notice-title">${safeText(item.title)}</span>
        <span class="notice-meta">
          <span class="tag ${item.pinned ? 'important' : ''}">
            ${safeText(label)}
          </span>
        </span>
      </span>
      <span class="notice-arrow">↗</span>
    </a>
  `;
}

function galleryMarkup(item) {
  const image = item.image
    ? `<img src="${safeText(sitePath(item.image))}" alt="${safeText(item.title)}" loading="lazy">`
    : '<span>萬興保安宮</span>';

  return `
    <article class="gallery-card">
      <div class="gallery-image">${image}</div>
      <h3>${safeText(item.title)}</h3>
      <p>${safeText(item.date || '')}
      ${item.description ? ' ・ ' + safeText(item.description) : ''}</p>
    </article>
  `;
}

// 顯示公告詳細內容
function showNoticeDetail(notices, id) {
  const container = document.getElementById('all-notices');
  const filters = document.querySelector('.filter-row');

  if (!container) return;

  const index = notices.findIndex((item, i) =>
    noticeId(item, i) === id
  );

  if (index === -1) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>找不到這則公告</h2>
        <p>公告可能已經下架，或網址不正確。</p>
        <a href="announcements.html">返回公告列表</a>
      </div>
    `;
    if (filters) filters.style.display = 'none';
    return;
  }

  const item = notices[index];

  if (filters) filters.style.display = 'none';

  const body = item.body || item.summary || '目前尚無公告詳細內容。';

  container.innerHTML = `
    <article class="notice-detail"
      style="max-width:900px;margin:0 auto;padding:30px;background:#fff;border-radius:14px;">

      <a href="announcements.html"
        style="display:inline-block;margin-bottom:25px;color:#8b2929;text-decoration:none;">
        ← 返回公告列表
      </a>

      <div style="margin-bottom:15px;">
        <span class="tag ${item.pinned ? 'important' : ''}">
          ${safeText(item.pinned ? '重要公告' : item.category || '最新公告')}
        </span>
        <span style="color:#888;margin-left:12px;">
          ${safeText(formatDate(item.date))}
        </span>
      </div>

      <h1 style="font-size:30px;line-height:1.5;color:#542b27;margin-bottom:25px;">
        ${safeText(item.title)}
      </h1>

      <div class="notice-content"
        style="font-size:16px;line-height:2;color:#444;overflow-wrap:anywhere;">
        ${renderMarkdown(body)}
      </div>

      <div style="border-top:1px solid #eee;margin-top:35px;padding-top:20px;">
        <a href="announcements.html"
          style="color:#8b2929;text-decoration:none;">
          ← 返回所有公告
        </a>
      </div>
    </article>
  `;

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function init() {
  const [settings, notices, gallery, deities] = await Promise.all([
    readJSON(DATA.settings, {}),
    readJSON(DATA.notices, []),
    readJSON(DATA.gallery, []),
    readJSON(DATA.deities, [])
  ]);

  // 網站基本設定
  if (settings.hero_image) {
    const hero = document.querySelector('.hero');
    if (hero) {
      hero.style.backgroundImage =
        `linear-gradient(110deg,rgba(62,19,18,.94),rgba(112,35,31,.78)),url('${sitePath(settings.hero_image)}')`;
    }
  }

  document.querySelectorAll('[data-setting]').forEach(el => {
    const key = el.dataset.setting;

    if (settings[key]) {
      if (el.tagName === 'A' && key === 'phone') {
        el.href = 'tel:' + String(settings[key]).replace(/[^0-9+]/g, '');
      } else if (el.tagName === 'A' && key === 'email') {
        el.href = 'mailto:' + settings[key];
      }

      el.textContent = settings[key];
    }
  });

  // 公告資料
  const activeNotices = notices
    .filter(n => n.published !== false)
    .sort((a, b) =>
      Number(!!b.pinned) - Number(!!a.pinned) ||
      String(b.date).localeCompare(String(a.date))
    );

  // 首頁最新公告
  const homeNotice = document.getElementById('home-notices');

  if (homeNotice) {
    homeNotice.innerHTML = activeNotices.length
      ? activeNotices.slice(0, 5)
          .map(item => noticeMarkup(item, notices.indexOf(item))).join('')
      : '<div class="empty-state">目前尚無公告，最新消息將於此更新。</div>';
  }

  // 公告列表及詳細頁
  const allNotice = document.getElementById('all-notices');

  if (allNotice) {
    const params = new URLSearchParams(location.search);
    const selectedId = params.get('id');

    if (selectedId) {
      showNoticeDetail(activeNotices, selectedId);
    } else {
      allNotice.innerHTML = activeNotices.length
        ? activeNotices.map(item =>
            noticeMarkup(item, notices.indexOf(item))
          ).join('')
        : '<div class="empty-state">目前尚無公告。</div>';

      document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-filter]')
            .forEach(b => b.classList.remove('active'));

          btn.classList.add('active');

          const filter = btn.dataset.filter;

          const items = filter === 'all'
            ? activeNotices
            : activeNotices.filter(n =>
                filter === '重要公告'
                  ? n.pinned
                  : n.category === filter
              );

          allNotice.innerHTML = items.length
            ? items.map(item =>
                noticeMarkup(item, notices.indexOf(item))
              ).join('')
            : '<div class="empty-state">此分類目前尚無資料。</div>';
        });
      });
    }
  }

  // 活動相簿
  const activeGallery = gallery
    .filter(g => g.published !== false)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const homeGallery = document.getElementById('home-gallery');

  if (homeGallery) {
    homeGallery.innerHTML = activeGallery.length
      ? activeGallery.slice(0, 3).map(galleryMarkup).join('')
      : '<div class="empty-state">活動照片將於後台新增後顯示。</div>';
  }

  const allGallery = document.getElementById('all-gallery');

  if (allGallery) {
    allGallery.innerHTML = activeGallery.length
      ? activeGallery.map(galleryMarkup).join('')
      : '<div class="empty-state">目前尚無活動照片。</div>';
  }

  // 祭祀神明
  const deityList = document.getElementById('deity-list');

  if (deityList && deities.length) {
    const floors = [
      ['大殿', 'MAIN HALL', 'main-hall'],
      ['二樓', 'SECOND FLOOR', 'second-floor'],
      ['三樓', 'THIRD FLOOR', 'third-floor']
    ];

    deityList.innerHTML = floors.map(([label, en, id]) => {
      const items = deities.filter(
        d => d.floor === label && d.published !== false
      );

      return `
        <article class="floor-section" id="${id}">
          <span class="section-en">${en}</span>
          <h2>${label}</h2>
          ${items.length
            ? `<div class="deity-cards">
                ${items.map(d => `
                  <div class="deity-card">
                    ${d.image
                      ? `<img src="${safeText(sitePath(d.image))}" alt="${safeText(d.name)}" loading="lazy">`
                      : ''}
                    <h3>${safeText(d.name)}</h3>
                    <p>${safeText(d.description || '')}</p>
                  </div>
                `).join('')}
              </div>`
            : '<p>樓層奉祀資訊將由管理後台更新。</p>'
          }
        </article>
      `;
    }).join('');
  }

  // 年份
  document.getElementById('year')?.replaceChildren(
    document.createTextNode(new Date().getFullYear())
  );

  // 瀏覽次數
  try {
    const key = 'wanxing_local_visits';
    let count = Number(localStorage.getItem(key) || 0);

    if (!sessionStorage.getItem('wanxing_session_seen')) {
      count++;
      localStorage.setItem(key, String(count));
      sessionStorage.setItem('wanxing_session_seen', '1');
    }

    const counter = document.getElementById('visit-count');

    if (counter) counter.textContent = count.toLocaleString('zh-TW');
  } catch (error) {
    console.warn('瀏覽次數功能無法使用', error);
  }

  // 手機版選單
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');

  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

init();
