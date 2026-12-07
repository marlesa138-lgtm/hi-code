import { Fragment, useEffect, useState } from 'react'
import './App.css'

type Tab = 'home' | 'learn' | 'theory' | 'videos' | 'about' | 'store' | 'profile'
type Lesson = { title: string; subtitle: string; difficulty: 'Básico' | 'Medio' | 'Avanzado'; unit: number; unitLevel: number; icon: string }
type Question = { nivel: number; numero: number; tipo: 'MARCAR' | 'COMPLETAR' | 'ESCRIBIR'; enunciado: string; opciones?: string[]; respuestaCorrecta: string }

const unitDefinitions = [
  {
    unit: 1,
    name: 'Programación en general',
    count: 15,
    titles: ['Pensamiento lógico', 'Qué es programar', 'Algoritmos', 'Lenguajes de programación', 'Variables', 'Tipos de datos', 'Operadores', 'Entrada y salida', 'Condicionales', 'Bucles', 'Funciones', 'Arreglos', 'Depuración', 'Diagramas de flujo', 'Proyecto general'],
  },
  {
    unit: 2,
    name: 'PSeInt',
    count: 20,
    titles: ['Abrir PSeInt', 'Proceso y FinProceso', 'Escribir', 'Leer', 'Variables', 'Tipos de datos', 'Operadores', 'Si', 'Según', 'Mientras', 'Para', 'Repetir', 'Funciones', 'Subprocesos', 'Arreglos', 'Matrices', 'Depuración', 'Diagrama de flujo', 'Proyecto de consola', 'Proyecto PSeInt'],
  },
  {
    unit: 3,
    name: 'Visual Basic',
    count: 22,
    titles: ['Entorno Visual Basic', 'Proyecto Windows', 'Controles', 'Propiedades', 'Eventos', 'Variables', 'Tipos de datos', 'Operadores', 'If', 'Select Case', 'TextBox', 'Label', 'Botones', 'Combobox', 'Listbox', 'For', 'While', 'Funciones', 'Procedimientos', 'Arreglos', 'Bases visuales', 'Proyecto final'],
  },
]

const lessonTitles = unitDefinitions.flatMap((unit) =>
  unit.titles.map((title, index) => [title, `${unit.name} · Nivel ${index + 1}`] as [string, string])
)

const lessons: Lesson[] = lessonTitles.map(([title, subtitle], index) => {
  let unit = 1
  let unitLevel = index + 1
  if (index >= 15) {
    unit = index >= 35 ? 3 : 2
    unitLevel = unit === 2 ? index - 14 : index - 34
  }
  const difficulty = unit === 1 ? 'Básico' : unit === 2 ? 'Medio' : 'Avanzado'
  return { title, subtitle, difficulty, unit, unitLevel, icon: index % 3 === 0 ? '{}' : index % 3 === 1 ? 'f()' : '</>' }
})

function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [videoLinks] = useState<[string, string, string]>(() => [
    'https://www.youtube.com/playlist?list=PL2Z95CSZ1N4GMwrkJUarWX6SqOyF_B84l',
    'https://www.youtube.com/playlist?list=PLAzlSdU-KYwXllXcUCW-BylQZemcDV798',
    localStorage.getItem('video-unit-3')?.trim() || 'https://www.youtube.com/playlist?list=PLj3D2mqzSts23TUxXwS8fj81C_mVQUHuR',
  ])
  const [storeCategory, setStoreCategory] = useState<'todo' | 'boosters' | 'personalization'>('todo')
  const [theorySearch, setTheorySearch] = useState('')
  const [videoSearch, setVideoSearch] = useState('')
  const [darkTheme, setDarkTheme] = useState(() => localStorage.getItem('theme') === 'dark')
  const [editingProfile, setEditingProfile] = useState(false)
  const [diamonds, setDiamonds] = useState(() => Number(localStorage.getItem('diamonds') ?? 150))
  const [xp, setXp] = useState(() => Number(localStorage.getItem('xp') ?? 0))
  const [dailyXp, setDailyXp] = useState(() => Number(localStorage.getItem('dailyXp') ?? 0))
  const [name, setName] = useState(() => localStorage.getItem('name') ?? '')
  const [lastName, setLastName] = useState(() => localStorage.getItem('lastName') ?? '')
  const [age, setAge] = useState(() => localStorage.getItem('age') ?? '')
  const [email, setEmail] = useState(() => localStorage.getItem('email') ?? '')
  const [password, setPassword] = useState(() => localStorage.getItem('password') ?? '')
  const [loginOpen, setLoginOpen] = useState(() => !localStorage.getItem('session'))
  const [welcomeAuthOpen, setWelcomeAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>(() => localStorage.getItem('email') ? 'login' : 'register')
  const [lessonOpen, setLessonOpen] = useState(false)
  const [timeExpiredNotice, setTimeExpiredNotice] = useState(false)
  const [selectedLesson, setSelectedLesson] = useState(0)
  const [answer, setAnswer] = useState<string | null>(null)
  const [questionBanks, setQuestionBanks] = useState<Record<number, Question[]>>({})
  const [questionIndex, setQuestionIndex] = useState(0)
  const [completedLevels, setCompletedLevels] = useState(() => Number(localStorage.getItem('completedLevels') ?? 1))
  const [streak, setStreak] = useState(() => Number(localStorage.getItem('streak') ?? 0))
  const [lives, setLives] = useState(() => Number(localStorage.getItem('lives') ?? 5))
  const [streakShieldUntil, setStreakShieldUntil] = useState(() => Number(localStorage.getItem('streakShieldUntil') ?? 0))
  const [streakLastActivity, setStreakLastActivity] = useState(() => Number(localStorage.getItem('streakLastActivity') ?? 0))
  const [streakActive, setStreakActive] = useState(() => {
    const lastActivity = Number(localStorage.getItem('streakLastActivity') ?? 0)
    const savedStreak = Number(localStorage.getItem('streak') ?? 0)
    return savedStreak > 0 && lastActivity > 0 && Date.now() - lastActivity < 24 * 60 * 60 * 1000
  })
  const [showDiamondReward, setShowDiamondReward] = useState(false)
  const [showFirstTutorial, setShowFirstTutorial] = useState(false)
  const [tutorialStep, setTutorialStep] = useState(0)
  const [freeHints, setFreeHints] = useState(() => Number(localStorage.getItem('freeHints') ?? 3))
  const [boughtHints, setBoughtHints] = useState(() => Number(localStorage.getItem('boughtHints') ?? 0))
  const [removedAnswer, setRemovedAnswer] = useState<number | null>(null)
  const [hintText, setHintText] = useState('')
  const [correctAnswerFeedback, setCorrectAnswerFeedback] = useState('')
  const [studyDeadline, setStudyDeadline] = useState<number | null>(() => {
    const savedDeadline = localStorage.getItem('studyDeadline')
    return savedDeadline ? Number(savedDeadline) : null
  })
  const [timeLeft, setTimeLeft] = useState(() => {
    const savedDeadline = localStorage.getItem('studyDeadline')
    return savedDeadline ? Math.max(0, Math.ceil((Number(savedDeadline) - Date.now()) / 1000)) : 600
  })

  useEffect(() => localStorage.setItem('diamonds', String(diamonds)), [diamonds])
  useEffect(() => localStorage.setItem('xp', String(xp)), [xp])
  useEffect(() => localStorage.setItem('lives', String(lives)), [lives])
  useEffect(() => localStorage.setItem('streakShieldUntil', String(streakShieldUntil)), [streakShieldUntil])

  useEffect(() => {
    const snapshot = {
      name, lastName, age, email,
      xp, dailyXp, diamonds, lives, streak, streakLastActivity,
      streakShieldUntil, completedLevels, freeHints, boughtHints,
      theme: darkTheme ? 'dark' : 'light',
      studyDeadline,
    }
    localStorage.setItem('hicodiprogress', JSON.stringify(snapshot))

    const saveToIndexedDB = () => {
      const request = indexedDB.open('hicode-progress', 1)
      request.onupgradeneeded = () => {
        request.result.createObjectStore('progress')
      }
      request.onsuccess = () => {
        const db = request.result
        const transaction = db.transaction('progress', 'readwrite')
        transaction.objectStore('progress').put(snapshot, 'current')
        transaction.oncomplete = () => db.close()
      }
    }
    saveToIndexedDB()
  }, [name, lastName, age, email, xp, dailyXp, diamonds, lives, streak, streakLastActivity, streakShieldUntil, completedLevels, freeHints, boughtHints, darkTheme, studyDeadline])

  useEffect(() => {
    const updateStreakActivity = () => {
      const currentDate = new Date()
      const today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`
      const savedDay = localStorage.getItem('dailyXpDate')
      if (savedDay !== today) {
        setDailyXp(0)
        localStorage.setItem('dailyXp', '0')
        localStorage.setItem('dailyXpDate', today)
      }
      if (streak <= 0 || streakLastActivity <= 0) {
        setStreakActive(false)
        return
      }
      const currentTime = Date.now()
      const elapsed = currentTime - streakLastActivity
      const shieldActive = streakShieldUntil > currentTime
      if (!shieldActive && elapsed >= 24 * 60 * 60 * 1000) {
        setStreak(0)
        setStreakActive(false)
        localStorage.setItem('streak', '0')
        return
      }
      setStreakActive(shieldActive || elapsed < 24 * 60 * 60 * 1000)
    }
    updateStreakActivity()
    const timer = window.setInterval(updateStreakActivity, 60 * 1000)
    return () => window.clearInterval(timer)
  }, [streak, streakLastActivity, streakShieldUntil])
  useEffect(() => {
    document.documentElement.dataset.theme = darkTheme ? 'dark' : 'light'
    localStorage.setItem('theme', darkTheme ? 'dark' : 'light')
  }, [darkTheme])

  useEffect(() => {
    if (!localStorage.getItem('video-unit-3')) {
      localStorage.setItem('video-unit-3', 'https://www.youtube.com/playlist?list=PLj3D2mqzSts23TUxXwS8fj81C_mVQUHuR')
    }
  }, [])

  useEffect(() => {
    Promise.all([
      fetch(`${import.meta.env.BASE_URL}question-banks/unidad1.json`).then((response) => response.json()),
      fetch(`${import.meta.env.BASE_URL}question-banks/unidad2.json`).then((response) => response.json()),
      fetch(`${import.meta.env.BASE_URL}question-banks/unidad3.json`).then((response) => response.json()),
    ]).then(([unit1, unit2, unit3]) => {
      setQuestionBanks({ 1: unit1, 2: unit2, 3: unit3 })
    }).catch(() => setQuestionBanks({}))
  }, [])

  useEffect(() => {
    if (!lessonOpen || tab === 'learn') return
    if (studyDeadline) {
      const remaining = Math.max(0, Math.ceil((studyDeadline - Date.now()) / 1000))
      setTimeLeft(remaining)
      const pausedDeadline = Date.now() + remaining * 1000
      setStudyDeadline(pausedDeadline)
      localStorage.setItem('studyDeadline', String(pausedDeadline))
    }
    setLessonOpen(false)
  }, [tab, lessonOpen, studyDeadline])

  useEffect(() => {
    if (loginOpen || tab !== 'learn' || !lessonOpen) return

    if (!studyDeadline) {
      const deadline = Date.now() + timeLeft * 1000
      setStudyDeadline(deadline)
      localStorage.setItem('studyDeadline', String(deadline))
      return
    }

    const updateTimer = () => {
      setTimeLeft(Math.max(0, Math.ceil((studyDeadline - Date.now()) / 1000)))
    }

    updateTimer()
    const timer = window.setInterval(updateTimer, 1000)
    return () => window.clearInterval(timer)
  }, [loginOpen, tab, lessonOpen, studyDeadline])

  const closeLesson = () => {
    if (studyDeadline) {
      const remaining = Math.max(0, Math.ceil((studyDeadline - Date.now()) / 1000))
      setTimeLeft(remaining)
      localStorage.setItem('studyDeadline', String(Date.now() + remaining * 1000))
    }
    setLessonOpen(false)
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  }

  const startLesson = (level = 0) => {
    if (timeLeft <= 0) {
      setTimeExpiredNotice(true)
      return
    }
    if (level >= completedLevels) return
    setSelectedLesson(level)
    setAnswer(null)
    setQuestionIndex(0)
    setRemovedAnswer(null)
    setHintText('')
    setCorrectAnswerFeedback('')
    setLessonOpen(true)
    const nextDeadline = Date.now() + timeLeft * 1000
    setStudyDeadline(nextDeadline)
    localStorage.setItem('studyDeadline', String(nextDeadline))
  }

  const completeLesson = () => {
    const unit = lessons[selectedLesson].unit
    const unitLevel = lessons[selectedLesson].unitLevel
    const questions = (questionBanks[unit] ?? []).filter((question) => question.nivel === unitLevel)
    const currentQuestion = questions[questionIndex]

    if (!answer || !currentQuestion) return

    const normalized = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9<>+*=\/ %]/g, ' ').replace(/\s+/g, ' ').trim()
    const isCorrect = currentQuestion.tipo === 'MARCAR'
      ? answer.toLowerCase() === currentQuestion.respuestaCorrecta.toLowerCase()
      : currentQuestion.tipo === 'COMPLETAR'
        ? normalized(answer).includes(normalized(currentQuestion.respuestaCorrecta).split(' ')[0])
        : normalized(answer).length >= 8

    if (!isCorrect) {
      if (currentQuestion.tipo === 'COMPLETAR' || currentQuestion.tipo === 'ESCRIBIR') {
        setCorrectAnswerFeedback(currentQuestion.respuestaCorrecta)
      } else {
        setCorrectAnswerFeedback('')
        alert('Respuesta incorrecta. Revisa la pista o intenta otra vez.')
      }
      return
    }

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((value) => value + 1)
      setAnswer(null)
      setRemovedAnswer(null)
      setHintText('')
      setCorrectAnswerFeedback('')
      return
    }

    {
      setXp((value) => value + 20)
      setDailyXp((value) => {
        const nextDailyXp = value + 20
        localStorage.setItem('dailyXp', String(nextDailyXp))
        return nextDailyXp
      })
      setDiamonds((value) => value + 5)
      const nextCompleted = Math.min(lessons.length, Math.max(completedLevels, selectedLesson + 2))
      setCompletedLevels(nextCompleted)
      const now = Date.now()
      setStreakLastActivity(now)
      localStorage.setItem('streakLastActivity', String(now))
      setStreakActive(true)
      setStreak((value) => {
        const nextStreak = value + 1
        localStorage.setItem('streak', String(nextStreak))
        return nextStreak
      })
      localStorage.setItem('completedLevels', String(nextCompleted))
      closeLesson()
      setAnswer(null)
    }
  }

  const buyHints = () => {
    if (diamonds < 3) return
    setDiamonds((value) => value - 3)
    setBoughtHints((value) => {
      const nextValue = value + 3
      localStorage.setItem('boughtHints', String(nextValue))
      return nextValue
    })
  }

  const useHint = () => {
    if (hintText) return
    if (freeHints + boughtHints <= 0) {
      setTab('store')
      return
    }

    if (freeHints > 0) {
      const nextFreeHints = freeHints - 1
      setFreeHints(nextFreeHints)
      localStorage.setItem('freeHints', String(nextFreeHints))
    } else {
      const nextBoughtHints = boughtHints - 1
      setBoughtHints(nextBoughtHints)
      localStorage.setItem('boughtHints', String(nextBoughtHints))
    }

    if (currentQuestion?.tipo === 'MARCAR' && currentQuestion.opciones) {
      const correctLetter = currentQuestion.respuestaCorrecta.toLowerCase()
      const wrongIndex = currentQuestion.opciones.findIndex((option) => option.trim().charAt(0).toLowerCase() !== correctLetter)
      setRemovedAnswer(wrongIndex >= 0 ? wrongIndex : null)
    } else {
      setRemovedAnswer(null)
    }

    const lessonHints = [
      'Pista: print() escribe en la pantalla el contenido que está dentro del paréntesis.',
      'Pista: una variable sirve para guardar un dato y usarlo después.',
      'Pista: el texto va entre comillas y los números no necesitan comillas.',
      'Pista: input() permite pedir información al usuario.',
      'Pista: los operadores sirven para sumar, restar, comparar o combinar valores.',
      'Pista: un if ejecuta instrucciones solo cuando una condición es verdadera.',
      'Pista: un bucle repite instrucciones varias veces.',
      'Pista: una función agrupa código reutilizable con una definición y un nombre.',
    ]
    setHintText(lessonHints[selectedLesson % lessonHints.length])
  }

  const buyItem = (item: { type: string; cost: number }) => {
    if (diamonds < item.cost) return
    setDiamonds((value) => value - item.cost)
    if (item.type === 'hearts') setLives(5)
    if (item.type === 'shield' || item.type === 'freeze') {
      const shieldUntil = Date.now() + 24 * 60 * 60 * 1000
      setStreakShieldUntil(shieldUntil)
      setStreakActive(streak > 0)
    }
    if (item.type === 'theme') setDarkTheme(true)
  }

  const buyStudyTime = () => {
    if (diamonds < 10) return
    setDiamonds((value) => value - 10)
    const deadline = Date.now() + 10 * 60 * 1000
    setStudyDeadline(deadline)
    setTimeLeft(600)
    localStorage.setItem('studyDeadline', String(deadline))
    setTab('learn')
  }

  const submitAuth = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)

    if (authMode === 'register') {
      const nextName = String(data.get('name') ?? '').trim()
      const nextLastName = String(data.get('lastName') ?? '').trim()
      const nextAge = String(data.get('age') ?? '').trim()
      const nextEmail = String(data.get('email') ?? '').trim()
      const nextPassword = String(data.get('password') ?? '')

      if (!nextName || !nextLastName || !nextAge || !nextEmail || !nextPassword) return

      setName(nextName)
      setLastName(nextLastName)
      setAge(nextAge)
      setEmail(nextEmail)
      setPassword(nextPassword)
      setDiamonds(0)
      setLives(5)
      setStreakShieldUntil(0)
      setStreak(0)
      setStreakActive(false)
      setStreakLastActivity(0)
      setDailyXp(0)
      localStorage.setItem('diamonds', '0')
      localStorage.setItem('dailyXp', '0')
      localStorage.setItem('streak', '0')
      localStorage.setItem('streakLastActivity', '0')
      localStorage.setItem('name', nextName)
      localStorage.setItem('lastName', nextLastName)
      localStorage.setItem('age', nextAge)
      localStorage.setItem('email', nextEmail)
      localStorage.setItem('password', nextPassword)
      localStorage.setItem('session', 'active')
      localStorage.setItem('welcomeRewardClaimed', 'false')

      void fetch('http://localhost:4175/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nextName, lastName: nextLastName, age: nextAge, email: nextEmail, password: nextPassword }),
      }).catch(() => undefined)

      setShowDiamondReward(true)
      setLoginOpen(false)
      return
    }

    const nextEmail = String(data.get('email') ?? '').trim()
    const nextPassword = String(data.get('password') ?? '')
    if (nextEmail === email && nextPassword === password) {
      localStorage.setItem('session', 'active')
      setLoginOpen(false)
    } else {
      alert('Correo o contraseña incorrectos')
    }
  }

  const saveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const nextName = String(data.get('editName') ?? '').trim()
    const nextLastName = String(data.get('editLastName') ?? '').trim()
    const nextAge = String(data.get('editAge') ?? '').trim()
    const nextEmail = String(data.get('editEmail') ?? '').trim()
    if (!nextName || !nextLastName || !nextEmail) return
    setName(nextName)
    setLastName(nextLastName)
    setAge(nextAge)
    setEmail(nextEmail)
    localStorage.setItem('name', nextName)
    localStorage.setItem('lastName', nextLastName)
    localStorage.setItem('age', nextAge)
    localStorage.setItem('email', nextEmail)
    setEditingProfile(false)
  }

  const claimDiamondReward = () => {
    setDiamonds(150)
    localStorage.setItem('diamonds', '150')
    localStorage.setItem('welcomeRewardClaimed', 'true')
    setShowDiamondReward(false)
    setTutorialStep(0)
    setShowFirstTutorial(true)
  }

  const currentUnit = lessons[selectedLesson]?.unit ?? 1
  const currentUnitLevel = lessons[selectedLesson]?.unitLevel ?? 1
  const currentQuestions = (questionBanks[currentUnit] ?? []).filter((question) => question.nivel === currentUnitLevel)
  const currentQuestion = currentQuestions[questionIndex]

  const logout = () => {
    localStorage.removeItem('session')
    setAuthMode('login')
    setWelcomeAuthOpen(false)
    setLoginOpen(true)
  }

  if (loginOpen) {
    return (
      <main className={welcomeAuthOpen ? 'welcome-screen' : 'welcome-screen welcome-start'}>
        <section className="welcome-brand">
          <img className="welcome-logo" src={`${import.meta.env.BASE_URL}hi-code-logo.png`} alt="Logo HI-CODE" />
          <p>APRENDE PROGRAMANDO</p>
          <h1>HI-CODE</h1>
          <h2>Ahora vamos a aprender</h2>
          {!welcomeAuthOpen && (
            <button className="start-learning-button" type="button" onClick={() => setWelcomeAuthOpen(true)}>
              Vamos a aprender <span>→</span>
            </button>
          )}
        </section>

        {welcomeAuthOpen && <form className="welcome-form" onSubmit={submitAuth}>
          <button className="welcome-back" type="button" onClick={() => setWelcomeAuthOpen(false)} aria-label="Volver a la presentación">
            ← <span>Volver</span>
          </button>
          <div className="welcome-form-heading">
            <p className="eyebrow">EMPIEZA TU VIAJE</p>
            <h2>{authMode === 'register' ? 'Crea tu cuenta' : 'Inicia sesión'}</h2>
          </div>

          {authMode === 'register' ? (
            <div className="auth-fields">
              <label>Nombre<input name="name" placeholder="Tu nombre" autoComplete="given-name" required /></label>
              <label>Apellidos<input name="lastName" placeholder="Tus apellidos" autoComplete="family-name" required /></label>
              <label>Edad<input name="age" type="number" min="5" max="120" placeholder="Ej. 18" required /></label>
              <label>Correo electrónico<input name="email" type="email" placeholder="correo@ejemplo.com" autoComplete="email" required /></label>
              <label>Contraseña<input name="password" type="password" minLength={6} placeholder="Mínimo 6 caracteres" autoComplete="new-password" required /></label>
            </div>
          ) : (
            <div className="auth-fields">
              <label>Correo electrónico<input name="email" type="email" placeholder="correo@ejemplo.com" autoComplete="email" required /></label>
              <label>Contraseña<input name="password" type="password" placeholder="Tu contraseña" autoComplete="current-password" required /></label>
            </div>
          )}

          <button className="welcome-submit" type="submit">{authMode === 'register' ? 'Crear cuenta' : 'Entrar'}</button>
          {authMode === 'register' ? (
            <button className="auth-switch" type="button" onClick={() => setAuthMode('login')}>Ya tengo una cuenta</button>
          ) : (
            <button className="auth-switch" type="button" onClick={() => setAuthMode('register')}>Crear una cuenta nueva</button>
          )}
        </form>}
      </main>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setTab('learn')} aria-label="Ir a aprender">
          <img className="brand-mark" src={`${import.meta.env.BASE_URL}hi-code-logo.png`} alt="" />
          <span>HI-CODE</span>
        </button>

        <nav className="main-nav" aria-label="Navegación principal">
          <button className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')}>
            <span className="nav-icon" aria-hidden="true">⌑</span><span>Inicio</span>
          </button>
          <button className={tab === 'learn' ? 'active' : ''} onClick={() => setTab('learn')}>
            <span className="nav-icon" aria-hidden="true">▶</span><span>Aprender</span>
          </button>
          <button className={tab === 'theory' ? 'active' : ''} onClick={() => setTab('theory')}>
            <span className="nav-icon" aria-hidden="true">▤</span><span>Teorías</span>
          </button>
          <button className={tab === 'videos' ? 'active' : ''} onClick={() => setTab('videos')}>
            <span className="nav-icon" aria-hidden="true">□</span><span>Videos</span>
          </button>
          <button className={tab === 'about' ? 'active' : ''} onClick={() => setTab('about')}>
            <span className="nav-icon" aria-hidden="true">i</span><span>Nosotros</span>
          </button>
          <button className={tab === 'store' ? 'active' : ''} onClick={() => setTab('store')}>
            <span className="nav-icon" aria-hidden="true">▣</span><span>Tienda</span>
          </button>
          <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>
            <span className="nav-icon" aria-hidden="true">●</span><span>Perfil</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="mini-avatar">{name ? name.slice(0, 1).toUpperCase() : 'A'}</div>
          <div>
            <strong>{name || 'Aprendiz'}</strong>
            <small>Unidad {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit} · Nivel {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unitLevel}</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        {tab === 'home' && (
          <section className="home-page">
            <header className="home-topbar">
              <div className="home-user"><div className="mini-avatar">{name ? name.slice(0, 1).toUpperCase() : 'U'}</div><div><strong>{name || 'USER4'}</strong><div className="home-xp-bar"><span /></div></div><small>{xp} XP</small></div>
              <div className="home-resources">
                <div className={`stat study-timer ${timeLeft <= 60 && timeLeft > 0 ? 'timer-warning' : ''}`} title="Tiempo restante de la sesión"><span>◷</span><strong>{formatTime(timeLeft)}</strong></div>
                <div className="home-hearts">{'♥ '.repeat(lives).trim()}</div>
                <div className={`home-fire ${streakActive ? 'active' : 'inactive'}`}>🔥 <strong>{streak}</strong></div>
                <div className="home-gems">◆ <strong>{diamonds}</strong></div>
              </div>
            </header>

            <div className="home-dashboard">
              <div className="home-main-column">
                <section className="home-hero">
                  <img src={`${import.meta.env.BASE_URL}hi-code-logo.png`} alt="HI-CODE" />
                  <div><p className="eyebrow">Unidad {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit} · Nivel {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unitLevel}</p><h1>HI-CODE</h1><p>Ahora vamos a aprender</p><button onClick={() => setTab('learn')}>EMPEZAR A APRENDER</button><div className="home-unit-progress"><span>Unidad actual</span><strong>{(() => { const unit = lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit; const unitTotal = unitDefinitions[unit - 1].count; const unitCompleted = unit === 1 ? Math.min(completedLevels, 15) : unit === 2 ? Math.max(completedLevels - 15, 0) : Math.max(completedLevels - 35, 0); return `${unitCompleted}/${unitTotal}` })()}</strong><div><span style={{ width: `${(() => { const unit = lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit; const unitTotal = unitDefinitions[unit - 1].count; const unitCompleted = unit === 1 ? Math.min(completedLevels, 15) : unit === 2 ? Math.max(completedLevels - 15, 0) : Math.max(completedLevels - 35, 0); return (unitCompleted / unitTotal) * 100 })()}%` }} /></div></div></div>
                </section>

                <div className="home-mini-stats">
                  <article><span className="mini-purple">▣</span><div><small>Lección actual</small><strong title={lessons[Math.min(completedLevels - 1, lessons.length - 1)].title}>{lessons[Math.min(completedLevels - 1, lessons.length - 1)].title}</strong><em>Unidad {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit} · Nivel {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unitLevel}</em></div></article>
                  <article><span className="mini-crown">♛</span><div><small>Meta diaria</small><strong>{dailyXp} / 200 XP</strong></div></article>
                  <article><span className="mini-orange">◎</span><div><small>Racha activa</small><strong>{streak} {streak === 1 ? 'día' : 'días'}</strong></div></article>
                </div>

                <div className="home-shortcuts">
                  <button onClick={() => setTab('theory')}><span className="shortcut-pdf">PDF</span><div><strong>Material teórico</strong><small>Revisar teoría</small></div><b>ABRIR</b></button>
                  <button onClick={() => setTab('videos')}><span className="shortcut-video">▶</span><div><strong>Videos y tutoriales</strong><small>Ver tutoriales por unidad</small></div><b>VER</b></button>
                  <button onClick={() => setTab('about')}><span className="shortcut-info">i</span><div><strong>Información</strong><small>Conocer HI-CODE</small></div><b>ABRIR</b></button>
                </div>
              </div>

              <aside className="home-side-column">
                <section className="inventory-card"><h3>Tu inventario activo</h3><div><span className="inv-heart">♥</span><strong>Vidas actuales</strong><b>{lives}/5</b></div><div><span className="inv-clock">◷</span><strong>Tiempo restante</strong><b>{formatTime(timeLeft)}</b></div><div><span className="inv-shield">◆</span><strong>Protección racha</strong><b>{streakShieldUntil > Date.now() ? 'Activa' : 'Inactiva'}</b></div><div><span className="inv-theme">●</span><strong>Tema actual</strong><b>{darkTheme ? 'Oscuro' : 'Claro'}</b></div></section>
                <section className="diamonds-card"><h3>◆ &nbsp; Cómo ganar diamantes</h3><p>Completa una lección</p><p>Mantén tu racha</p><button onClick={() => setTab('store')}>Ir a la tienda</button></section>
                <section className="home-mascot-card"><img src={`${import.meta.env.BASE_URL}hi-code-mascot.png`} alt="Mascota HI-CODE" /><div><strong>{streakActive ? `¡Felicidades! ${streak} ${streak === 1 ? 'día' : 'días'}` : 'Racha en riesgo'}</strong><p>{streakActive ? 'Tu racha aumentó' : 'Meta diaria'}</p><small>{streakActive ? 'Continúa aprendiendo hoy' : 'Completa una lección'}</small></div></section>
              </aside>
            </div>
          </section>
        )}

        {tab === 'learn' && (
          <>
            <header className="topbar">
              <div>
                <p className="eyebrow">Tu camino</p>
                <h1>Fundamentos de código</h1>
              </div>
              <div className="stats">
                <div className={`stat study-timer ${timeLeft <= 60 && timeLeft > 0 ? 'timer-warning' : ''}`} title="Tiempo restante de la sesión"><span>◷</span><strong>{formatTime(timeLeft)}</strong></div>
                <div className={`stat streak ${streakActive ? 'active' : 'inactive'}`}><span>🔥</span><strong>{streak}</strong></div>
                <div className="stat diamonds"><span>◆</span><strong>{diamonds}</strong></div>
                <div className="progress-ring" title={`${xp} XP`}>{xp}<small>XP</small></div>
              </div>
            </header>

            <section className="course-layout">
              <div className="learning-map">
                <div className="unit-banner">
                  <div>
                    <span>UNIDAD {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit} · {unitDefinitions[lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit - 1].name}</span>
                    <h2>{lessons[Math.min(completedLevels - 1, lessons.length - 1)].title}</h2>
                  </div>
                  <button className="unit-menu" onClick={() => timeLeft > 0 && startLesson(Math.min(completedLevels - 1, lessons.length - 1))} aria-label="Abrir unidad">☷</button>
                </div>

                <div className="lesson-path duolingo-path">
                  {lessons.map((lesson, index) => {
                    const status = index < completedLevels - 1 ? 'done' : index === completedLevels - 1 ? 'current' : 'locked'
                    const column = index % 4 === 0 ? 'left' : index % 4 === 1 ? 'center' : index % 4 === 2 ? 'right' : 'center'
                    const isChest = (index + 1) % 5 === 0
                    return (
                      <Fragment key={lesson.title}>
                        {(index === 0 || index === 15 || index === 35) && (
                          <div className="map-unit-header">
                            <span>UNIDAD {lesson.unit}</span>
                            <strong>{unitDefinitions[lesson.unit - 1].name}</strong>
                            <small>{unitDefinitions[lesson.unit - 1].count} niveles</small>
                          </div>
                        )}
                        <div className={`lesson-row path-${column}`}>
                        {isChest ? (
                          <div className="level-chest" title={`Recompensa del nivel ${index + 1}`}>
                            <span>◆</span>
                          </div>
                        ) : (
                          <button
                            className={`lesson-node ${status}`}
                            onClick={status === 'locked' ? undefined : () => startLesson(index)}
                            disabled={status === 'locked'}
                            aria-label={`Unidad ${lesson.unit}, nivel ${lesson.unitLevel}: ${lesson.title}`}
                          >
                            {status === 'done' ? '✓' : status === 'locked' ? '•' : index + 1}
                          </button>
                        )}
                        {status === 'current' && (
                          <div className="lesson-copy">
                            <strong>Unidad {lesson.unit} · Nivel {lesson.unitLevel}</strong>
                            <span>{lesson.title}</span>
                          </div>
                        )}
                        {(index === 14 || index === 34 || (index > 0 && index % 5 === 0 && index !== 14 && index !== 34)) && (
                          <div className={`section-divider ${index === 14 || index === 34 ? 'unit-divider' : ''}`}>
                            <span>{index === 14 ? 'UNIDAD 2 · PSeInt' : index === 34 ? 'UNIDAD 3 · Visual Basic' : `SECCIÓN ${index / 5 + 1}`}</span>
                          </div>
                        )}
                        </div>
                      </Fragment>
                    )
                  })}
                </div>
              </div>

              <aside className="right-panel">
                <div className="panel-card streak-card">
                  <div className="card-heading"><h3>Racha</h3><span>Esta semana</span></div>
                  <div className="week">
                    {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((day, index) => (
                      <div key={day} className={index < streak ? 'checked' : ''}><span>{index < streak ? '✓' : '·'}</span><small>{day}</small></div>
                    ))}
                  </div>
                  <div className="streak-total"><span>🔥</span><strong>{streak} días seguidos</strong></div>
                  <div className="streak-rules"><small>Se pierde después de 24 h sin completar un nivel.</small><small>Se reinicia la meta diaria a medianoche. El escudo protege la racha por 24 h.</small></div>
                  <div className={`streak-mascot ${streakActive ? 'active' : 'inactive'}`} aria-label="Mascota de racha: Codi">
                    <img className="mascot-image" src={`${import.meta.env.BASE_URL}hi-code-mascot.png`} alt="Mascota oso Codi con camiseta hi-code" />
                    <div className="mascot-speech">{streakActive ? `¡Felicidades! ${streak} ${streak === 1 ? 'día' : 'días'}` : 'Racha en riesgo'}</div>
                  </div>
                </div>

                <div className="panel-card daily-card">
                  <div className="card-heading"><h3>Meta diaria</h3><strong>{dailyXp} / 200 XP</strong></div>
                  <div className="bar"><span style={{ width: `${Math.min(dailyXp / 2, 100)}%` }} /></div>
                  <p>Completa una lección para ganar 20 XP.</p>
                </div>
              </aside>
            </section>
          </>
        )}

        {tab === 'theory' && (
          <section className="theory-page">
            <header className="theory-header">
              <div><p className="eyebrow">Material de estudio</p><h1>Teorías</h1></div>
              <label className="content-search"><span>⌕</span><input value={theorySearch} onChange={(event) => setTheorySearch(event.target.value)} placeholder="Buscar teoría" /></label>
            </header>

            <div className="theory-grid">
              {[
                { name: 'Unidad 1', title: 'Programación en general', detail: 'Fundamentos, lógica, variables y condicionales.', file: `${import.meta.env.BASE_URL}theory/teoria_unidad1.pdf`, icon: '01' },
                { name: 'Unidad 2', title: 'PSeInt', detail: 'Algoritmos, bucles, arreglos y proyectos en pseudocódigo.', file: `${import.meta.env.BASE_URL}theory/teoria_unidad2.pdf`, icon: '02' },
                { name: 'Unidad 3', title: 'Visual Basic', detail: 'Controles, eventos, formularios y aplicaciones Windows.', file: `${import.meta.env.BASE_URL}theory/teoria_unidad3.pdf`, icon: '03' },
              ].filter((theory) => `${theory.name} ${theory.title}`.toLowerCase().includes(theorySearch.toLowerCase())).map((theory) => (
                <article className="theory-card" key={theory.name}>
                  <div className={`theory-card-cover cover-${theory.icon}`}><span>{theory.icon}</span><strong>{theory.title}</strong></div>
                  <div className="theory-card-copy"><small>{theory.name}</small><h2>{theory.title}</h2><p>{theory.detail}</p></div>
                  <a href={theory.file} target="_blank" rel="noreferrer"><span>PDF</span> Leer teoría</a>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'videos' && (
          <section className="videos-page">
            <header className="videos-header">
              <div><p className="eyebrow">Aprende con videos</p><h1>Videos</h1></div>
              <label className="content-search"><span>⌕</span><input value={videoSearch} onChange={(event) => setVideoSearch(event.target.value)} placeholder="Buscar video" /></label>
            </header>
            <div className="video-grid">
              {[
                { name: 'Unidad 1', title: 'Programación en general', index: 0 },
                { name: 'Unidad 2', title: 'PSeInt', index: 1 },
                { name: 'Unidad 3', title: 'Visual Basic', index: 2 },
              ].filter((video) => `${video.name} ${video.title}`.toLowerCase().includes(videoSearch.toLowerCase())).map((video) => {
                const link = videoLinks[video.index] || (video.index === 1
                  ? 'https://www.youtube.com/playlist?list=PLAzlSdU-KYwXllXcUCW-BylQZemcDV798'
                  : video.index === 2
                    ? 'https://www.youtube.com/playlist?list=PLj3D2mqzSts23TUxXwS8fj81C_mVQUHuR'
                    : 'https://www.youtube.com/@HI-CODES')
                return (
                  <article className={`video-card video-unit-${video.index + 1}`} key={video.name}>
                    <div className={`video-thumbnail unit-${video.index + 1}`}>
                      {link ? <span className="video-play">▶</span> : <span className="video-empty">+</span>}
                    </div>
                    <div className="video-copy">
                      <small>{video.name}</small>
                      <h2>{video.title}</h2>
                      <p>{video.index === 0 ? 'Conceptos básicos y primeros programas.' : video.index === 1 ? 'Tutoriales prácticos de algoritmos y pseudocódigo.' : 'Controles, eventos y proyectos en Visual Basic.'}</p>
                    </div>
                    <div className="video-actions">
                      {link ? <a href={link} target="_blank" rel="noreferrer">VER</a> : <span>PRÓXIMAMENTE</span>}
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {tab === 'about' && (
          <section className="about-page">
            <header className="about-header">
              <div className="about-brand"><img src={`${import.meta.env.BASE_URL}hi-code-logo.png`} alt="Logo HI-CODE" /><div><p className="eyebrow">Conoce HI-CODE</p><h1>Nosotros</h1></div></div>
              <p>HI-CODE es una aplicación educativa para aprender a programar desde 0, combina lecciones breves de 10 minutos diarios, manuales prácticos y juegos educativos para fortalecer la constancia.</p>
            </header>

            <div className="about-grid">
              <article className="about-card">
                <div className="about-icon web">◉</div>
                <div><small>Página web</small><h2>Visita HI-CODE</h2><p>Nuestra información y contenido oficial.</p></div>
                <a href="https://pagina-web-ofimaticas.my.canva.site/hi-code" target="_blank" rel="noreferrer">Abrir página web</a>
              </article>

              <article className="about-card">
                <div className="about-icon tutorial">▶</div>
                <div><small>Tutorial</small><h2>Aprende a jugar</h2><p>Descubre cómo usar niveles, pistas y tienda.</p></div>
                <a href="https://www.youtube.com/@HI-CODES" target="_blank" rel="noreferrer">Ver tutorial</a>
              </article>

              <article className="about-card">
                <div className="about-icon youtube">▶</div>
                <div><small>YouTube</small><h2>HI-CODES</h2><p>Videos y novedades de programación.</p></div>
                <a href="https://www.youtube.com/@HI-CODES" target="_blank" rel="noreferrer">Abrir canal</a>
              </article>
            </div>
          </section>
        )}

        {tab === 'store' && (
          <section className="store-page reference-store">
            <header className="store-toolbar">
              <div className="store-user">
                <div className="store-avatar">{name ? name.slice(0, 1).toUpperCase() : 'M'}</div>
                <strong>{name || 'Melani'}</strong>
              </div>
              <div className="store-xp"><span /><strong>{xp} XP</strong></div>
              <div className="store-resources">
                <div className="resource-timer"><span>◷</span><strong>{formatTime(timeLeft)}</strong></div>
                <div className="resource-hearts">{'♥ '.repeat(lives).trim()}</div>
                <div className={`resource-fire ${streakActive ? 'active' : 'inactive'}`}>🔥 <strong>{streak}</strong></div>
                <div className="resource-gems">◆ <strong>{diamonds}</strong></div>
              </div>
            </header>

            <div className="store-title">
              <div className="store-title-copy"><span>POTENCIADORES Y ASPECTOS</span><h1>TIENDA</h1></div>
              <div className="store-title-gems"><small>DIAMANTES</small><strong>◆ {diamonds}</strong></div>
            </div>

            <div className="store-tabs" role="tablist" aria-label="Categorías de tienda">
              <button className={storeCategory === 'todo' ? 'active' : ''} onClick={() => setStoreCategory('todo')}>TODO</button>
              <button className={storeCategory === 'boosters' ? 'active' : ''} onClick={() => setStoreCategory('boosters')}>POTENCIADORES</button>
              <button className={storeCategory === 'personalization' ? 'active' : ''} onClick={() => setStoreCategory('personalization')}>PERSONALIZACIÓN</button>
            </div>

            <div className="shop-grid">
              {[
                { name: 'Pistas', detail: `Compra 3 pistas · Disponibles: ${freeHints + boughtHints}`, cost: 3, icon: '💡', type: 'hints', category: 'boosters' },
                { name: 'Corazones llenos', detail: 'Recupera tus 5 corazones para seguir aprendiendo.', cost: 5, icon: '♡', type: 'hearts', category: 'boosters' },
                { name: 'Tiempo extra', detail: 'Añade 10 minutos para seguir aprendiendo.', cost: 10, icon: '◷', type: 'time', category: 'boosters' },
                { name: 'Escudo de racha', detail: 'Protege tu racha por un día.', cost: 20, icon: '✓', type: 'shield', category: 'boosters' },
                { name: 'Congelador', detail: 'Evita perder tu racha hoy.', cost: 5, icon: '❄', type: 'freeze', category: 'boosters' },
                { name: 'Tema oscuro', detail: 'Personaliza tu aplicación.', cost: 15, icon: '◉', type: 'theme', category: 'personalization' },
              ].filter((item) => storeCategory === 'todo' || item.category === storeCategory).map((item) => {
                const missing = Math.max(item.cost - diamonds, 0)
                return (
                  <article className="shop-item" key={item.name}>
                    <div className="item-art"><span className={`item-icon ${item.type}`}>{item.icon}</span></div>
                    <div className="item-copy"><h2>{item.name}</h2><p>{item.detail}</p></div>
                    <div className="item-action">
                      <div className="item-price">◆ <strong>{item.cost}</strong></div>
                      <button
                        className={missing > 0 ? 'missing' : 'available'}
                        onClick={() => item.type === 'time' ? buyStudyTime() : item.type === 'hints' ? buyHints() : buyItem(item)}
                        disabled={missing > 0}
                      >
                        {missing > 0 ? `Faltan ${missing}` : 'Comprar'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {tab === 'profile' && (
          <section className="profile-page">
            <header className="profile-header">
              <div className="profile-brand"><p className="eyebrow">Mi cuenta</p><h1>Perfil</h1></div>
              <div className="profile-header-actions"><button className="theme-toggle" onClick={() => setDarkTheme((value) => !value)}><span>{darkTheme ? '☾' : '☀'}</span>{darkTheme ? 'Modo oscuro' : 'Modo claro'}</button><button className="logout-button" onClick={logout}>Cerrar sesión</button></div>
            </header>

            <div className="profile-card">
              <div className="profile-avatar-wrap"><div className="large-avatar">{name ? name.slice(0, 1).toUpperCase() : 'A'}</div><button type="button" onClick={() => setEditingProfile(true)}>Cambiar datos</button></div>
              {editingProfile ? (
                <form className="profile-edit-form" onSubmit={saveProfile}>
                  <div><label>Nombre<input name="editName" defaultValue={name} required /></label><label>Apellidos<input name="editLastName" defaultValue={lastName} required /></label></div>
                  <div><label>Edad<input name="editAge" type="number" min="5" max="120" defaultValue={age} /></label><label>Correo<input name="editEmail" type="email" defaultValue={email} required /></label></div>
                  <div className="profile-edit-actions"><button type="submit">Guardar</button><button type="button" onClick={() => setEditingProfile(false)}>Cancelar</button></div>
                </form>
              ) : (
                <div className="profile-info"><p className="eyebrow">Aprendiz HI-CODE</p><h1>{name ? `${name} ${lastName}` : 'Tu perfil'}</h1><span>{email || 'Sin correo registrado'}</span><div className="profile-meta">{age && <span><strong>Edad:</strong> {age} años</span>}<span><strong>Unidad:</strong> {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit}</span><span><strong>Nivel:</strong> {lessons[Math.min(completedLevels - 1, lessons.length - 1)].unitLevel}</span></div></div>
              )}
              <div className="profile-progress"><small>Unidad actual</small><strong>{(() => { const unit = lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit; const unitTotal = unitDefinitions[unit - 1].count; const unitCompleted = unit === 1 ? Math.min(completedLevels, 15) : unit === 2 ? Math.max(completedLevels - 15, 0) : Math.max(completedLevels - 35, 0); return `${unitCompleted}/${unitTotal}` })()}</strong><div><span style={{ width: `${(() => { const unit = lessons[Math.min(completedLevels - 1, lessons.length - 1)].unit; const unitTotal = unitDefinitions[unit - 1].count; const unitCompleted = unit === 1 ? Math.min(completedLevels, 15) : unit === 2 ? Math.max(completedLevels - 15, 0) : Math.max(completedLevels - 35, 0); return (unitCompleted / unitTotal) * 100 })()}%` }} /></div></div>
            </div>

            <div className="profile-stats">
              <article><span className="profile-stat-icon fire">🔥</span><div><strong>{streak}</strong><small>Días de racha</small></div></article>
              <article><span className="profile-stat-icon xp">★</span><div><strong>{xp}</strong><small>Puntos XP</small></div></article>
              <article><span className="profile-stat-icon gems">◆</span><div><strong>{diamonds}</strong><small>Diamantes</small></div></article>
              <article><span className="profile-stat-icon level">01</span><div><strong>{lessons[Math.min(completedLevels - 1, lessons.length - 1)].unitLevel}</strong><small>Nivel actual</small></div></article>
            </div>

            <div className="profile-achievements"><h2>Insignias</h2><div><article className={completedLevels >= 1 ? 'unlocked' : ''}><span>★</span><strong>Primer nivel</strong><small>Completa tu primer reto</small></article><article className={streak >= 3 ? 'unlocked' : ''}><span>🔥</span><strong>Constante</strong><small>Alcanza 3 días de racha</small></article><article className={xp >= 100 ? 'unlocked' : ''}><span>◆</span><strong>Aprendiz activo</strong><small>Consigue 100 XP</small></article></div></div>

            <div className="profile-details"><h2>Información personal</h2><div className="profile-detail-grid"><div><small>Nombre completo</small><strong>{name ? `${name} ${lastName}` : 'Sin nombre'}</strong></div><div><small>Correo electrónico</small><strong>{email || 'Sin correo registrado'}</strong></div><div><small>Edad</small><strong>{age ? `${age} años` : 'Sin indicar'}</strong></div></div></div>
          </section>
        )}
      </main>

      {showDiamondReward && (
        <div className="modal-backdrop diamond-reward-backdrop">
          <div className="diamond-reward-modal">
            <div className="diamond-reward-icon">◆</div>
            <p className="eyebrow">BONO DE BIENVENIDA</p>
            <h2>¡Tus diamantes están listos!</h2>
            <p>Reclama tu recompensa inicial para comenzar a aprender.</p>
            <div className="diamond-reward-amount">◆ <strong>150</strong></div>
            <button onClick={claimDiamondReward}>Reclamar 150 diamantes</button>
          </div>
        </div>
      )}

      {showFirstTutorial && (
        <div className="modal-backdrop tutorial-backdrop">
          <div className="tutorial-modal">
            <p className="eyebrow">GUÍA RÁPIDA · {tutorialStep + 1} DE 3</p>
            <div className="tutorial-icon">{tutorialStep === 0 ? '◉' : tutorialStep === 1 ? '◆' : '▶'}</div>
            <h2>{tutorialStep === 0 ? 'Resuelve niveles' : tutorialStep === 1 ? 'Gana recompensas' : 'Administra tu tiempo'}</h2>
            <p>{tutorialStep === 0 ? 'Entra a Aprender y completa las 5 preguntas de cada nivel.' : tutorialStep === 1 ? 'Al completar un nivel ganas 5 diamantes y aumenta tu racha.' : 'Tu sesión dura 10 minutos. Compra tiempo extra en la tienda si se agota.'}</p>
            <div className="tutorial-dots"><span className={tutorialStep === 0 ? 'active' : ''} /><span className={tutorialStep === 1 ? 'active' : ''} /><span className={tutorialStep === 2 ? 'active' : ''} /></div>
            <button onClick={() => tutorialStep < 2 ? setTutorialStep((value) => value + 1) : setShowFirstTutorial(false)}>{tutorialStep < 2 ? 'Siguiente' : 'Comenzar'}</button>
          </div>
        </div>
      )}

      {!loginOpen && timeExpiredNotice && (
        <div className="modal-backdrop time-expired-backdrop">
          <div className="time-expired-modal">
            <div className="expired-icon">◷</div>
            <p className="eyebrow">TIEMPO FINALIZADO</p>
            <h2>Ya no puedes acceder a ningún nivel</h2>
            <p>Se acabó el tiempo de estudio. Compra tiempo en la tienda si deseas continuar.</p>
            <button onClick={() => { setTimeExpiredNotice(false); setLessonOpen(false); setTab('store') }}>Ir a la tienda</button>
          </div>
        </div>
      )}

      {lessonOpen && timeLeft > 0 && (
        <div className="modal-backdrop">
          <div className="quiz-modal">
            <button className="close-button" onClick={closeLesson} aria-label="Cerrar">×</button>
            <p className="eyebrow">UNIDAD {lessons[selectedLesson].unit} · NIVEL {lessons[selectedLesson].unitLevel} · PREGUNTA {questionIndex + 1} DE {Math.max(currentQuestions.length, 1)}</p>
            <div className="lesson-reward">Completa el nivel y gana <strong>◆ 5 diamantes</strong></div>
            <h2>{currentQuestion?.enunciado ?? lessons[selectedLesson].title}</h2>
            <div className="lesson-hint-row">
              <button className="lesson-hint-button" onClick={useHint} disabled={freeHints + boughtHints <= 0 || Boolean(hintText)}>
                {hintText ? '✓ Pista usada' : '💡 Usar pista'}
              </button>
              <span>{freeHints} gratis · {boughtHints} compradas</span>
            </div>
            {hintText && <div className="lesson-hint-text">{hintText}</div>}
            {currentQuestion?.tipo === 'MARCAR' ? (
              <div className="answers">
                {(currentQuestion.opciones ?? []).map((option, index) => {
                  const letter = option.trim().charAt(0).toLowerCase()
                  return (
                    <button
                      key={option}
                      className={`${answer === letter ? 'selected' : ''} ${removedAnswer === index ? 'removed' : ''}`}
                      onClick={() => removedAnswer !== index && setAnswer(letter)}
                      disabled={removedAnswer === index}
                    ><span>{String.fromCharCode(65 + index)}</span>{option}</button>
                  )
                })}
              </div>
            ) : (
              <div className="written-answer">
                <textarea
                  value={answer ?? ''}
                  onChange={(event) => { setAnswer(event.target.value); setCorrectAnswerFeedback('') }}
                  placeholder={currentQuestion?.tipo === 'COMPLETAR' ? 'Escribe la palabra o frase que falta' : 'Escribe tu respuesta'}
                  rows={currentQuestion?.tipo === 'ESCRIBIR' ? 4 : 2}
                />
              </div>
            )}
            {correctAnswerFeedback && (
              <div className="correct-answer-feedback">
                <strong>Respuesta correcta:</strong>
                <span>{correctAnswerFeedback}</span>
              </div>
            )}
            <button className="check-button" onClick={completeLesson} disabled={answer === null}>Comprobar</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
