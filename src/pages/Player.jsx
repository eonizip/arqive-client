import { useEffect, useMemo, useRef, useState } from 'react';

const TRACKS = [
  {
    id: 1,
    title: 'Твои поцелуи',
    artist: 'CUPSIZE • 2024',
    cover: 'https://picsum.photos/id/1015/1200/1200',
    audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    mood: ['romantic', 'chill'],
    language: 'ru',
  },
  {
    id: 2,
    title: 'Night Drive',
    artist: 'Neon Waves • Mix',
    cover: 'https://picsum.photos/id/201/1200/1200',
    audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    mood: ['energetic', 'night'],
    language: 'en',
  },
  {
    id: 3,
    title: 'Chill Hits',
    artist: 'ARQIVE Selection',
    cover: 'https://picsum.photos/id/870/1200/1200',
    audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    mood: ['chill', 'calm'],
    language: 'any',
  },
  {
    id: 4,
    title: 'Purple Night',
    artist: 'Moon Set • Playlist',
    cover: 'https://picsum.photos/id/1067/1200/1200',
    audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    mood: ['melancholy', 'night'],
    language: 'en',
  },
  {
    id: 5,
    title: 'Deep Focus',
    artist: 'Study Mode',
    cover: 'https://picsum.photos/id/1025/1200/1200',
    audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    mood: ['calm', 'focus'],
    language: 'any',
  },
  {
    id: 6,
    title: 'Emotional Wave',
    artist: 'Various Artists',
    cover: 'https://picsum.photos/id/1005/1200/1200',
    audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    mood: ['sad', 'melancholy'],
    language: 'en',
  },
  {
    id: 7,
    title: 'Late Light',
    artist: 'Velvet Sky',
    cover: 'https://picsum.photos/id/106/1200/1200',
    audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    mood: ['romantic', 'calm'],
    language: 'ru',
  },
  {
    id: 8,
    title: 'Neon Loop',
    artist: 'City Echo',
    cover: 'https://picsum.photos/id/1043/1200/1200',
    audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    mood: ['energetic', 'night'],
    language: 'ru',
  },
];

const MOOD_OPTIONS = [
  { id: 'energetic', label: 'Бодрое' },
  { id: 'calm', label: 'Спокойное' },
  { id: 'melancholy', label: 'Меланхоличное' },
  { id: 'romantic', label: 'Романтичное' },
  { id: 'sad', label: 'Грустное' },
  { id: 'chill', label: 'Расслабленное' },
  { id: 'focus', label: 'Для фокуса' },
  { id: 'night', label: 'Ночное' },
];

const LANGUAGE_OPTIONS = [
  { id: 'ru', label: 'Русский' },
  { id: 'en', label: 'Английский' },
  { id: 'any', label: 'Без разницы' },
];

const DEFAULT_PLAYLISTS = [
  {
    id: 101,
    name: 'Night Drive',
    description: 'Спокойная подборка на вечер',
    cover: 'https://picsum.photos/id/1067/1200/1200',
  },
  {
    id: 102,
    name: 'Deep Focus',
    description: 'Для работы и учёбы',
    cover: 'https://picsum.photos/id/1025/1200/1200',
  },
];

const DEFAULT_LIKED_IDS = [1, 2, 3, 5, 7];

const STORAGE_KEYS = {
  account: 'arqive-account',
  playlists: 'arqive-playlists',
  liked: 'arqive-liked-ids',
  collapsed: 'arqive-sidebar-collapsed',
};

function safeParseJSON(value, fallback) {
  try {
    return JSON.parse(value ?? '');
  } catch {
    return fallback;
  }
}

function loadStoredValue(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  const raw = window.localStorage.getItem(key);
  if (raw === null) return fallback;
  const parsed = safeParseJSON(raw, fallback);
  return parsed ?? fallback;
}

function saveStoredValue(key, value) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function normalizeText(value) {
  return String(value || '').toLowerCase().trim();
}

// Заглушка-подбор по тегам настроения и языка.
// В будущем эту функцию можно заменить на запрос к обученной модели:
// async function recommendTracks(moods, language) { const res = await fetch('/api/recommend', {...}); return res.json(); }
function recommendTracks(moods, language) {
  return TRACKS.filter((track) => {
    const moodMatch = moods.length === 0 || (track.mood || []).some((m) => moods.includes(m));
    const langMatch = language === 'any' || !language || track.language === language || track.language === 'any';
    return moodMatch && langMatch;
  });
}

function Icon({ name }) {
  const s = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (name) {
    case 'home':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M4.5 11.2 12 4l7.5 7.2V20a1 1 0 0 1-1 1h-4.2v-6h-4.6v6H5.5a1 1 0 0 1-1-1v-8.8Z" /></svg>;
    case 'library':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M5 5.5c0-.8.7-1.5 1.5-1.5H20v15.5c0 .8-.7 1.5-1.5 1.5H6.2C5.5 21 5 20.4 5 19.7V5.5Z" /><path {...s} d="M8.2 4v17" /><path {...s} d="M11 8h6.5M11 12h6.5M11 16h5" /></svg>;
    case 'music':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M15 5v10.2a2.7 2.7 0 1 1-1.8-2.55V7.2l-5.8 1.2V16a2.7 2.7 0 1 1-1.8-2.55V6.3L15 5Z" /></svg>;
    case 'plus':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M12 5v14M5 12h14" /></svg>;
    case 'heart':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M12 21s-7-4.4-9.5-8.8C.6 8.9 2.2 5.5 5.8 4.5c2-.5 3.9.2 5 1.7 1.1-1.5 3-2.2 5-1.7 3.6 1 5.2 4.4 3.3 7.7C19 16.6 12 21 12 21Z" /></svg>;
    case 'play':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7.7v8.6c0 .7.8 1.1 1.4.7l7-4.3c.6-.4.6-1.2 0-1.6l-7-4.3c-.6-.4-1.4 0-1.4.9Z" fill="currentColor" /></svg>;
    case 'pause':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6.5h2.6v11H8v-11Zm5.4 0H16v11h-2.6v-11Z" fill="currentColor" /></svg>;
    case 'settings':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7Z" /><path {...s} d="M19.4 13.2a7.96 7.96 0 0 0 0-2.4l2-1.5-2-3.5-2.4 1a8.1 8.1 0 0 0-2.1-1.2L14.6 3h-5.2L8.7 5.6c-.75.3-1.45.7-2.1 1.2l-2.4-1-2 3.5 2 1.5a7.96 7.96 0 0 0 0 2.4l-2 1.5 2 3.5 2.4-1c.65.5 1.35.9 2.1 1.2l.7 2.6h5.2l.7-2.6c.75-.3 1.45-.7 2.1-1.2l2.4 1 2-3.5-2-1.5Z" /></svg>;
    case 'user':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M12 12.2a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" /><path {...s} d="M4.5 20.2c1.7-3.6 4.1-5.4 7.5-5.4s5.8 1.8 7.5 5.4" /></svg>;
    case 'x':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M6 6 18 18M18 6 6 18" /></svg>;
    case 'shuffle':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M4 7h3.3c2.1 0 3.2 1 4.4 2.6l1.2 1.5c1.2 1.5 2.4 2.5 4.4 2.5H20" /><path {...s} d="m16 5 4 4-4 4" /><path {...s} d="M4 17h3.3c2.1 0 3.2-1 4.4-2.6l1.2-1.5c1.2-1.5 2.4-2.5 4.4-2.5H20" /><path {...s} d="m16 15 4 4-4 4" transform="translate(0 -4)" /></svg>;
    case 'prev':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M17.5 6.5v11" /><path {...s} d="M16.9 12 7 6.5v11Z" /></svg>;
    case 'next':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M6.5 6.5v11" /><path {...s} d="M7.1 12 17 6.5v11Z" /></svg>;
    case 'repeat':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M6.5 7.5H18a2 2 0 0 1 2 2V12" /><path {...s} d="m14 10 4 2-4 2" /><path {...s} d="M17.5 16.5H6a2 2 0 0 1-2-2V12" /><path {...s} d="m10 14-4-2 4-2" /></svg>;
    case 'volume':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M11 5 6.7 9H4v6h2.7L11 19V5Z" /><path {...s} d="M15 9.5a4 4 0 0 1 0 5" /><path {...s} d="M17.5 7a7.5 7.5 0 0 1 0 10" /></svg>;
    case 'dots':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M6 12h.01M12 12h.01M18 12h.01" /></svg>;
    case 'search':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" /><path {...s} d="M16.5 16.5 21 21" /></svg>;
    case 'chevronLeft':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M15 5 8 12l7 7" /></svg>;
    case 'chevronRight':
      return <svg viewBox="0 0 24 24" aria-hidden="true"><path {...s} d="M9 5l7 7-7 7" /></svg>;
    default:
      return null;
  }
}

function SidebarIconButton({ active, icon, label, subtitle, onClick }) {
  return (
    <button
      className={`rail-btn ${active ? 'active' : ''}`}
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <span className="rail-icon">{icon}</span>
      <span className="rail-btn-copy">
        <strong>{label}</strong>
        {subtitle && <span>{subtitle}</span>}
      </span>
    </button>
  );
}

function TrackCard({ item, liked, onPlay, onToggleLike }) {
  return (
    <article
      className="track-card"
      tabIndex={0}
      role="button"
      onClick={() => onPlay(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPlay(item);
        }
      }}
    >
      <div className="card-media">
        <img src={item.cover} alt={item.title} />
        <button
          type="button"
          className={`card-like ${liked ? 'active' : ''}`}
          aria-label={liked ? `Убрать из лайков: ${item.title}` : `Добавить в лайки: ${item.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleLike(item.id);
          }}
        >
          <Icon name="heart" />
        </button>

        <div className="card-hover-layer">
          <div className="card-play" aria-hidden="true">
            <Icon name="play" />
          </div>
        </div>
      </div>

      <div className="track-copy">
        <strong>{item.title}</strong>
        <span>{item.artist}</span>
      </div>
    </article>
  );
}

function PlaylistCard({ playlist, onPlay }) {
  return (
    <button
      className="playlist-card"
      type="button"
      onClick={() =>
        onPlay({
          id: playlist.id,
          title: playlist.name,
          artist: playlist.description || 'Плейлист',
          cover: playlist.cover,
          audio: TRACKS[0].audio,
        })
      }
    >
      <div className="card-media">
        <img src={playlist.cover} alt={playlist.name} />
        <div className="card-hover-layer">
          <div className="card-play" aria-hidden="true">
            <Icon name="play" />
          </div>
        </div>
      </div>
      <div className="playlist-meta">
        <strong>{playlist.name}</strong>
        <span>{playlist.description || 'Без описания'}</span>
      </div>
    </button>
  );
}

function QuickTile({ cover, title, onPlay }) {
  return (
    <button className="quick-tile" type="button" onClick={onPlay}>
      <span className="quick-tile-cover">
        <img src={cover} alt={title} />
      </span>
      <strong className="quick-tile-title">{title}</strong>
      <span className="quick-tile-play" aria-hidden="true">
        <Icon name="play" />
      </span>
    </button>
  );
}

function ScrollRow({ children }) {
  const trackRef = useRef(null);

  const scrollBy = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <div className="scroll-row-shell">
      <button className="scroll-nav left" type="button" onClick={() => scrollBy(-1)} aria-label="Назад">
        <Icon name="chevronLeft" />
      </button>
      <div className="scroll-row" ref={trackRef}>
        {children}
      </div>
      <button className="scroll-nav right" type="button" onClick={() => scrollBy(1)} aria-label="Вперёд">
        <Icon name="chevronRight" />
      </button>
    </div>
  );
}

function CreatePlaylistModal({ onClose, onSave }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [preview, setPreview] = useState('https://picsum.photos/id/1067/1200/1200');

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: Date.now(),
      name: name.trim(),
      description: description.trim(),
      cover: preview,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-enter" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Создать плейлист</h3>
            <p>Загрузи обложку, задай название и описание.</p>
          </div>
          <button type="button" className="ghost-btn" onClick={onClose} aria-label="Закрыть">
            <Icon name="x" />
          </button>
        </div>

        <form className="modal-form" onSubmit={submit}>
          <label className="cover-picker">
            <input type="file" accept="image/*" onChange={handleFile} />
            <div className="cover-preview">
              <img src={preview} alt="Обложка плейлиста" />
              <div className="cover-hint">
                <strong>Загрузить обложку</strong>
                <span>JPG / PNG</span>
              </div>
            </div>
          </label>

          <label className="field">
            <span>Название</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Мой плейлист" />
          </label>

          <label className="field">
            <span>Описание</span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Опиши плейлист..." rows={4} />
          </label>

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>Отмена</button>
            <button type="submit" className="primary-btn">Создать</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MoodPickerPanel({ onClose, onPlay }) {
  const [selectedMoods, setSelectedMoods] = useState([]);
  const [language, setLanguage] = useState('any');
  const [notFound, setNotFound] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    function onClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [onClose]);

  function toggleMood(id) {
    setSelectedMoods((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
    setNotFound(false);
  }

  function handleFind() {
    const matches = recommendTracks(selectedMoods, language);
    if (!matches.length) {
      setNotFound(true);
      return;
    }
    const pick = matches[Math.floor(Math.random() * matches.length)];
    onPlay(pick);
    onClose();
  }

  function handleReset() {
    setSelectedMoods([]);
    setLanguage('any');
    setNotFound(false);
  }

  return (
    <div className="mood-panel-overlay">
      <div className="mood-panel" ref={panelRef}>
        <div className="mood-panel-header">
          <div>
            <strong>Подбор по настроению</strong>
            <span>Выбери настроение и язык</span>
          </div>
          <button type="button" className="ghost-btn" onClick={onClose} aria-label="Закрыть">
            <Icon name="x" />
          </button>
        </div>

        <div className="mood-section">
          <span className="mood-section-label">Настроение</span>
          <div className="mood-chip-row">
            {MOOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`mood-chip ${selectedMoods.includes(opt.id) ? 'active' : ''}`}
                onClick={() => toggleMood(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mood-section">
          <span className="mood-section-label">Язык</span>
          <div className="mood-chip-row">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`mood-chip ${language === opt.id ? 'active' : ''}`}
                onClick={() => {
                  setLanguage(opt.id);
                  setNotFound(false);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {notFound && (
          <div className="mood-panel-warning">Под такие критерии ничего не нашлось. Попробуй другое сочетание.</div>
        )}

        <div className="mood-panel-actions">
          <button type="button" className="secondary-btn" onClick={handleReset}>Сбросить</button>
          <button type="button" className="primary-btn" onClick={handleFind}>Подобрать и включить</button>
        </div>
      </div>
    </div>
  );
}

function AuthModal({ onClose, onLogin }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!name.trim()) return setError('Введите имя');
      if (!email.trim()) return setError('Введите email');
      if (password.length < 4) return setError('Пароль слишком короткий');
      if (password !== confirmPassword) return setError('Пароли не совпадают');
      onLogin({ name: name.trim(), email: email.trim() });
      return;
    }

    if (!email.trim()) return setError('Введите email');
    if (!password) return setError('Введите пароль');
    onLogin({ name: email.split('@')[0] || 'Пользователь', email: email.trim() });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal auth-modal modal-enter" onClick={(e) => e.stopPropagation()}>
        <div className="auth-top">
          <div className="auth-brand">
            <div className="auth-brand-mark">
              <img
                src="/img/logo2.png"
                alt="ARQIVE"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <div>
              <span className="auth-kicker">ARQIVE</span>
              <h3>{mode === 'login' ? 'Вход в аккаунт' : 'Регистрация'}</h3>
              <p>Войдите, чтобы продолжить.</p>
            </div>
          </div>
          <button type="button" className="ghost-btn" onClick={onClose} aria-label="Закрыть">
            <Icon name="x" />
          </button>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Account mode">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>
            Вход
          </button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>
            Регистрация
          </button>
        </div>

        <form className="modal-form" onSubmit={submit}>
          {mode === 'register' && (
            <label className="auth-field">
              <span>Имя</span>
              <div className="auth-input-wrap">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" />
              </div>
            </label>
          )}

          <label className="auth-field">
            <span>Email</span>
            <div className="auth-input-wrap">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@mail.com" />
            </div>
          </label>

          <label className="auth-field">
            <span>Пароль</span>
            <div className="auth-input-wrap">
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" />
            </div>
          </label>

          {mode === 'register' && (
            <label className="auth-field">
              <span>Повторите пароль</span>
              <div className="auth-input-wrap">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Повторите пароль"
                />
              </div>
            </label>
          )}

          {error && <div className="auth-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>Отмена</button>
            <button type="submit" className="primary-btn">{mode === 'login' ? 'Войти' : 'Создать аккаунт'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SearchBar({ query, setQuery, searchOpen, setSearchOpen, suggestions, onPickSuggestion }) {
  return (
    <div className="searchbar-shell">
      <div className={`search-shell ${searchOpen && query.trim() ? 'open' : ''}`}>
        <div className="searchbar">
          <Icon name="search" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 120)}
            placeholder="Что хочешь послушать?"
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Очистить поиск">
              <Icon name="x" />
            </button>
          )}
        </div>

        {searchOpen && query.trim() && (
          <div className="search-popup">
            {suggestions.length ? (
              suggestions.map((item) => (
                <button
                  key={`${item.kind}-${item.id}`}
                  type="button"
                  className="search-item"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onPickSuggestion(item)}
                >
                  <div className="search-item-cover">
                    <img src={item.cover} alt={item.title} />
                  </div>
                  <div className="search-item-copy">
                    <strong>{item.title}</strong>
                    <span>{item.subtitle}</span>
                  </div>
                  <div className="search-item-tag">{item.kind === 'track' ? 'Трек' : 'Исполнитель'}</div>
                </button>
              ))
            ) : (
              <div className="search-empty-popup">Ничего не найдено. Попробуй другое сочетание букв.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TopBar({
  query,
  setQuery,
  searchOpen,
  setSearchOpen,
  suggestions,
  onPickSuggestion,
  scrolled,
  setPage,
  account,
  onOpenAuth,
}) {
  return (
    <header className={`topbar-shell ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="topbar-inner">
        <button className="topbar-home" type="button" onClick={() => setPage('home')} aria-label="Главная">
          <Icon name="home" />
        </button>

        <SearchBar
          query={query}
          setQuery={setQuery}
          searchOpen={searchOpen}
          setSearchOpen={setSearchOpen}
          suggestions={suggestions}
          onPickSuggestion={onPickSuggestion}
        />

        <button className="topbar-account" type="button" onClick={onOpenAuth}>
          <span className="topbar-account-avatar">
            <Icon name="user" />
          </span>
          <span className="topbar-account-name">{account ? account.name : 'Войти'}</span>
        </button>
      </div>
    </header>
  );
}

function PlayerBar({
  current,
  playing,
  onTogglePlay,
  onPrevious,
  onNext,
  progress,
  duration,
  volume,
  shuffle,
  repeat,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  likedCurrent,
  onClose,
}) {
  return (
    <footer className="player-bar open-bar">
      <div className="player-now">
        <img src={current.cover} alt={current.title} />
        <div className="player-copy">
          <strong>{current.title}</strong>
          <span>{current.artist}</span>
        </div>
        <button
          className={`now-heart ${likedCurrent ? 'active' : ''}`}
          type="button"
          onClick={onToggleLike}
          aria-label="Like current"
        >
          <Icon name="heart" />
        </button>
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button className={`player-chip ${shuffle ? 'active' : ''}`} type="button" onClick={onToggleShuffle} aria-label="Shuffle">
            <Icon name="shuffle" />
          </button>
          <button className="player-chip" type="button" onClick={onPrevious} aria-label="Previous">
            <Icon name="prev" />
          </button>
          <button className="player-play" type="button" onClick={onTogglePlay} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Icon name="pause" /> : <Icon name="play" />}
          </button>
          <button className="player-chip" type="button" onClick={onNext} aria-label="Next">
            <Icon name="next" />
          </button>
          <button className={`player-chip ${repeat ? 'active' : ''}`} type="button" onClick={onToggleRepeat} aria-label="Repeat">
            <Icon name="repeat" />
          </button>
        </div>

        <div className="player-progress">
          <span>{formatTime((duration * progress) / 100)}</span>
          <div
            className="player-barline"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
              onSeek(pct);
            }}
            role="slider"
            tabIndex={0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <i style={{ width: `${progress}%` }} />
          </div>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="player-right">
        <button className="player-chip" type="button" aria-label="Volume">
          <Icon name="volume" />
        </button>
        <input
          className="vol"
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
        />
        <button className="player-chip" type="button" aria-label="Queue">
          <Icon name="dots" />
        </button>
        <button className="player-chip" type="button" onClick={onClose} aria-label="Закрыть плеер">
          <Icon name="x" />
        </button>
      </div>
    </footer>
  );
}

export default function Player() {
  const [page, setPage] = useState('home');
  const [railWidth, setRailWidth] = useState(() => loadStoredValue(STORAGE_KEYS.collapsed, 76));
  const railDragRef = useRef(null);
  const [query, setQuery] = useState('');
  const [likedIds, setLikedIds] = useState(() => loadStoredValue(STORAGE_KEYS.liked, DEFAULT_LIKED_IDS));
  const [playlists, setPlaylists] = useState(() => loadStoredValue(STORAGE_KEYS.playlists, DEFAULT_PLAYLISTS));
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [account, setAccount] = useState(() => loadStoredValue(STORAGE_KEYS.account, null));

  const [playerOpen, setPlayerOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(TRACKS[0]);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(72);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const audioRef = useRef(null);

  useEffect(() => saveStoredValue(STORAGE_KEYS.collapsed, railWidth), [railWidth]);
  useEffect(() => saveStoredValue(STORAGE_KEYS.liked, likedIds), [likedIds]);
  useEffect(() => saveStoredValue(STORAGE_KEYS.playlists, playlists), [playlists]);
  useEffect(() => saveStoredValue(STORAGE_KEYS.account, account), [account]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.src = currentTrack.audio;
    audio.load();
    setProgress(0);
    setDuration(0);

    if (playerOpen && playing) {
      audio.play().catch(() => setPlaying(false));
    }
  }, [currentTrack, playing, playerOpen]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume / 100;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const onTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const onEnded = () => {
      if (repeat) {
        audio.currentTime = 0;
        audio.play().catch(() => setPlaying(false));
        return;
      }
      handleNext();
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, [repeat, currentTrack, shuffle]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playerOpen && playing) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [playing, playerOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const RAIL_MIN = 72;
  const RAIL_MAX = 320;
  const RAIL_SNAP_COLLAPSE = 96;

  function startRailDrag(e) {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = railWidth;
    railDragRef.current = { startX, startWidth };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    function onMove(ev) {
      if (!railDragRef.current) return;
      const delta = ev.clientX - railDragRef.current.startX;
      const next = Math.min(RAIL_MAX, Math.max(RAIL_MIN, railDragRef.current.startWidth + delta));
      setRailWidth(next);
    }

    function onUp() {
      if (railDragRef.current) {
        setRailWidth((w) => (w < RAIL_SNAP_COLLAPSE ? RAIL_MIN : w));
      }
      railDragRef.current = null;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  const railIsExpanded = railWidth >= RAIL_SNAP_COLLAPSE + 20;

  const likedTracks = useMemo(() => TRACKS.filter((track) => likedIds.includes(track.id)), [likedIds]);

  const suggestions = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return [];

    const seen = new Set();
    const list = [];

    TRACKS.forEach((track) => {
      if (normalizeText(track.title).includes(q) || normalizeText(track.artist).includes(q)) {
        if (!seen.has(`track-${track.id}`)) {
          seen.add(`track-${track.id}`);
          list.push({
            kind: 'track',
            id: track.id,
            title: track.title,
            subtitle: track.artist,
            cover: track.cover,
            audio: track.audio,
          });
        }
      }
    });

    const artists = {};
    TRACKS.forEach((track) => {
      const artistName = track.artist.split('•')[0].trim();
      const artistKey = normalizeText(artistName);
      if (!artists[artistKey]) {
        artists[artistKey] = {
          kind: 'artist',
          id: artistKey,
          title: artistName,
          subtitle: 'Исполнитель',
          cover: track.cover,
        };
      }
    });

    Object.values(artists).forEach((artist) => {
      if (normalizeText(artist.title).includes(q) && !seen.has(`artist-${artist.id}`)) {
        seen.add(`artist-${artist.id}`);
        list.push(artist);
      }
    });

    return list.slice(0, 5);
  }, [query]);

  const queue = useMemo(() => TRACKS.slice(0, 5), []);
  const likedCurrent = currentTrack?.id ? likedIds.includes(currentTrack.id) : false;

  const quickTiles = useMemo(() => {
    const tiles = [
      ...likedTracks.slice(0, 4).map((t) => ({ kind: 'track', id: t.id, title: t.title, cover: t.cover, payload: t })),
      ...playlists.map((p) => ({
        kind: 'playlist',
        id: p.id,
        title: p.name,
        cover: p.cover,
        payload: { id: p.id, title: p.name, artist: p.description || 'Плейлист', cover: p.cover, audio: TRACKS[0].audio },
      })),
    ];
    return tiles.slice(0, 8);
  }, [likedTracks, playlists]);

  function handleLogin(data) {
    setAccount(data);
    setShowAuthModal(false);
  }

  function handlePickTrack(track) {
    const normalized = {
      ...track,
      audio: track.audio || TRACKS[0].audio,
    };
    setCurrentTrack(normalized);
    setPlayerOpen(true);
    setPlaying(true);
    setPage('home');
    setSearchOpen(false);
  }

  function pickRandomTrack() {
    if (!TRACKS.length) return currentTrack;
    let next = TRACKS[Math.floor(Math.random() * TRACKS.length)];
    if (TRACKS.length > 1) {
      while (next.id === currentTrack.id) {
        next = TRACKS[Math.floor(Math.random() * TRACKS.length)];
      }
    }
    return next;
  }

  function handlePrevious() {
    const list = shuffle ? TRACKS : queue;
    if (!list.length) return;

    if (shuffle) {
      setCurrentTrack(pickRandomTrack());
      setPlaying(true);
      return;
    }

    const index = list.findIndex((t) => t.id === currentTrack.id);
    const nextIndex = (index - 1 + list.length) % list.length;
    setCurrentTrack(list[nextIndex]);
    setPlaying(true);
  }

  function handleNext() {
    const list = shuffle ? TRACKS : queue;
    if (!list.length) return;

    if (shuffle) {
      setCurrentTrack(pickRandomTrack());
      setPlaying(true);
      return;
    }

    const index = list.findIndex((t) => t.id === currentTrack.id);
    const nextIndex = (index + 1) % list.length;
    setCurrentTrack(list[nextIndex]);
    setPlaying(true);
  }

  function handleSeek(pct) {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = (pct / 100) * audio.duration;
    setProgress(pct);
  }

  function toggleLikeCurrent() {
    const id = currentTrack.id;
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }

  function toggleLikeTrack(trackId) {
    setLikedIds((prev) => (prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [trackId, ...prev]));
  }

  function handlePickSuggestion(item) {
    if (item.kind === 'track') {
      handlePickTrack({
        id: item.id,
        title: item.title,
        artist: item.subtitle,
        cover: item.cover,
        audio: item.audio,
      });
      return;
    }

    const artistTrack = TRACKS.find((track) => normalizeText(track.artist).includes(normalizeText(item.title)));
    if (artistTrack) handlePickTrack(artistTrack);
  }

  return (
    <div
      className={`app-shell ${railIsExpanded ? 'rail-expanded' : 'rail-collapsed'}`}
      style={{ '--rail-w': `${railWidth}px` }}
    >
      <audio ref={audioRef} preload="metadata" />

      <style>{`
        :root {
          --bg: #0a0a0e;
          --panel: #14121a;
          --panel-2: #1a1722;
          --accent: #8b5cf6;
          --accent-dim: #6d4fc4;
          --accent-soft: rgba(139, 92, 246, .14);
          --line: rgba(255,255,255,.08);
          --line-soft: rgba(255,255,255,.05);
          --text: #f5f5f7;
          --muted: #a6a1b3;
          --rail-w: 76px;
          --shadow: 0 18px 50px rgba(0,0,0,.42);
        }

        * { box-sizing: border-box; }
        html, body, #root { min-height: 100%; }
        body {
          margin: 0;
          background: var(--bg);
          color: var(--text);
          font-family: Inter, system-ui, -apple-system, Segoe UI, sans-serif;
          overflow: auto;
        }

        button, input, textarea { font: inherit; }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pop {
          from { opacity: 0; transform: translateY(10px) scale(.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .app-shell {
          min-height: 100vh;
          display: block;
          background:
            radial-gradient(circle at 15% 0%, rgba(139,92,246,.06), transparent 40%),
            radial-gradient(circle at 85% 75%, rgba(139,92,246,.04), transparent 35%),
            linear-gradient(180deg, #0a0a0e 0%, #0b0a10 100%);
        }

        /* ---------- TOPBAR (full width, flat, fixed to top) ---------- */

        .topbar-shell {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1200;
          padding: 12px 20px;
          background: transparent;
          backdrop-filter: blur(0px);
          -webkit-backdrop-filter: blur(0px);
          transition: background .35s ease, backdrop-filter .35s ease, -webkit-backdrop-filter .35s ease, box-shadow .35s ease;
        }

        .topbar-shell.is-scrolled {
          background: rgba(16, 14, 22, .88);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          box-shadow: 0 4px 24px rgba(0,0,0,.35);
          border-bottom: 1px solid var(--line-soft);
        }

        .topbar-inner {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) auto;
          align-items: center;
          gap: 16px;
          padding-left: calc(var(--rail-w) + 12px);
        }

        .topbar-home {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 0;
          background: rgba(255,255,255,.06);
          color: var(--text);
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: transform .2s ease, background .2s ease;
          flex: 0 0 auto;
        }

        .topbar-home:hover { transform: scale(1.05); background: var(--accent-soft); }
        .topbar-home svg { width: 20px; height: 20px; }

        .topbar-account {
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid var(--line-soft);
          background: rgba(255,255,255,.04);
          border-radius: 999px;
          padding: 6px 14px 6px 6px;
          cursor: pointer;
          color: var(--text);
          transition: transform .2s ease, background .2s ease;
          flex: 0 0 auto;
          justify-self: end;
        }

        .topbar-account:hover { transform: translateY(-1px); background: rgba(255,255,255,.07); }

        .topbar-account-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: var(--accent);
          display: grid;
          place-items: center;
          flex: 0 0 auto;
        }

        .topbar-account-avatar svg { width: 16px; height: 16px; }

        .topbar-account-name {
          font-size: .86rem;
          font-weight: 600;
          max-width: 140px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .searchbar-shell {
          min-width: 0;
          display: flex;
          justify-content: center;
        }

        .search-shell {
          position: relative;
          width: min(560px, 100%);
        }

        .searchbar {
          width: 100%;
          height: 46px;
          border-radius: 999px;
          background: rgba(255,255,255,.06);
          border: 1px solid var(--line-soft);
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 14px 0 16px;
          min-width: 0;
          transition: border-color .2s ease, background .2s ease, border-radius .18s ease;
          position: relative;
          z-index: 2;
        }

        .search-shell.open .searchbar {
          border-radius: 22px 22px 0 0;
          border-bottom-color: transparent;
          background: rgba(20,18,28,.98);
        }

        .searchbar:focus-within {
          border-color: var(--accent);
          background: rgba(255,255,255,.08);
        }

        .searchbar svg {
          width: 17px;
          height: 17px;
          color: var(--muted);
          flex: 0 0 auto;
        }

        .searchbar input {
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--text);
          width: 100%;
          font-size: .92rem;
        }

        .search-clear {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,.06);
          background: rgba(255,255,255,.03);
          color: var(--muted);
          display: grid;
          place-items: center;
          cursor: pointer;
          flex: 0 0 auto;
          transition: transform .2s ease, background .2s ease;
        }

        .search-clear:hover { transform: scale(1.04); background: rgba(255,255,255,.06); }
        .search-clear svg { width: 13px; height: 13px; }

        .search-popup {
          position: absolute;
          top: calc(100% - 1px);
          left: 0;
          right: 0;
          z-index: 1400;
          border-radius: 0 0 22px 22px;
          background: rgba(20,18,28,.99);
          border: 1px solid var(--line-soft);
          border-top: 0;
          box-shadow: 0 24px 60px rgba(0,0,0,.55);
          backdrop-filter: blur(14px);
          overflow: hidden;
          animation: pop .18s ease both;
        }

        .search-item {
          width: 100%;
          display: grid;
          grid-template-columns: 40px minmax(0, 1fr) auto;
          gap: 12px;
          align-items: center;
          padding: 10px 14px;
          border: 0;
          background: transparent;
          color: var(--text);
          text-align: left;
          cursor: pointer;
          transition: background .2s ease;
        }

        .search-item:hover { background: rgba(255,255,255,.05); }

        .search-item-cover {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          overflow: hidden;
          flex: 0 0 auto;
        }

        .search-item-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }

        .search-item-copy { min-width: 0; display: grid; gap: 2px; }
        .search-item-copy strong {
          font-size: .92rem;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .search-item-copy span {
          color: var(--muted);
          font-size: .78rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .search-item-tag {
          color: var(--muted);
          font-size: .7rem;
          padding: 5px 8px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.07);
          background: rgba(255,255,255,.03);
        }

        .search-empty-popup { padding: 14px; color: var(--muted); font-size: .88rem; }

        /* ---------- SIDEBAR RAIL (Spotify-style, drag to resize) ---------- */

        .rail-shell {
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          width: var(--rail-w);
          z-index: 1300;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 16px 0 14px;
          gap: 10px;
          background: linear-gradient(180deg, #0d0c12, #090810);
          border-right: 1px solid var(--line-soft);
          overflow: hidden;
        }

        .rail-resize-handle {
          position: absolute;
          top: 0;
          right: -3px;
          width: 6px;
          height: 100%;
          cursor: col-resize;
          background: transparent;
          z-index: 20;
          touch-action: none;
        }

        .rail-resize-handle:hover,
        .rail-resize-handle:active {
          background: rgba(139,92,246,.25);
        }

        .rail-logo {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          margin-bottom: 8px;
          flex: 0 0 auto;
        }

        .rail-logo img { width: 100%; height: 100%; object-fit: contain; display: block; }

        .rail-divider {
          width: 32px;
          height: 1px;
          background: var(--line);
          margin: 6px 0;
          flex: 0 0 auto;
        }

        .app-shell.rail-expanded .rail-divider { width: calc(100% - 32px); }

        .rail-group {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          width: 100%;
          padding: 0 12px;
        }

        .rail-btn {
          width: 46px;
          height: 46px;
          border-radius: 14px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--muted);
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: background .2s ease, color .2s ease, width .25s ease, border-radius .25s ease;
          flex: 0 0 auto;
          overflow: hidden;
        }

        .rail-btn:hover { background: rgba(255,255,255,.06); color: var(--text); }
        .rail-btn.active { background: rgba(255,255,255,.06); color: var(--text); border-color: rgba(255,255,255,.1); }
        .rail-btn.active .rail-icon { color: var(--accent); }
        .rail-icon svg { width: 21px; height: 21px; flex: 0 0 auto; }

        .rail-btn-copy {
          display: none;
        }

        .app-shell.rail-expanded .rail-btn {
          width: 100%;
          height: auto;
          border-radius: 12px;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          justify-content: flex-start;
        }

        .app-shell.rail-expanded .rail-btn-copy {
          display: flex;
          flex-direction: column;
          min-width: 0;
          text-align: left;
        }

        .app-shell.rail-expanded .rail-btn-copy strong {
          font-size: .89rem;
          font-weight: 600;
          color: var(--text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .app-shell.rail-expanded .rail-btn-copy span {
          font-size: .76rem;
          color: var(--muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .rail-playlists {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          width: 100%;
          padding: 4px 12px;
        }

        .rail-playlists::-webkit-scrollbar { width: 0; }

        .rail-pl-thumb {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid var(--line-soft);
          cursor: pointer;
          flex: 0 0 auto;
          transition: transform .2s ease, border-color .2s ease, width .25s ease, border-radius .25s ease;
          background: transparent;
          padding: 0;
          display: flex;
          align-items: center;
        }

        .rail-pl-thumb:hover { transform: scale(1.05); border-color: rgba(255,255,255,.18); }

        .rail-pl-thumb img {
          width: 42px;
          height: 42px;
          object-fit: cover;
          display: block;
          flex: 0 0 auto;
        }

        .rail-pl-copy { display: none; }

        .app-shell.rail-expanded .rail-pl-thumb {
          width: 100%;
          border-radius: 10px;
          gap: 12px;
          padding-right: 10px;
        }

        .app-shell.rail-expanded .rail-pl-thumb:hover { transform: none; }

        .app-shell.rail-expanded .rail-pl-copy {
          display: flex;
          flex-direction: column;
          min-width: 0;
          text-align: left;
        }

        .app-shell.rail-expanded .rail-pl-copy strong {
          font-size: .85rem;
          font-weight: 600;
          color: var(--text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .app-shell.rail-expanded .rail-pl-copy span {
          font-size: .74rem;
          color: var(--muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .rail-footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 0 12px;
        }

        /* ---------- CONTENT ---------- */

        .content-shell {
          min-width: 0;
          margin-left: var(--rail-w);
          padding: 90px 28px 140px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .quick-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-rows: repeat(2, 1fr);
          gap: 12px;
        }

        .quick-tile {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(255,255,255,.05);
          border: 1px solid var(--line-soft);
          border-radius: 10px;
          overflow: hidden;
          cursor: pointer;
          padding: 0;
          color: var(--text);
          text-align: left;
          position: relative;
          height: 64px;
          transition: background .2s ease, transform .2s ease;
        }

        .quick-tile:hover { background: rgba(255,255,255,.09); }
        .quick-tile:hover .quick-tile-play { opacity: 1; transform: translateX(0) scale(1); }

        .quick-tile-cover {
          width: 64px;
          height: 64px;
          flex: 0 0 auto;
          overflow: hidden;
        }

        .quick-tile-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }

        .quick-tile-title {
          font-size: .88rem;
          font-weight: 700;
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          padding-right: 8px;
        }

        .quick-tile-play {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: var(--accent);
          color: #fff;
          display: grid;
          place-items: center;
          flex: 0 0 auto;
          margin-right: 10px;
          opacity: 0;
          transform: translateX(6px) scale(.9);
          transition: opacity .2s ease, transform .2s ease;
          box-shadow: 0 10px 20px rgba(139,92,246,.4);
        }

        .quick-tile-play svg { width: 14px; height: 14px; }

        .section-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .section-head h2 {
          margin: 0;
          font-size: 1.3rem;
          letter-spacing: -.01em;
        }

        .section-head span {
          color: var(--muted);
          font-size: .85rem;
        }

        .section-head .show-all {
          background: none;
          border: 0;
          color: var(--muted);
          font-size: .82rem;
          font-weight: 700;
          cursor: pointer;
          text-transform: uppercase;
          letter-spacing: .04em;
        }

        .section-head .show-all:hover { color: var(--text); }

        .section-block { display: grid; gap: 14px; }

        /* ---------- MOOD PICKER BANNER ---------- */

        .mood-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          border: 1px solid var(--line-soft);
          border-radius: 18px;
          padding: 22px 26px;
          background: linear-gradient(120deg, rgba(139,92,246,.22), rgba(20,18,28,.6));
          cursor: pointer;
          text-align: left;
          color: var(--text);
          transition: transform .22s ease, border-color .22s ease, box-shadow .22s ease;
        }

        .mood-banner:hover {
          transform: translateY(-2px);
          border-color: rgba(139,92,246,.4);
          box-shadow: 0 18px 40px rgba(139,92,246,.18);
        }

        .mood-banner-copy { display: flex; flex-direction: column; gap: 4px; min-width: 0; }

        .mood-banner-eyebrow {
          font-size: .74rem;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--accent);
        }

        .mood-banner-copy strong { font-size: 1.2rem; }
        .mood-banner-sub { color: var(--muted); font-size: .88rem; }

        .mood-banner-icon {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: var(--accent);
          color: #fff;
          display: grid;
          place-items: center;
          flex: 0 0 auto;
          box-shadow: 0 14px 30px rgba(139,92,246,.4);
        }

        .mood-banner-icon svg { width: 24px; height: 24px; }

        /* ---------- MOOD PICKER SIDE PANEL ---------- */

        .mood-panel-overlay {
          position: fixed;
          inset: 0;
          z-index: 1500;
          pointer-events: none;
        }

        .mood-panel {
          position: absolute;
          top: 84px;
          right: 20px;
          width: min(340px, calc(100vw - 40px));
          max-height: calc(100vh - 120px);
          overflow-y: auto;
          background: var(--panel);
          border: 1px solid var(--line);
          border-radius: 18px;
          box-shadow: 0 24px 60px rgba(0,0,0,.5);
          padding: 16px;
          pointer-events: auto;
          animation: moodPanelIn .2s ease both;
        }

        @keyframes moodPanelIn {
          from { opacity: 0; transform: translateY(-8px) scale(.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .mood-panel-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 14px;
        }

        .mood-panel-header strong { display: block; font-size: 1rem; }
        .mood-panel-header span { display: block; margin-top: 3px; color: var(--muted); font-size: .8rem; }

        .mood-section { display: grid; gap: 8px; margin-bottom: 14px; }

        .mood-section-label {
          font-size: .76rem;
          font-weight: 600;
          color: var(--muted);
        }

        .mood-chip-row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .mood-chip {
          border: 1px solid var(--line-soft);
          background: rgba(255,255,255,.03);
          color: var(--text);
          border-radius: 999px;
          padding: 7px 12px;
          font-size: .8rem;
          cursor: pointer;
          transition: background .2s ease, border-color .2s ease, transform .2s ease;
        }

        .mood-chip:hover { transform: translateY(-1px); background: rgba(255,255,255,.06); }

        .mood-chip.active {
          background: var(--accent);
          border-color: var(--accent);
          color: #fff;
        }

        .mood-panel-warning {
          font-size: .82rem;
          color: #f0c6c6;
          background: rgba(255,255,255,.04);
          border: 1px solid var(--line-soft);
          border-radius: 10px;
          padding: 8px 10px;
          margin-bottom: 12px;
        }

        .mood-panel-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 4px;
        }

        .mood-panel-actions .secondary-btn,
        .mood-panel-actions .primary-btn {
          height: 38px;
          font-size: .84rem;
          padding: 0 14px;
        }

        @media (max-width: 760px) {
          .mood-panel { top: auto; bottom: 100px; right: 12px; left: 12px; width: auto; }
        }

        /* ---------- HORIZONTAL SCROLL ROWS ---------- */

        .scroll-row-shell { position: relative; }

        .scroll-row {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          scroll-snap-type: x proximity;
          padding-bottom: 4px;
          scrollbar-width: none;
        }

        .scroll-row::-webkit-scrollbar { display: none; }

        .scroll-row > * { flex: 0 0 180px; scroll-snap-align: start; }

        .scroll-nav {
          position: absolute;
          top: 35%;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--line-soft);
          background: rgba(16,14,22,.92);
          color: var(--text);
          display: grid;
          place-items: center;
          cursor: pointer;
          z-index: 5;
          transition: transform .2s ease, background .2s ease;
          box-shadow: var(--shadow);
        }

        .scroll-nav:hover { transform: scale(1.06); background: var(--accent); }
        .scroll-nav svg { width: 16px; height: 16px; }
        .scroll-nav.left { left: -14px; }
        .scroll-nav.right { right: -14px; }

        /* ---------- CARDS ---------- */

        .track-card,
        .playlist-card {
          background: var(--panel-2);
          border: 1px solid var(--line-soft);
          border-radius: 14px;
          overflow: hidden;
          box-shadow: var(--shadow);
          transition: transform .24s ease, border-color .24s ease, box-shadow .24s ease;
          padding: 0;
          color: inherit;
          text-align: left;
          cursor: pointer;
          position: relative;
          animation: pop .28s ease both;
        }

        .track-card:hover,
        .playlist-card:hover {
          transform: translateY(-4px);
          border-color: rgba(139,92,246,.35);
          box-shadow: 0 18px 42px rgba(0,0,0,.42);
        }

        .track-card:focus-visible,
        .playlist-card:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        .card-media { position: relative; overflow: hidden; }

        .track-card img,
        .playlist-card img {
          width: 100%;
          height: 150px;
          object-fit: cover;
          display: block;
          transition: transform .28s ease, filter .28s ease;
          will-change: transform, filter;
        }

        .track-card:hover img,
        .playlist-card:hover img {
          transform: scale(1.06);
          filter: brightness(.45) blur(2px);
        }

        .card-like {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.1);
          background: rgba(20,18,28,.72);
          backdrop-filter: blur(8px);
          display: grid;
          place-items: center;
          cursor: pointer;
          color: rgba(255,255,255,.82);
          z-index: 2;
          transition: transform .2s ease, background .2s ease, color .2s ease;
        }

        .card-like:hover { transform: scale(1.04); }
        .card-like.active { background: var(--accent); color: #fff; }
        .card-like svg { width: 15px; height: 15px; }

        .card-hover-layer {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          opacity: 0;
          transition: opacity .25s ease, background .25s ease, backdrop-filter .25s ease;
          pointer-events: none;
        }

        .track-card:hover .card-hover-layer,
        .playlist-card:hover .card-hover-layer,
        .track-card:focus-visible .card-hover-layer,
        .playlist-card:focus-visible .card-hover-layer {
          opacity: 1;
          background: rgba(0,0,0,.34);
          backdrop-filter: blur(3px);
        }

        .card-play {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: var(--accent);
          color: #fff;
          display: grid;
          place-items: center;
          box-shadow: 0 16px 36px rgba(139,92,246,.45);
          transform: translateY(10px) scale(.96);
          transition: transform .22s ease, background .22s ease;
        }

        .track-card:hover .card-play,
        .playlist-card:hover .card-play,
        .track-card:focus-visible .card-play,
        .playlist-card:focus-visible .card-play {
          transform: translateY(0) scale(1);
        }

        .card-play svg { width: 19px; height: 19px; }

        .track-copy,
        .playlist-meta {
          padding: 12px;
          display: grid;
          gap: 4px;
        }

        .track-copy strong,
        .playlist-meta strong {
          font-size: .92rem;
          line-height: 1.2;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .track-copy span,
        .playlist-meta span {
          color: var(--muted);
          font-size: .8rem;
          line-height: 1.4;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .empty-box {
          padding: 18px;
          border-radius: 14px;
          background: rgba(255,255,255,.03);
          border: 1px dashed var(--line-soft);
          color: var(--muted);
          line-height: 1.5;
          animation: fadeInUp .25s ease both;
        }

        /* ---------- MODALS ---------- */

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.72);
          display: grid;
          place-items: center;
          z-index: 1500;
          padding: 18px;
          backdrop-filter: blur(4px);
          animation: fadeInUp .18s ease both;
        }

        .modal {
          width: min(560px, 100%);
          background: var(--panel);
          border: 1px solid var(--line);
          border-radius: 22px;
          box-shadow: var(--shadow);
          padding: 18px;
        }

        .modal-enter { animation: pop .22s ease both; }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          gap: 12px;
          margin-bottom: 16px;
        }

        .modal-header h3 { margin: 0; font-size: 1.2rem; }
        .modal-header p { margin: 6px 0 0; color: var(--muted); font-size: .9rem; }

        .ghost-btn {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          border: 1px solid var(--line-soft);
          background: rgba(255,255,255,.04);
          color: var(--text);
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: transform .2s ease, background .2s ease;
        }

        .ghost-btn:hover { transform: scale(1.03); background: rgba(255,255,255,.06); }

        .modal-form { display: grid; gap: 14px; }

        .cover-picker input { display: none; }

        .cover-preview {
          display: grid;
          grid-template-columns: 96px 1fr;
          gap: 14px;
          align-items: center;
          padding: 12px;
          border-radius: 16px;
          background: rgba(255,255,255,.03);
          border: 1px solid var(--line-soft);
          cursor: pointer;
          transition: transform .2s ease, background .2s ease;
        }

        .cover-preview:hover { transform: translateY(-1px); background: rgba(255,255,255,.05); }

        .cover-preview img { width: 96px; height: 96px; border-radius: 14px; object-fit: cover; }

        .cover-hint strong { display: block; margin-bottom: 4px; font-size: .95rem; }
        .cover-hint span { color: var(--muted); font-size: .82rem; }

        .field { display: grid; gap: 8px; }
        .field span { color: var(--muted); font-size: .85rem; }

        .field input,
        .field textarea {
          width: 100%;
          border-radius: 14px;
          border: 1px solid var(--line-soft);
          background: rgba(255,255,255,.03);
          color: var(--text);
          padding: 14px 16px;
          outline: none;
          resize: vertical;
          transition: border-color .2s ease, background .2s ease;
        }

        .field input:focus,
        .field textarea:focus {
          border-color: var(--accent);
          background: rgba(255,255,255,.045);
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 4px;
        }

        .secondary-btn,
        .primary-btn {
          height: 44px;
          border-radius: 14px;
          padding: 0 16px;
          border: 0;
          cursor: pointer;
          transition: transform .2s ease, background .2s ease;
        }

        .secondary-btn {
          background: rgba(255,255,255,.04);
          color: var(--text);
          border: 1px solid var(--line-soft);
        }

        .secondary-btn:hover,
        .primary-btn:hover { transform: translateY(-1px); }

        .primary-btn {
          background: var(--accent);
          color: #fff;
          font-weight: 700;
        }

        .auth-modal { width: min(520px, 100%); padding: 20px; }

        .auth-top {
          display: flex;
          justify-content: space-between;
          align-items: start;
          gap: 14px;
          margin-bottom: 16px;
        }

        .auth-brand { display: flex; align-items: center; gap: 14px; min-width: 0; }

        .auth-brand-mark {
          width: 54px;
          height: 54px;
          border-radius: 16px;
          background: var(--panel-2);
          border: 1px solid var(--line-soft);
          overflow: hidden;
          display: grid;
          place-items: center;
          flex: 0 0 auto;
        }

        .auth-brand-mark img { width: 100%; height: 100%; object-fit: cover; display: block; }

        .auth-kicker {
          display: block;
          color: var(--muted);
          font-size: .72rem;
          letter-spacing: .18em;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .auth-brand h3 { margin: 0; font-size: 1.25rem; letter-spacing: -.03em; }
        .auth-brand p { margin: 6px 0 0; color: var(--muted); font-size: .9rem; }

        .auth-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          padding: 6px;
          border-radius: 16px;
          background: rgba(255,255,255,.03);
          border: 1px solid var(--line-soft);
          margin-bottom: 14px;
        }

        .auth-tabs button {
          border: 0;
          background: transparent;
          color: var(--muted);
          padding: 12px 10px;
          border-radius: 12px;
          cursor: pointer;
          transition: .2s ease;
        }

        .auth-tabs button.active {
          background: var(--accent-soft);
          color: var(--text);
          border: 1px solid rgba(139,92,246,.35);
        }

        .auth-field { display: grid; gap: 8px; }
        .auth-field span { color: var(--muted); font-size: .85rem; }

        .auth-input-wrap {
          background: rgba(255,255,255,.03);
          border: 1px solid var(--line-soft);
          border-radius: 14px;
          padding: 0 14px;
          transition: border-color .2s ease, background .2s ease;
        }

        .auth-input-wrap:focus-within {
          border-color: var(--accent);
          background: rgba(255,255,255,.045);
        }

        .auth-input-wrap input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--text);
          padding: 14px 0;
        }

        .auth-error {
          padding: 12px 14px;
          border-radius: 14px;
          background: rgba(255,255,255,.03);
          border: 1px solid var(--line-soft);
          color: #d9d9d9;
          font-size: .9rem;
        }

        /* ---------- PLAYER BAR ---------- */

        .player-bar {
          position: fixed;
          left: var(--rail-w);
          right: 0;
          bottom: 0;
          display: grid;
          grid-template-columns: 1.2fr 1.2fr 1fr;
          gap: 18px;
          align-items: center;
          padding: 14px 20px;
          background: rgba(16, 14, 22, 0.96);
          border-top: 1px solid var(--line-soft);
          transform: translateY(140%);
          opacity: 0;
          transition: transform .35s ease, opacity .35s ease;
          z-index: 1250;
        }

        .player-bar.open-bar {
          transform: translateY(0);
          opacity: 1;
          animation: pop .22s ease both;
        }

        .player-now { display: flex; align-items: center; gap: 14px; min-width: 0; }
        .player-now img {
          width: 56px;
          height: 56px;
          border-radius: 10px;
          object-fit: cover;
          flex: 0 0 auto;
        }

        .player-copy { min-width: 0; }
        .player-copy strong { display: block; margin-bottom: 4px; font-size: .92rem; }
        .player-copy span { display: block; color: var(--muted); font-size: .8rem; }

        .now-heart {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: 1px solid var(--line-soft);
          background: rgba(255,255,255,.04);
          color: var(--text);
          display: grid;
          place-items: center;
          cursor: pointer;
          flex: 0 0 auto;
          transition: transform .2s ease, background .2s ease;
        }

        .now-heart:hover { transform: scale(1.04); }
        .now-heart.active { background: var(--accent); }
        .now-heart svg { width: 17px; height: 17px; }

        .player-center { display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .player-controls { display: flex; align-items: center; gap: 10px; }

        .player-chip {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid var(--line-soft);
          background: rgba(255,255,255,.04);
          color: var(--text);
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: transform .2s ease, background .2s ease, border-color .2s ease;
        }

        .player-chip:hover { transform: scale(1.04); background: rgba(255,255,255,.06); border-color: rgba(139,92,246,.3); }
        .player-chip.active { background: var(--accent-soft); }
        .player-chip svg { width: 17px; height: 17px; }

        .player-play {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: 0;
          color: #fff;
          background: var(--accent);
          display: grid;
          place-items: center;
          cursor: pointer;
          box-shadow: 0 14px 28px rgba(139,92,246,.4);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .player-play:hover { transform: scale(1.03); }
        .player-play svg { width: 19px; height: 19px; }

        .player-progress {
          width: min(520px, 100%);
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .player-progress span {
          width: 40px;
          text-align: center;
          color: var(--muted);
          font-size: .76rem;
          flex: 0 0 auto;
        }

        .player-barline {
          flex: 1;
          height: 4px;
          border-radius: 999px;
          background: rgba(255,255,255,.1);
          overflow: hidden;
          cursor: pointer;
        }

        .player-barline i {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: var(--accent);
          transition: width .15s linear;
        }

        .player-right { display: flex; justify-content: flex-end; gap: 10px; align-items: center; }
        .vol { width: 110px; accent-color: var(--accent); }

        @media (max-width: 980px) {
          .quick-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(4, 1fr); }
          .topbar-inner { padding-left: calc(var(--rail-w) + 0px); grid-template-columns: auto 1fr auto; }
          .topbar-account-name { display: none; }
        }

        @media (max-width: 760px) {
          .content-shell { padding: 84px 14px 150px; }
          .scroll-row > * { flex-basis: 150px; }
          .player-bar { grid-template-columns: 1fr; gap: 10px; padding: 12px 14px; }
          .player-right, .player-now { justify-content: center; }
        }
      `}</style>

      <TopBar
        query={query}
        setQuery={setQuery}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        suggestions={suggestions}
        onPickSuggestion={handlePickSuggestion}
        scrolled={scrolled}
        page={page}
        setPage={setPage}
        account={account}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      <div className="rail-shell">
        <div
          className="rail-resize-handle"
          onMouseDown={startRailDrag}
          role="separator"
          aria-orientation="vertical"
          aria-label="Изменить ширину панели"
          title="Потяните, чтобы изменить ширину"
        />

        <div className="rail-logo">
          <img src="/img/logo2.png" alt="ARQIVE" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        </div>

        <div className="rail-group">
          <SidebarIconButton active={page === 'home'} icon={<Icon name="home" />} label="Главная" subtitle="Обзор и подборки" onClick={() => setPage('home')} />
          <SidebarIconButton active={page === 'library'} icon={<Icon name="library" />} label="Библиотека" subtitle="Твои сохранения" onClick={() => setPage('library')} />
        </div>

        <div className="rail-divider" />

        <div className="rail-group">
          <SidebarIconButton active={page === 'liked'} icon={<Icon name="heart" />} label="Лайкнутые" subtitle={`${likedIds.length} трека`} onClick={() => setPage('liked')} />
          <SidebarIconButton icon={<Icon name="plus" />} label="Создать плейлист" onClick={() => setShowPlaylistModal(true)} />
        </div>

        <div className="rail-playlists">
          {playlists.map((pl) => (
            <button
              key={pl.id}
              className="rail-pl-thumb"
              type="button"
              title={pl.name}
              onClick={() =>
                handlePickTrack({
                  id: pl.id,
                  title: pl.name,
                  artist: pl.description || 'Плейлист',
                  cover: pl.cover,
                  audio: TRACKS[0].audio,
                })
              }
            >
              <img src={pl.cover} alt={pl.name} />
              <span className="rail-pl-copy">
                <strong>{pl.name}</strong>
                <span>{pl.description || 'Плейлист'}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="rail-footer">
          <SidebarIconButton icon={<Icon name="settings" />} label="Настройки" subtitle="Пустая кнопка" onClick={() => setShowAuthModal(true)} />
        </div>
      </div>

      <div className="content-shell">
        {page === 'home' && (
          <>
            <button className="mood-banner" type="button" onClick={() => setShowMoodModal(true)}>
              <div className="mood-banner-copy">
                <span className="mood-banner-eyebrow">Подбор музыки</span>
                <strong>Подобрать музыку по настроению</strong>
                <span className="mood-banner-sub">Выбери настроение и язык — найдём подходящие треки</span>
              </div>
              <span className="mood-banner-icon" aria-hidden="true">
                <Icon name="music" />
              </span>
            </button>

            {quickTiles.length > 0 && (
              <div className="quick-grid">
                {quickTiles.map((tile) => (
                  <QuickTile
                    key={`${tile.kind}-${tile.id}`}
                    cover={tile.cover}
                    title={tile.title}
                    onPlay={() => handlePickTrack(tile.payload)}
                  />
                ))}
              </div>
            )}

            <div className="section-block">
              <div className="section-head">
                <h2>Лайкнутые</h2>
                <button className="show-all" type="button" onClick={() => setPage('liked')}>Показать все</button>
              </div>

              {likedTracks.length ? (
                <ScrollRow>
                  {likedTracks.map((track) => (
                    <TrackCard
                      key={track.id}
                      item={track}
                      liked={likedIds.includes(track.id)}
                      onPlay={handlePickTrack}
                      onToggleLike={toggleLikeTrack}
                    />
                  ))}
                </ScrollRow>
              ) : (
                <div className="empty-box">Пока нет лайкнутых треков.</div>
              )}
            </div>

            <div className="section-block">
              <div className="section-head">
                <h2>Плейлисты</h2>
                <button className="show-all" type="button" onClick={() => setPage('library')}>Показать все</button>
              </div>

              {playlists.length ? (
                <ScrollRow>
                  {playlists.map((playlist) => (
                    <PlaylistCard key={playlist.id} playlist={playlist} onPlay={handlePickTrack} />
                  ))}
                </ScrollRow>
              ) : (
                <div className="empty-box">Плейлистов пока нет. Нажми «+» на боковой панели.</div>
              )}
            </div>
          </>
        )}

        {page === 'liked' && (
          <div className="section-block">
            <div className="section-head">
              <h2>Лайкнутые</h2>
              <span>{likedTracks.length} трека</span>
            </div>

            {likedTracks.length ? (
              <div className="quick-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gridTemplateRows: 'auto', display: 'grid', gap: 14 }}>
                {likedTracks.map((track) => (
                  <TrackCard
                    key={track.id}
                    item={track}
                    liked={likedIds.includes(track.id)}
                    onPlay={handlePickTrack}
                    onToggleLike={toggleLikeTrack}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-box">Пока нет лайкнутых треков.</div>
            )}
          </div>
        )}

        {page === 'library' && (
          <>
            <div className="section-block">
              <div className="section-head">
                <h2>Библиотека</h2>
                <span>{playlists.length} плейлистов</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
                {playlists.length ? (
                  playlists.map((playlist) => (
                    <PlaylistCard key={playlist.id} playlist={playlist} onPlay={handlePickTrack} />
                  ))
                ) : (
                  <div className="empty-box">В библиотеке пока нет плейлистов.</div>
                )}
              </div>
            </div>

            <div className="section-block">
              <div className="section-head">
                <h2>Лайкнутые</h2>
                <span>{likedTracks.length} трека</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
                {likedTracks.length ? (
                  likedTracks.map((track) => (
                    <TrackCard
                      key={track.id}
                      item={track}
                      liked={likedIds.includes(track.id)}
                      onPlay={handlePickTrack}
                      onToggleLike={toggleLikeTrack}
                    />
                  ))
                ) : (
                  <div className="empty-box">Лайкнутых треков пока нет.</div>
                )}
              </div>
            </div>
          </>
        )}

        {playerOpen && (
          <PlayerBar
            current={currentTrack}
            playing={playing}
            onTogglePlay={() => setPlaying((v) => !v)}
            onPrevious={handlePrevious}
            onNext={handleNext}
            progress={progress}
            duration={duration}
            volume={volume}
            shuffle={shuffle}
            repeat={repeat}
            onSeek={handleSeek}
            onVolumeChange={setVolume}
            onToggleShuffle={() => setShuffle((v) => !v)}
            onToggleRepeat={() => setRepeat((v) => !v)}
            onToggleLike={toggleLikeCurrent}
            likedCurrent={likedCurrent}
            onClose={() => {
              setPlayerOpen(false);
              setPlaying(false);
            }}
          />
        )}
      </div>

      {showPlaylistModal && (
        <CreatePlaylistModal
          onClose={() => setShowPlaylistModal(false)}
          onSave={(playlist) => {
            setPlaylists((prev) => [playlist, ...prev]);
            setPage('library');
            setShowPlaylistModal(false);
          }}
        />
      )}

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} onLogin={handleLogin} />}

      {showMoodModal && (
        <MoodPickerPanel onClose={() => setShowMoodModal(false)} onPlay={handlePickTrack} />
      )}
    </div>
  );
}