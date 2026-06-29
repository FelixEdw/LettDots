'use client';

import React, { useState, useEffect } from 'react';
import styles from './page.module.css';

interface User {
  id: number;
  email: string;
  fullName: string;
}

interface Article {
  id: number;
  user_id: number;
  title: string;
  content: string;
  created_at: string;
  author_name: string;
  author_domicile: string;
  likes_count: number;
  comments_count: number;
  is_liked: number; 
}

interface Comment {
  id: number;
  content: string;
  created_at: string;
  user_id: number;
  commenter_name: string;
  commenter_domicile: string;
}

interface PopularArticle {
  id: number;
  title: string;
  author_name: string;
  likes_count: number;
  created_at: string;
}

interface PopularAuthor {
  id: number;
  full_name: string;
  domicile: string;
  total_articles: number;
  total_likes: number;
}

const BACKEND_URL = 'http://localhost:5000/api';

export default function Home() {
  
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  
  
  const [logEmail, setLogEmail] = useState('');
  const [logPassword, setLogPassword] = useState('');
  
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regBirthPlace, setRegBirthPlace] = useState('');
  const [regBirthDate, setRegBirthDate] = useState('');
  const [regDomicile, setRegDomicile] = useState('');

  
  const [regPasswordError, setRegPasswordError] = useState('');
  const [logPasswordError, setLogPasswordError] = useState('');

  
  const [articles, setArticles] = useState<Article[]>([]);
  const [popularArticles, setPopularArticles] = useState<PopularArticle[]>([]);
  const [popularAuthors, setPopularAuthors] = useState<PopularAuthor[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<(Article & { comments?: Comment[] }) | null>(null);
  const [writeMode, setWriteMode] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [commentText, setCommentText] = useState('');
  const [domicileQuery, setDomicileQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [errorAlert, setErrorAlert] = useState<string | null>(null);
  const [successAlert, setSuccessAlert] = useState<string | null>(null);

  
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    checkBackend(savedToken);
  }, []);

  
  const checkBackend = async (activeToken?: string | null) => {
    const currentToken = activeToken !== undefined ? activeToken : token;
    try {
      const response = await fetch(`${BACKEND_URL}/health`);
      if (response.ok) {
        setBackendStatus('online');
        fetchArticles(currentToken);
        fetchPopularStats();
      } else {
        setBackendStatus('offline');
      }
    } catch (err) {
      setBackendStatus('offline');
    }
  };

  
  useEffect(() => {
    const interval = setInterval(() => checkBackend(token), 10000);
    return () => clearInterval(interval);
  }, [token]);

  
  const fetchArticles = async (activeToken?: string | null) => {
    const currentToken = activeToken !== undefined ? activeToken : token;
    try {
      const headers: HeadersInit = {};
      if (currentToken) {
        headers['Authorization'] = `Bearer ${currentToken}`;
      }

      const res = await fetch(`${BACKEND_URL}/articles`, { headers });
      if (res.ok) {
        const data = await res.json();
        setArticles(data);
      }
    } catch (err) {
      console.error('Failed to fetch articles:', err);
    }
  };

  
  const fetchPopularStats = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/articles/popular`);
      if (res.ok) {
        const data = await res.json();
        setPopularArticles(data.popularArticles || []);
        setPopularAuthors(data.popularAuthors || []);
      }
    } catch (err) {
      console.error('Failed to fetch popular stats:', err);
    }
  };

  
  const validatePasswordStrength = (pwd: string, isRegister: boolean) => {
    if (!pwd) {
      if (isRegister) setRegPasswordError('');
      else setLogPasswordError('');
      return;
    }
    
    if (pwd.length < 8) {
      const msg = 'Password minimal harus 8 karakter.';
      if (isRegister) setRegPasswordError(msg);
      else setLogPasswordError(msg);
      return;
    }

    const hasLetters = /[a-zA-Z]/.test(pwd);
    const hasNumbers = /[0-9]/.test(pwd);
    if (!hasLetters || !hasNumbers) {
      const msg = 'Password harus kombinasi huruf dan angka.';
      if (isRegister) setRegPasswordError(msg);
      else setLogPasswordError(msg);
    } else {
      if (isRegister) setRegPasswordError('');
      else setLogPasswordError('');
    }
  };

  
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorAlert(null);
    setSuccessAlert(null);

    
    const hasLetters = /[a-zA-Z]/.test(regPassword);
    const hasNumbers = /[0-9]/.test(regPassword);
    if (regPassword.length < 8 || !hasLetters || !hasNumbers) {
      setErrorAlert('Password tidak memenuhi syarat (minimal 8 karakter kombinasi huruf & angka).');
      return;
    }

    try {
      const res = await fetch(`${BACKEND_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regEmail,
          password: regPassword,
          fullName: regFullName,
          birthPlace: regBirthPlace,
          birthDate: regBirthDate,
          domicile: regDomicile
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorAlert(data.error || 'Gagal mendaftar.');
        return;
      }

      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setSuccessAlert('Pendaftaran berhasil! Selamat datang.');

      
      setRegEmail('');
      setRegPassword('');
      setRegFullName('');
      setRegBirthPlace('');
      setRegBirthDate('');
      setRegDomicile('');

      
      fetchArticles(data.token);
      fetchPopularStats();
    } catch (err) {
      setErrorAlert('Koneksi ke server gagal.');
    }
  };

  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorAlert(null);
    setSuccessAlert(null);

    try {
      const res = await fetch(`${BACKEND_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: logEmail, password: logPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorAlert(data.error || 'Login gagal.');
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setSuccessAlert('Berhasil masuk!');

      setLogEmail('');
      setLogPassword('');

      
      fetchArticles(data.token);
      fetchPopularStats();
    } catch (err) {
      setErrorAlert('Koneksi ke server gagal.');
    }
  };

  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setSuccessAlert('Anda telah keluar.');
    setWriteMode(false);
    setSelectedArticle(null);

    
    fetchArticles(null);
  };

  
  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorAlert(null);
    setSuccessAlert(null);

    if (!newTitle.trim() || !newContent.trim()) {
      setErrorAlert('Judul dan konten tidak boleh kosong.');
      return;
    }

    try {
      const res = await fetch(`${BACKEND_URL}/articles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: newTitle, content: newContent })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorAlert(data.error || 'Gagal membuat artikel.');
        return;
      }

      setSuccessAlert('Artikel berhasil dipublikasikan!');
      setNewTitle('');
      setNewContent('');
      setWriteMode(false);

      
      fetchArticles(token);
      fetchPopularStats();
    } catch (err) {
      setErrorAlert('Koneksi ke server gagal.');
    }
  };

  const handleSearchByDomicile = async (e: React.FormEvent) => {
  e.preventDefault();
  setErrorAlert(null);

  const query = domicileQuery.trim();
  if (!query) {
    handleClearSearch();
    return;
  }

  try {
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
      `${BACKEND_URL}/articles/search?domicile=${encodeURIComponent(query)}`,
      { headers }
    );
    const data = await res.json();

    if (!res.ok) {
      setErrorAlert(data.error || 'Gagal mencari artikel.');
      return;
    }

    setArticles(data);
    setIsSearching(true);
  } catch (err) {
    setErrorAlert('Koneksi ke server gagal.');
  }
};

const handleClearSearch = () => {
  setDomicileQuery('');
  setIsSearching(false);
  fetchArticles(token);
};
  
  const handleLike = async (articleId: number, e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (!token) {
      setErrorAlert('Silakan login terlebih dahulu untuk menyukai artikel.');
      return;
    }

    
    const updatedArticles = articles.map(art => {
      if (art.id === articleId) {
        const liked = art.is_liked === 1;
        return {
          ...art,
          is_liked: liked ? 0 : 1,
          likes_count: liked ? art.likes_count - 1 : art.likes_count + 1
        };
      }
      return art;
    });
    setArticles(updatedArticles);

    
    if (selectedArticle && selectedArticle.id === articleId) {
      const liked = selectedArticle.is_liked === 1;
      setSelectedArticle({
        ...selectedArticle,
        is_liked: liked ? 0 : 1,
        likes_count: liked ? selectedArticle.likes_count - 1 : selectedArticle.likes_count + 1
      });
    }

    try {
      const res = await fetch(`${BACKEND_URL}/articles/${articleId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        
        fetchArticles(token);
      } else {
        
        fetchPopularStats();
      }
    } catch (err) {
      fetchArticles(token); 
    }
  };

  
  const handleDeleteArticle = async (articleId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!token) return;

    if (!confirm('Apakah Anda yakin ingin menghapus artikel ini?')) return;

    try {
      const res = await fetch(`${BACKEND_URL}/articles/${articleId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorAlert(data.error || 'Gagal menghapus artikel.');
        return;
      }

      setSuccessAlert('Artikel berhasil dihapus.');
      if (selectedArticle?.id === articleId) {
        setSelectedArticle(null);
      }
      
      
      fetchArticles(token);
      fetchPopularStats();
    } catch (err) {
      setErrorAlert('Koneksi ke server gagal.');
    }
  };

  
  const handleOpenDetail = async (article: Article) => {
    setErrorAlert(null);
    setSelectedArticle(article);

    try {
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`${BACKEND_URL}/articles/${article.id}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setSelectedArticle(data); 
      }
    } catch (err) {
      console.error('Failed to load article comments:', err);
    }
  };

  
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorAlert('Silakan login terlebih dahulu untuk berkomentar.');
      return;
    }
    if (!commentText.trim() || !selectedArticle) return;

    try {
      const res = await fetch(`${BACKEND_URL}/articles/${selectedArticle.id}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: commentText })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorAlert(data.error || 'Gagal mengirim komentar.');
        return;
      }

      setCommentText('');

      
      const detailRes = await fetch(`${BACKEND_URL}/articles/${selectedArticle.id}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      if (detailRes.ok) {
        const updatedDetail = await detailRes.json();
        setSelectedArticle(updatedDetail);

        
        setArticles(prev => prev.map(art => {
          if (art.id === selectedArticle.id) {
            return { ...art, comments_count: updatedDetail.comments_count };
          }
          return art;
        }));
      }
    } catch (err) {
      setErrorAlert('Koneksi ke server gagal.');
    }
  };

  
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  };

  
  const formatBirthDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className={styles.container}>
      {}
      <header className={styles.header}>
        <div className={styles.logo} onClick={() => { setWriteMode(false); setSelectedArticle(null); }}>
          LetterDots <span className={styles.logoDot} />
        </div>
        <div className={styles.statusIndicator}>
          Backend API:
          <span
            className={`${styles.statusDot} ${
              backendStatus === 'online' ? styles.statusOnline : styles.statusOffline
            }`}
          />
          <span style={{ textTransform: 'capitalize' }}>{backendStatus}</span>
        </div>
      </header>

      {/* Alert Banners */}
      {errorAlert && (
        <div className={styles.errorBanner}>
          {errorAlert}
          <button style={{ background: 'none', border: 'none', color: 'inherit', float: 'right', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setErrorAlert(null)}>×</button>
        </div>
      )}
      {successAlert && (
        <div className={styles.successBanner}>
          {successAlert}
          <button style={{ background: 'none', border: 'none', color: 'inherit', float: 'right', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setSuccessAlert(null)}>×</button>
        </div>
      )}

      {/* Main Grid */}
      <main className={styles.mainGrid}>
        
        {/* Left Sidebar: Popularity board */}
        <aside className={styles.leftSidebar}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>
              <span>Artikel Terpopuler</span>
            </div>
            <div className={styles.popularityBoard}>
              {popularArticles.length === 0 ? (
                <div className={styles.emptyState}>Belum ada artikel.</div>
              ) : (
                popularArticles.map((art, idx) => (
                  <div key={art.id} className={styles.popularItem}>
                    <div className={styles.popularRank}>#{idx + 1}</div>
                    <div className={styles.popularMain}>
                      <div className={styles.popularName} title={art.title}>{art.title}</div>
                      <div className={styles.popularSubtitle}>Oleh {art.author_name}</div>
                    </div>
                    <div className={styles.popularStat}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ color: 'var(--accent)' }}>
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      {art.likes_count}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className={styles.card} style={{ marginTop: '1.5rem' }}>
            <div className={styles.cardTitle}>
              <span>Penulis Terpopuler</span>
            </div>
            <div className={styles.popularityBoard}>
              {popularAuthors.length === 0 ? (
                <div className={styles.emptyState}>Belum ada penulis.</div>
              ) : (
                popularAuthors.map((auth, idx) => (
                  <div key={auth.id} className={styles.popularItem}>
                    <div className={styles.popularRank}>#{idx + 1}</div>
                    <div className={styles.popularMain}>
                      <div className={styles.popularName}>{auth.full_name}</div>
                      <div className={styles.popularSubtitle}>Domisili: {auth.domicile}</div>
                    </div>
                    <div className={styles.popularStat} style={{ color: 'var(--secondary)' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                      </svg>
                      {auth.total_likes}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {}
        <section className={styles.feedSection}>
          
          {}
          {token && !writeMode && (
            <div className={styles.createTriggerCard} onClick={() => setWriteMode(true)}>
              <span className={styles.createTriggerText}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Tulis artikel baru Anda disini...
              </span>
              <button className={styles.button} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                Buat Postingan
              </button>
            </div>
          )}

          {}
          {token && writeMode && (
            <div className={styles.card}>
              <div className={styles.cardTitle}>
                <span>Buat Artikel Baru</span>
                <button className={`${styles.button} ${styles.buttonSecondary}`} style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem' }} onClick={() => setWriteMode(false)}>
                  Batal
                </button>
              </div>
              <form onSubmit={handleCreateArticle} className={styles.writeArticleContainer}>
                <div className={styles.formGroup}>
                  <label>Judul Artikel</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Masukkan judul artikel..."
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Isi Artikel</label>
                  <textarea
                    required
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Tulis artikel menarik Anda di sini..."
                    className={styles.textarea}
                  />
                </div>
                <button type="submit" className={styles.button}>
                  Publish Artikel
                </button>
              </form>
            </div>
          )}

          <div className={styles.card} style={{ marginBottom: '1rem' }}>
            <form onSubmit={handleSearchByDomicile} style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                value={domicileQuery}
                onChange={(e) => setDomicileQuery(e.target.value)}
                placeholder="Cari artikel berdasarkan domisili penulis (contoh: Bandung)..."
                className={styles.input}
                style={{ flex: 1 }}
              />
              <button type="submit" className={styles.button}>
                Cari
              </button>
              {isSearching && (
                <button
                  type="button"
                  className={`${styles.button} ${styles.buttonSecondary}`}
                  onClick={handleClearSearch}
                >
                  Reset
                </button>
              )}
            </form>
          </div>

          {}
          {backendStatus === 'offline' ? (
            <div className={styles.card} style={{ alignItems: 'center', textAlign: 'center', padding: '3rem' }}>
              <h3 style={{ fontSize: '1.25rem', marginTop: '1rem' }}>Backend offline</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                Silakan nyalakan server backend Anda di port 5000 (`cd backend && npm run dev`) untuk memuat dan mengisi artikel.
              </p>
            </div>
          ) : articles.length === 0 ? (
            <div className={styles.card} style={{ alignItems: 'center', textAlign: 'center', padding: '3rem' }}>
              <h3 style={{ fontSize: '1.25rem', marginTop: '1rem' }}>
                {isSearching ? 'Tidak ada artikel ditemukan' : 'Belum ada artikel'}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                {isSearching
                  ? `Tidak ada penulis dengan domisili "${domicileQuery}".`
                  : 'Jadilah orang pertama yang menulis artikel dengan mendaftar dan mempublikasikannya!'}
              </p>
            </div>
          ) : (
            articles.map((art) => (
              <article key={art.id} className={styles.articleCard} onClick={() => handleOpenDetail(art)} style={{ cursor: 'pointer' }}>
                <div className={styles.articleHeader}>
                  <div className={styles.authorMeta}>
                    <span className={styles.authorName}>{art.author_name}</span>
                    <span className={styles.authorDetails}>Domisili: {art.author_domicile}</span>
                  </div>
                  <span className={styles.articleDate}>{formatDate(art.created_at)}</span>
                </div>
                
                <h2 className={styles.articleTitle}>{art.title}</h2>
                <p className={`${styles.articleContent} ${styles.articleContentCollapsed}`}>
                  {art.content}
                </p>
                <button className={styles.readMoreBtn}>
                  Selengkapnya &amp; Komentar
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>

                <div className={styles.articleFooter}>
                  <div className={styles.articleActions}>
                    <button
                      className={`${styles.actionBtn} ${art.is_liked === 1 ? styles.likeBtnActive : ''}`}
                      onClick={(e) => handleLike(art.id, e)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill={art.is_liked === 1 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      {art.likes_count} Likes
                    </button>
                    <button className={styles.actionBtn}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                      {art.comments_count} Komentar
                    </button>
                  </div>
                  {user && user.id === art.user_id && (
                    <button
                      className={styles.deleteBtn}
                      onClick={(e) => handleDeleteArticle(art.id, e)}
                      title="Hapus Artikel"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </section>

        {/* Right Sidebar: Auth & Profile */}
        <aside className={styles.rightSidebar}>
          {!token ? (
            <div className={styles.card}>
              <div className={styles.authTabs}>
                <button
                  className={`${styles.authTabBtn} ${authTab === 'login' ? styles.authTabBtnActive : ''}`}
                  onClick={() => setAuthTab('login')}
                >
                  Masuk
                </button>
                <button
                  className={`${styles.authTabBtn} ${authTab === 'register' ? styles.authTabBtnActive : ''}`}
                  onClick={() => setAuthTab('register')}
                >
                  Daftar
                </button>
              </div>

              {authTab === 'login' ? (
                
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className={styles.formGroup}>
                    <label>Email</label>
                    <input
                      type="email"
                      required
                      value={logEmail}
                      onChange={(e) => setLogEmail(e.target.value)}
                      placeholder="contoh@domain.com"
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Password</label>
                    <input
                      type="password"
                      required
                      value={logPassword}
                      onChange={(e) => {
                        setLogPassword(e.target.value);
                        validatePasswordStrength(e.target.value, false);
                      }}
                      placeholder="Password minimal 8 kombinasi..."
                      className={styles.input}
                    />
                    {logPasswordError && (
                      <span className={`${styles.validationFeedback} ${styles.validationError}`}>
                        {logPasswordError}
                      </span>
                    )}
                  </div>
                  <button type="submit" className={styles.button} disabled={!!logPasswordError || !logPassword}>
                    Login
                  </button>
                </form>
              ) : (
                
                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className={styles.formGroup}>
                    <label>Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="Nama Lengkap Anda"
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Email</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="nama@domain.com"
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Password</label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        validatePasswordStrength(e.target.value, true);
                      }}
                      placeholder="Min 8 karakter (huruf + angka)"
                      className={styles.input}
                    />
                    {regPasswordError ? (
                      <span className={`${styles.validationFeedback} ${styles.validationError}`}>
                        {regPasswordError}
                      </span>
                    ) : regPassword ? (
                      <span className={`${styles.validationFeedback} ${styles.validationSuccess}`}>
                        Password memenuhi kriteria kombinasi.
                      </span>
                    ) : null}
                  </div>
                  <div className={styles.formGroup}>
                    <label>Tempat Lahir</label>
                    <input
                      type="text"
                      required
                      value={regBirthPlace}
                      onChange={(e) => setRegBirthPlace(e.target.value)}
                      placeholder="Kota Kelahiran"
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Tanggal Lahir</label>
                    <input
                      type="date"
                      required
                      value={regBirthDate}
                      onChange={(e) => setRegBirthDate(e.target.value)}
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Domisili Sekarang</label>
                    <input
                      type="text"
                      required
                      value={regDomicile}
                      onChange={(e) => setRegDomicile(e.target.value)}
                      placeholder="Kota Tempat Tinggal Saat Ini"
                      className={styles.input}
                    />
                  </div>
                  <button
                    type="submit"
                    className={styles.button}
                    disabled={
                      !!regPasswordError ||
                      !regPassword ||
                      !regEmail ||
                      !regFullName ||
                      !regBirthPlace ||
                      !regBirthDate ||
                      !regDomicile
                    }
                  >
                    Daftar Sekarang
                  </button>
                </form>
              )}
            </div>
          ) : (
            
            <div className={styles.card}>
              <div className={styles.profileCard}>
                <div className={styles.profileHeader}>
                  <div className={styles.avatar}>
                    {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h3 className={styles.profileName}>{user?.fullName}</h3>
                    <span className={styles.profileEmail}>{user?.email}</span>
                  </div>
                </div>

                {/* Fetch Full Profile details from DB */}
                <ProfileDetails token={token} formatBirthDate={formatBirthDate} />

                <button onClick={handleLogout} className={`${styles.button} ${styles.buttonSecondary}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </svg>
                  Keluar
                </button>
              </div>
            </div>
          )}
        </aside>
      </main>

      {}
      {selectedArticle && (
        <div className={styles.modalOverlay} onClick={() => setSelectedArticle(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <span className={styles.modalHeaderTitle}>Detail Artikel</span>
              <button className={styles.closeBtn} onClick={() => setSelectedArticle(null)}>×</button>
            </div>
            
            <div className={styles.modalBody}>
              <div className={styles.modalArticle}>
                <div className={styles.articleHeader}>
                  <div className={styles.authorMeta}>
                    <span className={styles.authorName} style={{ fontSize: '1rem' }}>
                      {selectedArticle.author_name}
                    </span>
                    <span className={styles.authorDetails}>Domisili: {selectedArticle.author_domicile}</span>
                  </div>
                  <span className={styles.articleDate}>{formatDate(selectedArticle.created_at)}</span>
                </div>

                <h1 className={styles.articleTitle} style={{ fontSize: '1.6rem' }}>
                  {selectedArticle.title}
                </h1>
                
                <div className={styles.modalArticleContent}>
                  {selectedArticle.content}
                </div>

                {}
                <div className={styles.articleFooter} style={{ margin: 0, paddingBottom: 0 }}>
                  <div className={styles.articleActions}>
                    <button
                      className={`${styles.actionBtn} ${selectedArticle.is_liked === 1 ? styles.likeBtnActive : ''}`}
                      onClick={(e) => handleLike(selectedArticle.id, e)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill={selectedArticle.is_liked === 1 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      {selectedArticle.likes_count} Likes
                    </button>
                  </div>
                  {user && user.id === selectedArticle.user_id && (
                    <button
                      className={styles.deleteBtn}
                      onClick={(e) => handleDeleteArticle(selectedArticle.id, e)}
                      title="Hapus Artikel"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {}
              <div className={styles.commentsSection}>
                <h3 className={styles.commentsTitle}>
                  Kolom Komentar 
                  <span className={styles.commentsCountBadge}>
                    {selectedArticle.comments?.length || 0}
                  </span>
                </h3>

                {}
                <div className={styles.commentList}>
                  {!selectedArticle.comments || selectedArticle.comments.length === 0 ? (
                    <div className={styles.emptyState} style={{ padding: '2rem 0' }}>
                      Belum ada komentar. Jadilah yang pertama memberikan respon!
                    </div>
                  ) : (
                    selectedArticle.comments.map((comm) => (
                      <div key={comm.id} className={styles.commentItem}>
                        <div className={styles.commentAuthorMeta}>
                          <span className={styles.commentAuthorName}>{comm.commenter_name}</span>
                          <span>Domisili: {comm.commenter_domicile} | {formatDate(comm.created_at)}</span>
                        </div>
                        <div className={styles.commentContent}>{comm.content}</div>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Comment Form */}
                {token ? (
                  <form onSubmit={handleAddComment} className={styles.commentForm}>
                    <input
                      type="text"
                      required
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Tulis tanggapan Anda..."
                      className={styles.commentInput}
                    />
                    <button type="submit" className={`${styles.button} ${styles.commentSubmitBtn}`}>
                      Kirim
                    </button>
                  </form>
                ) : (
                  <div className={styles.emptyState} style={{ background: 'rgba(255,255,255,0.01)', borderRadius: '8px', padding: '1rem' }}>
                    Silakan login terlebih dahulu untuk menambahkan komentar.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className={styles.footer}>
        <p>&copy; 2026 LetterDots Blog - Dibuat dengan Next.js, Express.js Clean Architecture, &amp; SQLite.</p>
      </footer>
    </div>
  );
}


function ProfileDetails({ token, formatBirthDate }: { token: string, formatBirthDate: (s: string) => string }) {
  const [profile, setProfile] = useState<{ birth_place: string; birth_date: string; domicile: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/auth/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
        }
      } catch (err) {
        console.error('Failed to load full profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token]);

  if (loading) {
    return <div className={styles.emptyState} style={{ padding: '1rem' }}>Memuat profil...</div>;
  }

  if (!profile) return null;

  return (
    <div className={styles.profileMetaGrid}>
      <div className={styles.profileMetaItem}>
        <span className={styles.profileMetaLabel}>Lahir</span>
        <span className={styles.profileMetaValue}>
          {profile.birth_place}, {formatBirthDate(profile.birth_date)}
        </span>
      </div>
      <div className={styles.profileMetaItem}>
        <span className={styles.profileMetaLabel}>Domisili Saat Ini</span>
        <span className={styles.profileMetaValue}>{profile.domicile}</span>
      </div>
    </div>
  );
}
