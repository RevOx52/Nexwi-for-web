const fs = require("fs");

const appPath = "src/App.tsx";
const cssPath = "src/style.css";
const htmlPath = "index.html";

let app = fs.readFileSync(appPath, "utf8");
let css = fs.readFileSync(cssPath, "utf8");
let html = fs.readFileSync(htmlPath, "utf8");

const changes = [];

function replace(source, oldText, newText, name) {
  const count = source.split(oldText).length - 1;
  if (count !== 1) throw new Error(
    `${name}: ожидалось одно совпадение, найдено ${count}. Файлы не записаны.`
  );
  changes.push(name);
  return source.replace(oldText, newText);
}

// Icons
app = replace(
  app,
  "  ArrowRight, X, LoaderCircle, RefreshCw, Mic, MicOff, VideoOff",
  "  ArrowRight, X, LoaderCircle, RefreshCw, Mic, MicOff, VideoOff,\n  Download, Globe, Sun, Moon",
  "Иконки"
);

// Session description parser
const sessionHelper = `
function describeSession(session: DeviceSession) {
  const ua = session.user_agent || "";
  let browser = "Браузер";
  let os = "Неизвестная система";
  let model = "";

  if (/Edg\\\\//i.test(ua)) browser = "Microsoft Edge";
  else if (/OPR\\\\//i.test(ua)) browser = "Opera";
  else if (/Firefox\\\\//i.test(ua)) browser = "Firefox";
  else if (/Chrome\\\\//i.test(ua)) browser = "Google Chrome";
  else if (/Safari\\\\//i.test(ua)) browser = "Safari";

  const android = ua.match(/Android[ \\\\/]([0-9.]+)/i);
  const androidModel = ua.match(/;\\\\s*([^;)]+?)\\\\s+Build\\\\//i);

  if (android) {
    os = "Android " + android[1];
    if (androidModel) model = androidModel[1].trim();
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    os = "iOS";
    model = /iPad/i.test(ua) ? "iPad" : "iPhone";
  } else if (/Windows NT/i.test(ua)) {
    os = "Windows";
  } else if (/Mac OS X/i.test(ua)) {
    os = "macOS";
  } else if (/Linux/i.test(ua)) {
    os = "Linux";
  }

  return {
    title: browser + " · " + os,
    subtitle: model || "Веб-сеанс"
  };
}

`;

app = replace(
  app,
  "function MediaPreview({ media, token }: { media: Media; token: string }) {",
  sessionHelper + "function MediaPreview({ media, token }: { media: Media; token: string }) {",
  "Парсер сеансов"
);

// Landing page
const landing = `
function NexwiLanding({ onLogin }: { onLogin: () => void }) {
  return (
    <main className="nexwi-landing">
      <header className="landing-top">
        <div className="landing-brand">
          <span className="landing-mark">N</span>
          <span>NEXWI</span>
        </div>
        <span className="landing-caption">MESSENGER</span>
      </header>

      <section className="landing-main">
        <div className="landing-kicker">
          <span className="landing-status-dot" />
          СОВРЕМЕННОЕ ОБЩЕНИЕ
        </div>

        <div className="landing-symbol">N</div>

        <h1>
          Всё общение.<br />
          <span>В одном месте.</span>
        </h1>

        <p className="landing-copy">
          NEXWI — мессенджер для личного и группового общения.
          Отправляй сообщения, фотографии и голосовые записи,
          звони и оставайся на связи с близкими.
        </p>

        <div className="landing-buttons">
          <a
            className="landing-action primary"
            href="https://github.com/RevOx52/Nexwi-for-Android/releases/latest"
            target="_blank"
            rel="noreferrer"
          >
            <Download size={18} />
            Скачать для Android
          </a>
          <button className="landing-action secondary" onClick={onLogin}>
            <Globe size={18} />
            Открыть веб-версию
          </button>
        </div>

        <div className="landing-platforms">
          Android <span /> Web <span /> Один аккаунт
        </div>
      </section>

      <section className="landing-grid">
        <article>
          <MessageCircle size={21} />
          <strong>Сообщения</strong>
          <p>Личные диалоги и групповые беседы.</p>
        </article>
        <article>
          <Paperclip size={21} />
          <strong>Медиа</strong>
          <p>Фотографии, видео и голосовые записи.</p>
        </article>
        <article>
          <Phone size={21} />
          <strong>Звонки</strong>
          <p>Аудио- и видеосвязь.</p>
        </article>
      </section>

      <footer className="landing-bottom">NEXWI INDUSTRIES</footer>
    </main>
  );
}

`;

app = replace(
  app,
  "export default function App() {",
  landing + "export default function App() {",
  "Стартовая страница"
);

// Theme and session state
app = replace(
  app,
  "  const [user, setUser] = useState<User | null>(null);",
  \`  const [user, setUser] = useState<User | null>(null);
  const [sessionChecking, setSessionChecking] = useState(
    () => Boolean(localStorage.getItem("revox_token"))
  );
  const [showAuth, setShowAuth] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(
    () => localStorage.getItem("nexwi_theme") === "light" ? "light" : "dark"
  );\`,
  "Состояние темы и сессии"
);

// Theme effect
app = replace(
  app,
  "  useEffect(() => {\\n    if (!chatMenuOpen) return;",
  \`  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("nexwi_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!chatMenuOpen) return;\`,
  "Сохранение темы"
);

// Save session
app = replace(
  app,
  '    localStorage.setItem("revox_token", newToken);\\n    setToken(newToken);\\n    setUser(newUser);\\n    setError("");',
  \`    localStorage.setItem("revox_token", newToken);
    setToken(newToken);
    setUser(newUser);
    setSessionChecking(true);
    setShowAuth(false);
    setError("");\`,
  "Сохранение сессии"
);

// Logout
app = replace(
  app,
  '    localStorage.removeItem("revox_token");\\n    setToken("");\\n    setUser(null);',
  \`    localStorage.removeItem("revox_token");
    setToken("");
    setUser(null);
    setSessionChecking(false);
    setShowAuth(false);\`,
  "Выход"
);

// Session initialization
const oldInit = \`  // Проверка сохранённой сессии и загрузка профиля.
  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function initialize() {
      try {
        const result = await request<{
          success: boolean;
          user: User;
        }>("/api/user/me", token);

        if (cancelled) return;

        setUser(result.user);
        await loadChats(token);
      } catch {
        if (!cancelled) logout();
      }
    }

    initialize();

    return () => {
      cancelled = true;
    };
  }, [token]);\`;

const newInit = \`  // Проверка сессии перед открытием основного интерфейса.
  useEffect(() => {
    if (!token) {
      setSessionChecking(false);
      return;
    }

    let cancelled = false;

    async function initialize() {
      try {
        const result = await request<{
          success: boolean;
          user: User;
        }>("/api/user/me", token);

        if (cancelled) return;

        setUser(result.user);
        await loadChats(token);
      } catch {
        if (!cancelled) logout();
      } finally {
        if (!cancelled) setSessionChecking(false);
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [token]);\`;

app = replace(app, oldInit, newInit, "Проверка сессии");

// Landing routing and session loader
app = replace(
  app,
  "  // Экран авторизации.\\n  if (!token) {",
  \`  // Не показываем приложение до ответа сервера.
  if (token && sessionChecking) {
    return (
      <main className="session-check-screen">
        <div className="landing-mark">N</div>
        <strong>NEXWI</strong>
        <span>Проверяем сессию...</span>
      </main>
    );
  }

  // Главная страница для гостей.
  if (!token && !showAuth) {
    return <NexwiLanding onLogin={() => setShowAuth(true)} />;
  }

  // Экран авторизации.
  if (!token) {\`,
  "Маршрутизация"
);

// Back to landing
app = replace(
  app,
  '        <div className="auth-card">\\n',
  \`        <div className="auth-card">
          <button
            type="button"
            className="text-button auth-home-button"
            onClick={() => {
              setShowAuth(false);
              setError("");
              setNotice("");
            }}
          >
            <ArrowLeft size={15} /> На главную
          </button>
\`,
  "Кнопка возврата"
);

// Footer branding
app = replace(
  app,
  "Защищённое подключение RevOx",
  "Защищённое подключение NEXWI",
  "Брендинг авторизации"
);

// Theme selector in settings
app = replace(
  app,
  '<div className="settings-section-title">Внешний вид и чаты</div>',
  \`<div className="settings-section-title">Внешний вид и чаты</div>
            <div className="settings-item">
              <div>
                <strong>Оформление</strong>
                <span>{theme === "dark" ? "Тёмная тема" : "Светлая тема"}</span>
              </div>
              <button
                type="button"
                className="theme-switch"
                onClick={() => setTheme(value => value === "dark" ? "light" : "dark")}
                aria-label="Переключить тему"
              >
                {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
                {theme === "dark" ? "Тёмная" : "Светлая"}
              </button>
            </div>\`,
  "Переключатель темы"
);

// Replace raw user-agent display
app = replace(
  app,
  \`                        <strong>{session.device_name || "Устройство"}</strong>
                        <span style={{ overflowWrap: "anywhere" }}>
                          {session.user_agent || "Информация об устройстве недоступна"}
                        </span>\`,
  \`                        <strong>{describeSession(session).title}</strong>
                        <span>{describeSession(session).subtitle}</span>\`,
  "Читаемое описание сеансов"
);

// Change app branding in settings
app = app.replaceAll("RevOx API", "NEXWI API");

// Landing and theme CSS
css += \`

/* NEXWI / Telegram-inspired interface */
:root {
  --nexwi-accent: #3390ec;
  --nexwi-radius: 14px;
}

button, a, .chat-item, .nav-item {
  transition: background-color .16s ease, border-color .16s ease,
    color .16s ease, transform .16s ease;
}

.sidebar {
  border-right-width: 1px;
}

.chat-item, .contact-item {
  border-radius: 13px;
  padding-top: 10px;
  padding-bottom: 10px;
}

.chat-item.active {
  background: color-mix(in srgb, var(--nexwi-accent) 15%, transparent);
  border-color: color-mix(in srgb, var(--nexwi-accent) 35%, transparent);
}

.nav-item.selected {
  color: var(--nexwi-accent);
  background: color-mix(in srgb, var(--nexwi-accent) 13%, transparent);
}

.send-button, .primary-button {
  background: var(--nexwi-accent);
  color: white;
}

.send-button:not(:disabled):hover,
.primary-button:not(:disabled):hover {
  background: #2382df;
}

.message-row.mine .message-bubble {
  background: #3390ec;
  border-color: #3390ec;
  color: #fff;
}

.message-row.mine .message-meta {
  color: #e4f1ff;
}

.theme-switch {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 38px;
  padding: 0 13px;
  border: 1px solid var(--border);
  border-radius: 11px;
  background: transparent;
  cursor: pointer;
  font-size: 12px;
}

.nexwi-landing {
  min-height: 100dvh;
  padding: 24px clamp(18px, 6vw, 82px) 20px;
  overflow: hidden;
  color: #f5f7fa;
  background: #101114;
}

.landing-top {
  width: min(1120px, 100%);
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.landing-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: .16em;
}

.landing-mark, .landing-symbol {
  display: grid;
  place-items: center;
  color: #fff;
  background: var(--nexwi-accent);
  font-weight: 800;
}

.landing-mark {
  width: 36px;
  height: 36px;
  border-radius: 11px;
}

.landing-caption, .landing-kicker, .landing-platforms,
.landing-bottom {
  color: #9299a5;
  font-size: 10px;
  letter-spacing: .14em;
}

.landing-main {
  width: min(760px, 100%);
  margin: clamp(55px, 9vh, 95px) auto 0;
  text-align: center;
}

.landing-kicker {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.landing-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #3390ec;
}

.landing-symbol {
  width: 76px;
  height: 76px;
  margin: 25px auto;
  border-radius: 23px;
  font-size: 38px;
  box-shadow: 0 12px 45px #3390ec40;
}

.landing-main h1 {
  margin: 0;
  font-size: clamp(42px, 7vw, 74px);
  line-height: 1.06;
  letter-spacing: -.055em;
}

.landing-main h1 span {
  color: #9ca5b2;
}

.landing-copy {
  max-width: 550px;
  margin: 23px auto;
  color: #aab1bd;
  font-size: 14px;
  line-height: 1.8;
}

.landing-buttons {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 29px;
}

.landing-action {
  min-height: 49px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 20px;
  border-radius: 13px;
  border: 1px solid transparent;
  text-decoration: none;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
}

.landing-action.primary {
  background: var(--nexwi-accent);
  color: white;
}

.landing-action.secondary {
  background: #ffffff0b;
  border-color: #ffffff24;
  color: white;
}

.landing-action:hover {
  transform: translateY(-2px);
}

.landing-platforms {
  margin-top: 19px;
  letter-spacing: .05em;
}

.landing-platforms span {
  display: inline-block;
  width: 4px;
  height: 4px;
  margin: 0 9px 2px;
  border-radius: 50%;
  background: #6d7683;
}

.landing-grid {
  width: min(900px, 100%);
  margin: 72px auto 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 13px;
}

.landing-grid article {
  min-height: 135px;
  padding: 21px;
  border: 1px solid #ffffff19;
  border-radius: 17px;
  background: #ffffff08;
}

.landing-grid article > svg {
  color: var(--nexwi-accent);
  margin-bottom: 13px;
}

.landing-grid strong {
  display: block;
  font-size: 14px;
}

.landing-grid p {
  margin: 8px 0 0;
  color: #9ba3af;
  font-size: 12px;
  line-height: 1.6;
}

.landing-bottom {
  margin: 33px auto 0;
  text-align: center;
}

.session-check-screen {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 13px;
  color: #fff;
  background: #101114;
}

.session-check-screen .landing-mark {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  font-size: 24px;
}

.session-check-screen span {
  color: #a1a8b3;
  font-size: 12px;
}

.auth-home-button {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: -12px 0 16px -8px;
}

html[data-theme="light"] {
  color: #111;
  background: #fff;
  --panel: #fff;
  --panel-2: #fff;
  --border: #e4e6eb;
  --muted: #111;
}

html[data-theme="light"] body,
html[data-theme="light"] .app-shell,
html[data-theme="light"] .sidebar,
html[data-theme="light"] .conversation,
html[data-theme="light"] .conversation-header,
html[data-theme="light"] .welcome-screen,
html[data-theme="light"] .profile-panel,
html[data-theme="light"] .settings-panel,
html[data-theme="light"] .settings-item,
html[data-theme="light"] .search-box,
html[data-theme="light"] .composer,
html[data-theme="light"] .auth-page,
html[data-theme="light"] .auth-card {
  background: #fff;
  color: #111;
}

html[data-theme="light"] .search-box input,
html[data-theme="light"] .composer input,
html[data-theme="light"] .auth-form input {
  color: #111;
  background: #fff;
}

html[data-theme="light"] .auth-card,
html[data-theme="light"] .settings-item,
html[data-theme="light"] .search-box,
html[data-theme="light"] .composer {
  border-color: #e2e5e9;
}

html[data-theme="light"] .chat-item:hover,
html[data-theme="light"] .contact-item:hover,
html[data-theme="light"] .nav-item:hover {
  background: #f1f3f5;
  color: #111;
}

html[data-theme="light"] .chat-item.active,
html[data-theme="light"] .nav-item.selected {
  background: #e8f3ff;
  color: #1677d2;
  border-color: #c9e2fb;
}

html[data-theme="light"] .message-bubble {
  background: #f1f3f5;
  color: #111;
  border-color: #e4e6eb;
}

html[data-theme="light"] .message-row.mine .message-bubble {
  background: #3390ec;
  border-color: #3390ec;
  color: #fff;
}

html[data-theme="light"] .message-row.mine .message-meta {
  color: #eaf4ff;
}

html[data-theme="light"] .chat-info strong,
html[data-theme="light"] .contact-info strong,
html[data-theme="light"] .account strong,
html[data-theme="light"] .header-person strong,
html[data-theme="light"] .settings-item strong,
html[data-theme="light"] .settings-profile-info strong,
html[data-theme="light"] .welcome-screen h2,
html[data-theme="light"] .profile-panel h2,
html[data-theme="light"] .empty-state strong {
  color: #111;
}

html[data-theme="light"] .chat-bottom span,
html[data-theme="light"] .contact-info span,
html[data-theme="light"] .account span,
html[data-theme="light"] .header-person span,
html[data-theme="light"] .settings-item span,
html[data-theme="light"] .welcome-screen p,
html[data-theme="light"] .profile-panel p,
html[data-theme="light"] .profile-panel span,
html[data-theme="light"] .empty-state {
  color: #111;
}

html[data-theme="light"] .icon-button,
html[data-theme="light"] .nav-item {
  color: #111;
}

html[data-theme="light"] .icon-button:hover {
  background: #edf0f3;
  color: #111;
}

html[data-theme="light"] .auth-form input {
  border-color: #dfe3e8;
}

html[data-theme="light"] .auth-form label,
html[data-theme="light"] .auth-card h1,
html[data-theme="light"] .auth-footer {
  color: #111;
}

html[data-theme="light"] .auth-description,
html[data-theme="light"] .text-button {
  color: #111;
}

html[data-theme="light"] .nexwi-landing {
  color: #111;
  background: #fff;
}

html[data-theme="light"] .landing-main h1,
html[data-theme="light"] .landing-brand,
html[data-theme="light"] .landing-grid strong {
  color: #111;
}

html[data-theme="light"] .landing-main h1 span,
html[data-theme="light"] .landing-copy,
html[data-theme="light"] .landing-grid p,
html[data-theme="light"] .landing-caption,
html[data-theme="light"] .landing-kicker,
html[data-theme="light"] .landing-platforms,
html[data-theme="light"] .landing-bottom {
  color: #111;
}

html[data-theme="light"] .landing-grid article {
  background: #fff;
  border-color: #e4e6eb;
}

html[data-theme="light"] .landing-action.secondary {
  background: #fff;
  border-color: #dfe3e8;
  color: #111;
}

html[data-theme="light"] .session-check-screen {
  color: #111;
  background: #fff;
}

html[data-theme="light"] .session-check-screen span {
  color: #111;
}

@media (max-width: 640px) {
  .landing-main { margin-top: 55px; }
  .landing-buttons { flex-direction: column; }
  .landing-action { width: 100%; }
  .landing-grid {
    grid-template-columns: 1fr;
    margin-top: 48px;
  }
  .landing-grid article { min-height: auto; }
}
\`;

html = replace(
  html,
  "<title>RevOx — Messenger</title>",
  "<title>NEXWI — Messenger</title>",
  "Заголовок страницы"
);

html = html.replace(
  'content="#101014"',
  'content="#101114"'
);

// All replacements are validated before any file is written.
fs.writeFileSync(appPath, app);
fs.writeFileSync(cssPath, css);
fs.writeFileSync(htmlPath, html);

console.log("Applied:", changes.join(", "));
console.log("NEXWI web patch completed.");
