const apiKey = '8ddfe7b9a34441de9bcf8dbedc6a1f5c';
const newsSection = document.getElementById('news-section');
const searchField = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const placeholder = document.getElementById('placeholder');

let currentCategory = 'general';
let allArticles = [];
let autoRefreshInterval;

// ===================== FETCH BERITA =====================
async function fetchNews(query = '', category = 'general') {
  try {
    placeholder.style.display = 'block';
    newsSection.innerHTML = '';

    let url = '';

    if (query) {
      // Pencarian khusus
      const fixedQuery = query.replace(/\s+/g, '+');
  url = `https://newsapi.org/v2/everything?q=${fixedQuery}&sortBy=publishedAt&pageSize=100&language=en&apiKey=${apiKey}`;
    } else if (category === 'home' || category === 'general') {
      // Beranda (semua berita)
      url = `https://newsapi.org/v2/top-headlines?country=us&pageSize=100&apiKey=${apiKey}`;
    } else {
      // Kategori khusus
      url = `https://newsapi.org/v2/top-headlines?country=us&category=${category}&pageSize=100&apiKey=${apiKey}`;
    }



    // ✅ Tambah proxy supaya lolos CORS
    const proxy = "https://api.allorigins.win/raw?url=";
    const response = await fetch(proxy + encodeURIComponent(url));
    
    const data = await response.json();
    placeholder.style.display = 'none';

    if (data.articles && data.articles.length > 0) {
      allArticles = data.articles;
      displayNews(allArticles);
    } else {
      showPlaceholder('Tidak ada berita ditemukan');
    }
  } catch (error) {
    console.error('Error fetching news:', error);
    showPlaceholder('Gagal memuat berita. Coba lagi nanti.');
  }
}

// ===================== TAMPILKAN BERITA =====================
function displayNews(articles) {
  newsSection.innerHTML = '';
  articles.forEach(article => {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-4';

    const card = document.createElement('div');
    card.className = 'card h-100 shadow-sm border-0';

    const img = document.createElement('img');
    img.src = article.urlToImage || 'https://placehold.co/600x400?text=No+Image';
    img.className = 'card-img-top';
    img.alt = article.title || 'Gambar berita';

    const cardBody = document.createElement('div');
    cardBody.className = 'card-body d-flex flex-column';

    const title = document.createElement('h5');
    title.className = 'card-title';
    title.textContent = article.title || 'Judul tidak tersedia';

    const date = document.createElement('small');
    date.className = 'text-muted d-block mb-2';
    date.textContent = new Date(article.publishedAt).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    const desc = document.createElement('p');
    desc.className = 'card-text flex-grow-1';
    desc.textContent =
      article.description?.slice(0, 100) + '...' ||
      'Deskripsi tidak tersedia.';

    const btn = document.createElement('a');
    btn.className = 'btn btn-outline-primary mt-auto';
    btn.href = article.url;
    btn.target = '_blank';
    btn.textContent = 'Read More';

    cardBody.appendChild(title);
    cardBody.appendChild(date);
    cardBody.appendChild(desc);
    cardBody.appendChild(btn);

    card.appendChild(img);
    card.appendChild(cardBody);
    col.appendChild(card);
    newsSection.appendChild(col);
  });
}

// ===================== PLACEHOLDER =====================
function showPlaceholder(message) {
  placeholder.style.display = 'block';
  placeholder.innerHTML = `<p class="text-muted text-center">${message}</p>`;
}

// ===================== AUTO REFRESH (10 MENIT) =====================
function startAutoRefresh() {
  if (autoRefreshInterval) clearInterval(autoRefreshInterval);
  autoRefreshInterval = setInterval(() => {
    fetchNews('', currentCategory); 
  }, 600000); // 600000 ms = 10 menit
}

// ===================== EVENT PENCARIAN =====================
searchButton.addEventListener('click', () => {
  const query = searchField.value.trim();
  if (query) {
    currentCategory = 'search';
    fetchNews(query);
  } else {
    fetchNews('', currentCategory);
  }
});

searchField.addEventListener('keyup', e => {
  if (e.key === 'Enter') {
    const query = searchField.value.trim();
    if (query) {
      currentCategory = 'search';
      fetchNews(query);
    } else {
      fetchNews('', currentCategory);
    }
  }
});

// ===================== KATEGORI NAVBAR =====================
$(document).ready(function () {
  $('.category').click(function (e) {
    e.preventDefault();
    const category = $(this).data('category') || 'general';
    currentCategory = category;

    $('.category').removeClass('active');
    $(this).addClass('active');

    fetchNews('', category);
  });
});

// ===================== LOAD AWAL =====================
window.addEventListener('DOMContentLoaded', () => {
  fetchNews('', 'general');
  startAutoRefresh();
});
