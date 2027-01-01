const fs = require("fs");

const appPath = "src/App.tsx";
const cssPath = "src/style.css";
const htmlPath = "index.html";

let app = fs.readFileSync(appPath, "utf8");
let css = fs.readFileSync(cssPath, "utf8");
let html = fs.readFileSync(htmlPath, "utf8");

function replaceOnce(source, from, to, label) {
  const count = source.split(from).length - 1;
  if (count !== 1) {
    throw new Error(`${label}: ожидалось одно совпадение, найдено ${count}`);
  }
  return source.replace(from, to);
}

app = replaceOnce(
  app,
  '  ArrowRight, X, LoaderCircle, RefreshCw, Mic, MicOff, VideoOff',
  '  ArrowRight, X, LoaderCircle, RefreshCw, Mic, MicOff, VideoOff,\n  Download, ShieldCheck, MonitorSmartphone',
  "Импорты иконок"
);

app = replaceOnce(
  app,
  '  const [user, setUser] = useState<User | null>(null);',
  '  const [user, setUser] = useState<User | null>(null);\n  const [showAuth, setShowAuth] = useState(false);',
  "Состояние страницы"
);

const authStart = `  // Экран авторизации.
  if (!token) {
    return (`;

const landing = `  // Публичная стартовая страница NEXWI.
  if (!token && !showAuth) {
    return (
      <main className="nexwi-landing">
        <header className="nexwi-topbar">
          <a className="nexwi-brand" href="/" aria-label="NEXWI — главная">
            <span className="nexwi-brand-mark">N</span>
            <span>NEXWI</span>
          </a>
          <button className="nexwi-login-link" onClick={() => setShowAuth(true)}>
            Войти <ArrowRight size={16} />
          </button>
        </header>

        <section className="nexwi-hero">
          <div className="nexwi-eyebrow"><span /> NEXWI MESSENGER</div>
          <h1>Общение.<br /><span>Без лишнего.</span></h1>
          <p className="nexwi-lead">
            Сообщения, звонки и ваши контакты в одном пространстве.
            Быстрое и понятное общение на Android и в браузере.
          </p>

          <div className="nexwi-actions">
            <a
              className="nexwi-download"
              href="https://github.com/RevOx52/Nexwi-for-Android/releases/latest/download/app-release.apk"
            >
              <Download size={19} />
              <span>
                <strong>Скачать для Android</strong>
                <small>APK · последняя версия</small>
              </span>
            </a>

            <button className="nexwi-web" onClick={() => setShowAuth(true)}>
              Открыть веб-версию <ArrowRight size={17} />
            </button>
          </div>

          <div className="nexwi-platform-note">
            <ShieldCheck size={15} />
            Единый интерфейс для повседневного общения
          </div>
        </section>

        <section className="nexwi-features" aria-label="Возможности NEXWI">
          <article className="nexwi-feature">
            <div className="nexwi-feature-icon"><MessageCircle size={21} /></div>
            <h2>Сообщения</h2>
            <p>Личные диалоги и удобная история переписки.</p>
          </article>

          <article className="nexwi-feature">
            <div className="nexwi-feature-icon"><Phone size={21} /></div>
            <h2>Звонки</h2>
            <p>Голосовая и видеосвязь прямо в мессенджере.</p>
          </article>

          <article className="nexwi-feature">
            <div className="nexwi-feature-icon"><MonitorSmartphone size={21} /></div>
            <h2>Ваши устройства</h2>
            <p>Используйте NEXWI на Android и в браузере.</p>
          </article>
        </section>

        <footer className="nexwi-footer">
          <span>NEXWI INDUSTRIES</span>
          <span>NEXWI Messenger</span>
        </footer>
      </main>
    );
  }

  // Экран авторизации.
  if (!token) {
    return (`;

app = replaceOnce(app, authStart, landing, "Стартовая страница");

const oldFooter = `          <div className="auth-footer">
            Защищённое подключение RevOx
          </div>`;

const newFooter = `          <div className="auth-footer">
            Защищённое подключение NEXWI
            {authStep === "email" && (
              <button
                type="button"
                className="text-button nexwi-back-home"
                onClick={() => {
                  setError("");
                  setNotice("");
                  setShowAuth(false);
                }}
              >
                Вернуться на главную
              </button>
            )}
          </div>`;

app = replaceOnce(app, oldFooter, newFooter, "Подвал авторизации");

const landingCss = `

/* NEXWI public landing */
.nexwi-landing {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #202226;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(210,214,220,.42), transparent 44%),
    #f5f6f8;
}

.nexwi-topbar {
  width: min(1120px, calc(100% - 48px));
  min-height: 82px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(32,34,38,.08);
}

.nexwi-brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: #202226;
  text-decoration: none;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -.8px;
}

.nexwi-brand-mark {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: #fff;
  background: linear-gradient(145deg,#42464d,#17191d);
  box-shadow: 0 5px 16px rgba(20,22,26,.17);
  font-size: 18px;
}

.nexwi-login-link,
.nexwi-web {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 43px;
  padding: 0 17px;
  border: 1px solid #dfe1e5;
  border-radius: 12px;
  color: #26292e;
  background: rgba(255,255,255,.72);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: .18s ease;
}

.nexwi-login-link:hover,
.nexwi-web:hover {
  background: #fff;
  transform: translateY(-1px);
}

.nexwi-hero {
  width: min(850px, calc(100% - 40px));
  margin: 0 auto;
  padding: clamp(76px, 12vh, 132px) 0 74px;
  text-align: center;
}

.nexwi-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 8px 12px;
  border: 1px solid #e1e3e7;
  border-radius: 999px;
  color: #626770;
  background: rgba(255,255,255,.66);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.8px;
}

.nexwi-eyebrow span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #555b64;
  box-shadow: 0 0 0 4px rgba(85,91,100,.10);
}

.nexwi-hero h1 {
  margin: 25px 0 17px;
  color: #17191d;
  font-size: clamp(48px, 8vw, 82px);
  line-height: .99;
  letter-spacing: -5px;
  font-weight: 800;
}

.nexwi-hero h1 span { color: #777d86; }

.nexwi-lead {
  max-width: 560px;
  margin: 0 auto;
  color: #737984;
  font-size: 16px;
  line-height: 1.75;
}

.nexwi-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}

.nexwi-download {
  min-height: 58px;
  display: inline-flex;
  align-items: center;
  gap: 13px;
  padding: 0 20px;
  border: 1px solid #24272c;
  border-radius: 14px;
  color: #fff;
  background: #24272c;
  text-decoration: none;
  box-shadow: 0 8px 22px rgba(25,28,34,.13);
  transition: .18s ease;
}

.nexwi-download:hover {
  background: #3a3e45;
  transform: translateY(-2px);
}

.nexwi-download span {
  display: grid;
  gap: 3px;
  text-align: left;
}

.nexwi-download strong { font-size: 13px; }
.nexwi-download small { color: #c1c5cb; font-size: 10px; }
.nexwi-web { min-height: 58px; padding: 0 21px; border-radius: 14px; }

.nexwi-platform-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 22px;
  color: #858b94;
  font-size: 11px;
}

.nexwi-features {
  width: min(1000px, calc(100% - 48px));
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding: 0 0 74px;
}

.nexwi-feature {
  padding: 23px;
  border: 1px solid rgba(35,38,44,.09);
  border-radius: 18px;
  background: rgba(255,255,255,.66);
  box-shadow: 0 8px 28px rgba(25,28,34,.035);
}

.nexwi-feature-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border: 1px solid #e4e6e9;
  border-radius: 13px;
  color: #454a52;
  background: #f7f8f9;
}

.nexwi-feature h2 {
  margin: 17px 0 7px;
  color: #24272c;
  font-size: 15px;
}

.nexwi-feature p {
  margin: 0;
  color: #777d86;
  font-size: 12px;
  line-height: 1.65;
}

.nexwi-footer {
  width: min(1120px, calc(100% - 48px));
  min-height: 65px;
  margin: auto auto 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid rgba(32,34,38,.08);
  color: #9298a1;
  font-size: 10px;
  letter-spacing: .8px;
}

.nexwi-back-home {
  display: block;
  margin: 8px auto 0;
}

@media (max-width: 650px) {
  .nexwi-topbar {
    width: calc(100% - 32px);
    min-height: 70px;
  }

  .nexwi-hero { padding: 76px 0 58px; }
  .nexwi-hero h1 { letter-spacing: -3px; }
  .nexwi-lead { font-size: 14px; }
  .nexwi-actions { flex-direction: column; align-items: stretch; }

  .nexwi-download,
  .nexwi-web {
    width: 100%;
    justify-content: center;
  }

  .nexwi-features {
    width: calc(100% - 32px);
    grid-template-columns: 1fr;
    gap: 10px;
    padding-bottom: 45px;
  }

  .nexwi-feature { padding: 19px; }

  .nexwi-footer {
    width: calc(100% - 32px);
    min-height: 58px;
    font-size: 9px;
  }
}
`;

if (css.includes("/* NEXWI public landing */")) {
  throw new Error("Стили NEXWI уже добавлены — повторное применение отменено");
}
css += landingCss;

html = replaceOnce(
  html,
  '<meta name="theme-color" content="#101014" />',
  '<meta name="theme-color" content="#f5f6f8" />',
  "Цвет браузера"
);

html = replaceOnce(
  html,
  "<title>RevOx — Messenger</title>",
  "<title>NEXWI — Messenger</title>",
  "Название страницы"
);

fs.writeFileSync(appPath, app);
fs.writeFileSync(cssPath, css);
fs.writeFileSync(htmlPath, html);

console.log("NEXWI landing patch applied.");
