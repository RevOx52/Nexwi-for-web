const fs = require("fs");

const appPath = "src/App.tsx";
const cssPath = "src/style.css";

let app = fs.readFileSync(appPath, "utf8");
let css = fs.readFileSync(cssPath, "utf8");

function replaceOnce(source, oldText, newText, label) {
  const count = source.split(oldText).length - 1;
  if (count !== 1) {
    throw new Error(`${label}: ожидалось одно совпадение, найдено ${count}`);
  }
  return source.replace(oldText, newText);
}

// 1. Этапы авторизации и состояния.
app = replaceOnce(
  app,
  'const [authStep, setAuthStep] = useState<"email" | "code" | "profile">(\n    "email"\n  );',
  'const [authStep, setAuthStep] = useState<"email" | "code" | "password" | "profile">("email");',
  "authStep"
);

app = replaceOnce(
  app,
  '  const [code, setCode] = useState("");\n  const [firstName, setFirstName] = useState("");\n  const [lastName, setLastName] = useState("");\n  const [username, setUsername] = useState("");',
  '  const [code, setCode] = useState("");\n  const [password, setPassword] = useState("");\n  const [passwordMode, setPasswordMode] = useState<"login" | "create">("create");\n  const [firstName, setFirstName] = useState("");\n  const [lastName, setLastName] = useState("");',
  "auth state"
);

// 2. Проверка кода теперь соответствует реальному ответу backend.
const oldVerify = `  async function verifyCode(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const result = await request<{
        success: boolean;
        exists: boolean;
        needsRegistration?: boolean;
        token?: string;
        user?: User;
      }>("/api/auth/verify", undefined, {
        email: email.trim(),
        code: code.trim()
      });

      if (result.exists && result.token && result.user) {
        saveSession(result.token, result.user);
      } else if (result.needsRegistration) {
        setAuthStep("profile");
        setNotice("Email подтверждён. Теперь создайте профиль.");
      } else {
        setError("Не удалось подтвердить email.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка проверки кода.");
    } finally {
      setLoading(false);
    }
  }`;

const newVerify = `  async function verifyCode(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const result = await request<{
        success: boolean;
        exists: boolean;
        hasPassword: boolean;
        needsPassword: boolean;
        needsProfile: boolean;
      }>("/api/auth/verify", undefined, {
        email: email.trim().toLowerCase(),
        code: code.trim()
      });

      if (!result.success) {
        throw new Error("Не удалось подтвердить email.");
      }

      setPassword("");
      setPasswordMode(result.hasPassword ? "login" : "create");
      setAuthStep("password");
      setNotice(
        result.hasPassword
          ? "Email подтверждён. Введите пароль аккаунта."
          : "Email подтверждён. Теперь создайте пароль."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка проверки кода.");
    } finally {
      setLoading(false);
    }
  }`;

app = replaceOnce(app, oldVerify, newVerify, "verifyCode");

// 3. Новый этап установки пароля / входа.
const passwordFunction = `  async function submitPassword(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (password.length < 8) {
      setError("Пароль должен содержать минимум 8 символов.");
      return;
    }

    setLoading(true);

    try {
      if (passwordMode === "login") {
        const result = await request<{
          success: boolean;
          token: string;
          user: User;
        }>("/api/auth/login", undefined, {
          email: email.trim().toLowerCase(),
          password
        });

        saveSession(result.token, result.user);
        return;
      }

      const result = await request<{
        success: boolean;
        needsProfile: boolean;
        token?: string;
        user?: User;
      }>("/api/auth/set-password", undefined, {
        email: email.trim().toLowerCase(),
        password
      });

      if (result.needsProfile) {
        setAuthStep("profile");
        setNotice("Пароль создан. Заполните данные профиля.");
        return;
      }

      if (result.token && result.user) {
        saveSession(result.token, result.user);
        return;
      }

      throw new Error("Сервер не завершил установку пароля.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось обработать пароль.");
    } finally {
      setLoading(false);
    }
  }

`;

app = replaceOnce(
  app,
  "  async function completeRegistration(e: FormEvent) {",
  passwordFunction + "  async function completeRegistration(e: FormEvent) {",
  "insert password handler"
);

// 4. Backend принимает firstName и lastName, username не отправляем.
app = replaceOnce(
  app,
  `        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim()
`,
  `        email: email.trim().toLowerCase(),
        firstName: firstName.trim(),
        lastName: lastName.trim()
`,
  "registration payload"
);

// 5. Заголовок и описание авторизации.
app = replaceOnce(
  app,
  `            {authStep === "email" ? "Добро пожаловать" :
              authStep === "code" ? "Проверьте почту" :
                "Создайте профиль"}`,
  `            {authStep === "email" ? "Вход в NEXWI" :
              authStep === "code" ? "Подтвердите email" :
                authStep === "password"
                  ? (passwordMode === "login" ? "Введите пароль" : "Создайте пароль")
                  : "Ваш профиль"}`,
  "auth title"
);

app = replaceOnce(
  app,
  `            {authStep === "email"
              ? "Введите email, чтобы войти или зарегистрироваться."
              : authStep === "code"
                ? \`Мы отправили код подтверждения на \${email}.\`
                : "Осталось заполнить несколько данных."}`,
  `            {authStep === "email"
              ? "Введите email для входа или создания аккаунта."
              : authStep === "code"
                ? \`Код отправлен на \${email}.\`
                : authStep === "password"
                  ? (passwordMode === "login"
                    ? "Введите пароль, чтобы войти в аккаунт."
                    : "Придумайте пароль длиной не менее 8 символов.")
                  : "Укажите имя, которое увидят ваши собеседники."}`,
  "auth description"
);

// 6. Экран пароля.
const passwordScreen = `          {authStep === "password" && (
            <form onSubmit={submitPassword} className="auth-form">
              <label>{passwordMode === "login" ? "Пароль аккаунта" : "Новый пароль"}</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Минимум 8 символов"
                autoComplete={passwordMode === "login" ? "current-password" : "new-password"}
                minLength={8}
                maxLength={200}
                required
              />
              <button className="primary-button" disabled={loading || password.length < 8}>
                {loading
                  ? <LoaderCircle className="spin" />
                  : <>{passwordMode === "login" ? "Войти" : "Создать пароль"} <ArrowRight size={17} /></>}
              </button>
              {passwordMode === "login" && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setPasswordMode("create");
                    setPassword("");
                    setError("");
                    setNotice("Можно установить новый пароль для этого аккаунта.");
                  }}
                >
                  Установить новый пароль
                </button>
              )}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setAuthStep("email");
                  setPassword("");
                  setCode("");
                  setError("");
                  setNotice("");
                }}
              >
                Начать заново
              </button>
            </form>
          )}

`;

app = replaceOnce(
  app,
  `          {authStep === "profile" && (`,
  passwordScreen + `          {authStep === "profile" && (`,
  "password screen"
);

// 7. Удаляем поле username, которого backend не сохраняет.
const usernameField = `              <label>Имя пользователя</label>
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="username"
                maxLength={40}
              />
`;
app = replaceOnce(app, usernameField, "", "username field");

// 8. Состояние восстановления сессии — не показываем пустой Messenger до проверки токена.
app = replaceOnce(
  app,
  `  const [showAuth, setShowAuth] = useState(false);`,
  `  const [showAuth, setShowAuth] = useState(false);
  const [sessionChecking, setSessionChecking] = useState(
    () => Boolean(localStorage.getItem("revox_token"))
  );`,
  "session checking state"
);

app = replaceOnce(
  app,
  `        setUser(result.user);
        await loadChats(token);
      } catch {
        if (!cancelled) logout();
      }
`,
  `        setUser(result.user);
        await loadChats(token);
      } catch {
        if (!cancelled) logout();
      } finally {
        if (!cancelled) setSessionChecking(false);
      }
`,
  "session bootstrap"
);

app = replaceOnce(
  app,
  `  // Публичная стартовая страница NEXWI.
  if (!token && !showAuth) {`,
  `  // Пока проверяем сохранённую сессию, не показываем пустой интерфейс.
  if (token && sessionChecking) {
    return (
      <main className="nexwi-session-loading">
        <div className="nexwi-session-mark">N</div>
        <div className="nexwi-session-spinner" />
        <p>Подключаем NEXWI…</p>
      </main>
    );
  }

  // Публичная стартовая страница NEXWI.
  if (!token && !showAuth) {`,
  "session loading screen"
);

// 9. При выходе сбрасываем пароль и этап.
app = replaceOnce(
  app,
  `    setAuthStep("email");
    setEmail("");
    setCode("");`,
  `    setAuthStep("email");
    setEmail("");
    setCode("");
    setPassword("");
    setPasswordMode("create");
    setSessionChecking(false);`,
  "logout reset"
);

// 10. Чуть более удобный ввод кода и переход назад.
app = replaceOnce(
  app,
  `                value={code}
                onChange={e => setCode(e.target.value.replace(/\\D/g, "").slice(0, 6))}`,
  `                value={code}
                onChange={e => setCode(e.target.value.replace(/\\D/g, "").slice(0, 6))}`,
  "code input"
);

// Дополнительные стили NEXWI Auth.
css += `

/* NEXWI AUTH — compact Telegram Web-inspired layout */
.auth-page {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 28px 18px;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(120,130,145,.10), transparent 48%),
    #f4f5f7;
  color: #17191d;
}

.auth-card {
  width: min(100%, 410px);
  padding: 38px 34px 28px;
  border: 1px solid rgba(25,30,38,.08);
  border-radius: 22px;
  background: rgba(255,255,255,.96);
  box-shadow: 0 18px 60px rgba(20,25,35,.09);
  color: #17191d;
  animation: nexwi-auth-enter .24s ease both;
}

.auth-symbol {
  width: 58px;
  height: 58px;
  margin: 0 auto 23px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: #202329;
  color: #fff;
}

.auth-card h1 {
  color: #17191d;
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -.7px;
}

.auth-description {
  max-width: 310px;
  margin: 10px auto 26px;
  color: #747983;
  font-size: 13px;
  line-height: 1.55;
}

.auth-form {
  gap: 12px;
}

.auth-form label {
  margin-top: 5px;
  color: #555b65;
  font-size: 12px;
  font-weight: 600;
}

.auth-form input {
  width: 100%;
  min-height: 49px;
  padding: 0 15px;
  border: 1px solid #e1e4e9;
  border-radius: 11px;
  outline: none;
  background: #fafbfc;
  color: #17191d;
  font-size: 15px;
  transition: border-color .16s ease, box-shadow .16s ease, background .16s ease;
}

.auth-form input:focus {
  border-color: #555e6d;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(75,85,100,.09);
}

.auth-form input::placeholder {
  color: #a3a8b1;
}

.auth-form input[maxlength="6"] {
  text-align: center;
  font-size: 23px;
  font-weight: 650;
  letter-spacing: 9px;
  padding-left: 23px;
}

.auth-form .primary-button {
  min-height: 49px;
  margin-top: 8px;
  border-radius: 11px;
  background: #202329;
  color: #fff;
  font-size: 14px;
  font-weight: 650;
  transition: transform .16s ease, background .16s ease, opacity .16s ease;
}

.auth-form .primary-button:hover:not(:disabled) {
  background: #343942;
  transform: translateY(-1px);
}

.auth-form .primary-button:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.auth-form .text-button {
  min-height: 35px;
  color: #626975;
  font-size: 12px;
}

.auth-footer {
  margin-top: 24px;
  padding-top: 17px;
  border-top: 1px solid #eceef1;
  color: #9298a2;
  font-size: 11px;
  text-align: center;
}

.auth-footer .text-button {
  display: block;
  margin: 8px auto 0;
}

.nexwi-session-loading {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: #f5f6f8;
  color: #777e88;
  font-size: 13px;
}

.nexwi-session-mark {
  width: 54px;
  height: 54px;
  display: grid;
  place-items: center;
  border-radius: 17px;
  background: #202329;
  color: #fff;
  font-size: 25px;
  font-weight: 750;
}

.nexwi-session-spinner {
  width: 22px;
  height: 22px;
  border: 2px solid #dfe2e7;
  border-top-color: #343942;
  border-radius: 50%;
  animation: nexwi-session-spin .75s linear infinite;
}

@keyframes nexwi-session-spin {
  to { transform: rotate(360deg); }
}

@keyframes nexwi-auth-enter {
  from { opacity: 0; transform: translateY(7px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 520px) {
  .auth-page {
    padding: 18px;
    background: #f4f5f7;
  }

  .auth-card {
    width: 100%;
    max-width: 420px;
    padding: 31px 23px 24px;
    border-radius: 19px;
    box-shadow: 0 10px 38px rgba(20,25,35,.07);
  }

  .auth-card h1 {
    font-size: 23px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .auth-card,
  .auth-form .primary-button,
  .nexwi-session-spinner {
    animation: none !important;
    transition: none !important;
  }
}
`;

fs.writeFileSync(appPath, app);
fs.writeFileSync(cssPath, css);

console.log("NEXWI AUTH PATCH APPLIED");
console.log("Updated: src/App.tsx, src/style.css");
