import { useEffect, useRef, useState } from 'react'
import { CONTACT_URL, CONTACT_HANDLE } from './config.js'
import {
  clamp,
  prefersReducedMotion,
  useInView,
  useScrollProgress,
  useTween,
  useScrolledPast,
} from './hooks.js'

/* ---------- kichik yordamchilar ---------- */

function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, inView] = useInView(0.15)
  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? 'in' : ''} ${className}`}
      style={{ '--d': `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

function Head({ n, label, children }) {
  return (
    <div className="head">
      <Reveal className="kicker">
        ({n}) {label}
      </Reveal>
      <Reveal as="h2" delay={90}>
        {children}
      </Reveal>
    </div>
  )
}

function Button({ children, className = '' }) {
  return (
    <a className={`btn ${className}`} href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
      <span>{children}</span>
      <span className="btn-arrow" aria-hidden="true">→</span>
    </a>
  )
}

/* ---------- 1. Hero: kechqurundan tunga ---------- */

const START = 18 * 60
const END = 26 * 60 + 47 // 02:47
const DURATION = 6500

const notes = [
  { name: 'Dilnoza', text: "Reklamadagisi hali bormi?", at: 0.28 },
  { name: 'Jasur', text: 'Chilonzorga yetkazib berasizmi?', at: 0.4 },
  { name: 'Malika', text: 'Kurs qachon boshlanadi?', at: 0.52 },
  { name: 'Sardor', text: 'Narxi qancha? Chegirma bormi', at: 0.64 },
  { name: 'Aziza', text: "Ertaga olib kelsangiz bo'ladimi", at: 0.76 },
]

const stars = Array.from({ length: 46 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 9301 + n * 49297) + 1) / 2) % 1
  return { x: r(1) * 100, y: r(2) * 70, s: 1 + r(3) * 2, d: r(4) * 4 }
})

function clockFromT(t) {
  const m = Math.round(START + (END - START) * t) % (24 * 60)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

function Hero() {
  const [t, setT] = useState(() => (prefersReducedMotion() ? 1 : 0))

  useEffect(() => {
    if (prefersReducedMotion()) return
    let raf
    let start
    const tick = (now) => {
      start ??= now
      const k = clamp((now - start) / DURATION)
      setT(1 - Math.pow(1 - k, 2.4))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    const id = setTimeout(() => (raf = requestAnimationFrame(tick)), 900)
    return () => {
      clearTimeout(id)
      cancelAnimationFrame(raf)
    }
  }, [])

  const night = clamp((t - 0.05) / 0.55)
  const done = t >= 1

  return (
    <header className="hero" style={{ '--n': night }}>
      <div className="sky" aria-hidden="true">
        <div className="sun" />
        <div className="moon" />
        <div className="stars">
          {stars.map((s, i) => (
            <i
              key={i}
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }}
            />
          ))}
        </div>
      </div>

      <nav className="nav wrap">
        <a className="logo" href="#">
          <b>AI Sotuvchi</b>
          <span>/ Zingo Tech</span>
        </a>
        <a className="nav-link" href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
          {CONTACT_HANDLE} ↗
        </a>
      </nav>

      <div className="hero-main wrap">
        <h1>
          <span className="line"><span style={{ '--d': '0ms' }}>Siz uxlaysiz.</span></span>
          <span className="line">
            <span style={{ '--d': '140ms' }}>
              Sotuv <em>uxlamaydi.</em>
            </span>
          </span>
        </h1>

        <ul className="notes" aria-label="Kechasi kelgan xabarlar">
          {[...notes].reverse().map((n) => (
            <li key={n.name} className={`note ${t >= n.at ? 'on' : ''} ${t >= n.at + 0.1 ? 'replied' : ''}`}>
              <div className="note-top">
                <span>TELEGRAM</span>
                <span>{clockFromT(n.at)}</span>
              </div>
              <b>{n.name}</b>
              <p>{n.text}</p>
              <span className="note-done">✓✓ javob berildi</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="hero-foot wrap">
        <p className="hero-lead">
          O'z Telegram akkauntingizdan mijozlarga 24/7 javob beradi va tayyor mijozni operatorga topshiradi.
        </p>

        <div className="hero-cta">
          <Button>Ariza qoldirish</Button>
          <div className="annot" aria-hidden="true">
            <svg viewBox="0 0 120 60" fill="none">
              <path d="M112 8 C 80 6, 40 14, 14 46" />
              <path d="M8 34 L 14 47 L 28 42" />
            </svg>
            <span>bot emas — o'z akkauntingiz</span>
          </div>
        </div>

        <dl className="stats">
          <div>
            <dt>Soat</dt>
            <dd className={done ? 'blink' : ''}>{clockFromT(t)}</dd>
          </div>
          <div>
            <dt>Javob berildi</dt>
            <dd>{Math.round(t * 137)}</dd>
          </div>
          <div>
            <dt>Kutib qolgan</dt>
            <dd>0</dd>
          </div>
        </dl>
      </div>
    </header>
  )
}

/* ---------- 2. Kesishgan lentalar ---------- */

const asks = [
  'Narxi qancha?',
  'Hali bormi?',
  "Kartaga o'tkazsam bo'ladimi?",
  'Qimmat-ku…',
  "O'ylab ko'raman",
  'Ertaga yetkazasizmi?',
  'Chegirma bormi?',
  'Manzilingiz qayerda?',
]

function Bands() {
  const row = (list) =>
    [...list, ...list].map((w, i) => (
      <span key={i}>
        {w}
        <i aria-hidden="true">✳</i>
      </span>
    ))
  return (
    <div className="bands" aria-hidden="true">
      <div className="band band-b">
        <div className="track">{row([...asks].reverse())}</div>
      </div>
      <div className="band band-a">
        <div className="track">{row(asks)}</div>
      </div>
    </div>
  )
}

/* ---------- 3. Muammo: so'zlar scroll bilan yonadi ---------- */

const statement =
  "Mijoz yozadi. Javob *ertalab* boradi. Mijoz esa allaqachon *raqobatchida.*"

const segments = [
  { t: 'Tur firmalar', d: "Hamma birdan yozadi — ulgurib bo'lmaydi." },
  { t: "Onlayn do'konlar", d: "Kechasi yozganlar ertalabgacha ketadi." },
  { t: 'Kurslar', d: "So'raganlar ko'p, yoziladiganlar oz." },
  { t: 'Xizmatlar', d: 'Operator 2–3 chatga zo\'rg\'a ulguradi.' },
]

function Problem() {
  const ref = useRef(null)
  const p = useScrollProgress(ref, (r, vh) => (vh * 0.8 - r.top) / (r.height * 0.9))
  const words = statement.split(' ')
  return (
    <section className="problem wrap">
      <Reveal className="kicker">(01) Muammo</Reveal>
      <p ref={ref} className="statement">
        {words.map((w, i) => {
          const hot = w.startsWith('*')
          return (
            <span key={i} className={`w ${p > i / words.length ? 'lit' : ''} ${hot ? 'hot' : ''}`}>
              {w.replaceAll('*', '')}{' '}
            </span>
          )
        })}
      </p>

      <div className="rows">
        {segments.map((s, i) => (
          <Reveal className="row" key={s.t} delay={i * 80}>
            <span className="row-n">0{i + 1}</span>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------- 4. Qanday ishlaydi: scroll bilan suhbat ---------- */

const storySteps = [
  { t: 'Mijoz yozadi', d: 'Istalgan vaqtda — hatto tunda.', note: '02:47. Hamma uxlayapti.', lead: 'yangi' },
  { t: 'Soniyalarda javob', d: 'Narx va shartlar — darhol.', note: 'Bir necha soniyada.', lead: 'yangi' },
  { t: "E'tiroz bilan ishlaydi", d: '"Qimmat" bilan suhbat tugamaydi.', note: '"Qimmat" — hali "yo\'q" emas.', lead: 'iliq' },
  { t: 'Leadni saralaydi', d: 'Issiq, iliq yoki sovuq.', note: 'Issiq lead!', lead: 'issiq' },
  { t: 'Operator yopadi', d: "Tayyor mijoz operatorga o'tadi.", note: 'Bu operator. Mijoz sezmadi.', lead: 'operatorda' },
]

const messages = [
  { s: 0, me: true, text: "Assalomu alaykum. Reklamangizni ko'rdim, hali bormi?", time: '02:47' },
  { s: 1, text: 'Va alaykum assalom! Ha, bor 🙂 Sizni aynan nima qiziqtiryapti?', time: '02:47' },
  { s: 1, me: true, text: 'Narxi va shartlari. Qachon boshlasa bo\'ladi?', time: '02:48' },
  { s: 1, text: "Narxi — 1 200 000 so'm. Shu haftada boshlaymiz.", time: '02:48' },
  { s: 2, me: true, text: "Qimmatroq ekan… o'ylab ko'raman", time: '02:49' },
  { s: 2, text: "Tushunaman. Narxga nimalar kirishini aytib beraymi? Ko'pchilik shundan keyin qaror qiladi.", time: '02:49' },
  { s: 3, me: true, text: 'Ayting. Mos kelsa, olaman', time: '02:50' },
  { s: 4, text: 'Xayrli tong! Ism va raqamingizni qoldiring — rasmiylashtiramiz.', time: '09:02' },
]

function Story() {
  const ref = useRef(null)
  const p = useScrollProgress(ref, (r, vh) => -r.top / (r.height - vh))
  const step = Math.min(storySteps.length - 1, Math.floor(p * storySteps.length))
  const cur = storySteps[step]
  const shown = messages.filter((m) => m.s <= step)
  const last = shown[shown.length - 1]

  return (
    <section className="story" ref={ref} id="qanday">
      <div className="story-stick wrap">
        <div className="story-text">
          <span className="kicker">(02) Qanday ishlaydi</span>
          <div className="story-step" key={step}>
            <span className="story-count">
              0{step + 1}<small>/0{storySteps.length}</small>
            </span>
            <h3>{cur.t}</h3>
            <p>{cur.d}</p>
          </div>
          <div className="progress">
            {storySteps.map((_, i) => (
              <i key={i} style={{ '--f': clamp(p * storySteps.length - i) }} />
            ))}
          </div>
        </div>

        <div className="phone-wrap">
          <div className="story-note" key={`n${step}`}>{cur.note}</div>
          <div className="phone">
            <div className="phone-head">
              <span className="ph-avatar">SB</span>
              <div>
                <b>Sizning biznesingiz</b>
                <small>{last?.me ? 'yozmoqda…' : 'online'}</small>
              </div>
            </div>
            <div className="phone-body">
              {shown.map((m, i) => (
                <div key={i} className={`bubble ${m.me ? 'me' : ''}`}>
                  {m.text}
                  <time>
                    {m.time}
                    {m.me && ' ✓✓'}
                  </time>
                </div>
              ))}
            </div>
          </div>
          <div className={`lead-chip lead-${step}`} key={`c${step}`}>
            Lead: <b>{cur.lead}</b>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 5. Raqamlar ---------- */

const specs = [
  { big: '24/7', d: 'Tunda ham, bayramda ham.' },
  { big: '100+', d: 'Suhbat bir vaqtda.' },
  { big: '0', d: "Bot yo'q — o'z akkauntingiz." },
  { big: '1', d: "Panel — hammasini o'zingiz sozlaysiz." },
]

function Specs() {
  return (
    <section className="specs-sec wrap">
      <Head n="03" label="Imkoniyatlar">
        Charchamaydi. <em>Unutmaydi.</em> Kechikmaydi.
      </Head>
      <div className="specs">
        {specs.map((s, i) => (
          <Reveal className="spec" key={s.big} delay={i * 110}>
            <b>{s.big}</b>
            <p>{s.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------- 5b. Haqiqiy panel ---------- */

const shots = [
  {
    key: 'chat',
    tab: 'Chatlar',
    src: '/shots/chat.webp',
    d: "AI mijoz bilan yozishadi, narxni aytadi va bronga olib boradi.",
    fx: '58%',
  },
  {
    key: 'leads',
    tab: 'Leadlar',
    src: '/shots/leads.webp',
    d: 'Har bir mijozga baho: qizigan, iliq, sovuq. Kim nima istaydi — bir qarashda.',
    fx: '30%',
  },
  {
    key: 'ai',
    tab: 'AI sozlamalari',
    src: '/shots/ai.webp',
    d: "Ism, ohang, javob uzunligi — o'zingiz sozlaysiz.",
    fx: '22%',
  },
]

function Panel() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [ref, inView] = useInView(0.25)

  useEffect(() => {
    if (!inView || paused || prefersReducedMotion()) return
    const id = setTimeout(() => setActive((a) => (a + 1) % shots.length), 6000)
    return () => clearTimeout(id)
  }, [active, inView, paused])

  const pick = (i) => {
    setActive(i)
    setPaused(true)
  }

  return (
    <section className="panel-sec wrap">
      <Head n="04" label="Panel">
        Haqiqiy panel. <em>Haqiqiy</em> mijozlar.
      </Head>

      <div className="panel-tabs" role="tablist">
        {shots.map((s, i) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={i === active}
            className={`panel-tab ${i === active ? 'on' : ''} ${paused ? 'paused' : ''}`}
            onClick={() => pick(i)}
          >
            <span className="panel-tab-n">0{i + 1}</span>
            {s.tab}
            <i className="panel-tab-bar" />
          </button>
        ))}
      </div>

      <div ref={ref} className={`panel-frame ${inView ? 'in' : ''}`}>
        <div className="panel-bar" aria-hidden="true">
          <span />
          <span />
          <span />
          <em>panel · {shots[active].tab.toLowerCase()}</em>
        </div>
        <div className="panel-view">
          {shots.map((s, i) => (
            <img
              key={s.key}
              src={s.src}
              alt={`AI Sotuvchi paneli — ${s.tab}`}
              width="1440"
              height="900"
              loading="lazy"
              className={i === active ? 'on' : ''}
              style={{ '--fx': s.fx }}
            />
          ))}
        </div>
      </div>

      <div className="panel-foot">
        <p key={active} className="panel-desc">
          {shots[active].d}
        </p>
        <span className="panel-note">Haqiqiy ekran · mijoz ismlari o'zgartirilgan</span>
      </div>
    </section>
  )
}

/* ---------- 6. Kalkulyator ---------- */

function Field({ label, value, min, max, step, onChange, format }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <label className="field">
      <span className="field-top">
        <span>{label}</span>
        <output>{format(value)}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--p': `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  )
}

const fmt = (n) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ')

function Calculator() {
  const [daily, setDaily] = useState(40)
  const [lost, setLost] = useState(25)
  const [check, setCheck] = useState(150)

  const lostClients = (daily * 30 * lost) / 100
  const money = lostClients * 0.1 * check
  const shown = useTween(money)
  const share = money > 0 ? Math.max(1, Math.round((200 / money) * 100)) : 0

  return (
    <section className="calc">
      <div className="wrap">
        <Head n="05" label="Hisob-kitob">
          $200 qimmatmi? <em>Keling, hisoblaymiz.</em>
        </Head>
        <div className="calc-grid">
          <Reveal className="calc-fields">
            <Field label="Kuniga yozadiganlar" value={daily} min={5} max={300} step={5} onChange={setDaily} format={(v) => v} />
            <Field label="Javobsiz ketadiganlar" value={lost} min={5} max={60} step={5} onChange={setLost} format={(v) => `${v}%`} />
            <Field label="O'rtacha chek" value={check} min={10} max={2000} step={10} onChange={setCheck} format={(v) => `$${fmt(v)}`} />
          </Reveal>
          <Reveal className="calc-result" delay={120}>
            <span>Oylik yo'qotish</span>
            <strong>${fmt(shown)}</strong>
            <div className="calc-facts">
              <div>
                <b>{fmt(lostClients)}</b>
                <small>javobsiz suhbat / oy</small>
              </div>
              <div>
                <b>{money >= 200 ? `${share}%` : '—'}</b>
                <small>{money >= 200 ? "$200 shu summaning" : 'hozircha kerak emas'}</small>
              </div>
            </div>
            <small className="calc-note">Taxminiy: 10% sotib olish ehtimoli bilan.</small>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------- 7. Narx: chek ---------- */

const receiptRows = [
  ['Sotuvchi (sozlash bilan)', '✓'],
  ['Telegram akkauntga ulash', '✓'],
  ['Lead filtri: issiq/iliq/sovuq', '✓'],
  ['Operatorga ulash', '✓'],
  ['Admin panel', '✓'],
  ['Telegram Premium, 1 yil', "SOVG'A"],
]

function Offer() {
  const [ref, inView] = useInView(0.3)
  const today = new Date().toLocaleDateString('ru-RU')
  return (
    <section className="offer wrap" id="narx">
      <div className="offer-copy">
        <Head n="06" label="Narx">
          Bir marta to'laysiz. <em>Natija bo'lmasa</em> — yarmi qaytadi.
        </Head>
        <Reveal as="p" delay={150}>
          KPI birga belgilanadi. Bajarilmasa — 50% qaytariladi. Shartnoma bilan.
        </Reveal>
        <Reveal delay={220}>
          <Button>Buyurtma berish</Button>
        </Reveal>
      </div>

      <div ref={ref} className="receipt-wrap">
      <div className={`receipt ${inView ? 'in' : ''}`}>
        <div className="r-head">
          <b>ZINGO TECH</b>
          <span>Buyurtma № 0001</span>
          <span>{today}</span>
        </div>
        <ul>
          {receiptRows.map(([k, v]) => (
            <li key={k}>
              <span>{k}</span>
              <i />
              <span>{v}</span>
            </li>
          ))}
        </ul>
        <div className="r-total">
          <span>JAMI</span>
          <b>$200</b>
        </div>
        <p className="r-foot">bir martalik o'rnatish</p>
        <div className="stamp">
          Kafolat
          <b>50%</b>
          qaytariladi
        </div>
      </div>
      </div>
    </section>
  )
}

/* ---------- 8. Savollar ---------- */

const faqs = [
  { q: 'Bu Telegram botmi?', a: "Yo'q. O'z akkauntingizda ishlaydi." },
  { q: 'Mijozlar sezadimi?', a: "Suhbat tabiiy boradi. Real keysda mijozlar sezmagan." },
  { q: 'Operatorlar kerakmi?', a: 'Ha. Ular faqat tayyor mijoz bilan sotuvni yopadi.' },
  { q: "O'zim sozlay olamanmi?", a: 'Ha. Narx, mahsulot va uslub — admin panelda.' },
  { q: "Natija bo'lmasa?", a: "KPI bajarilmasa, 50% qaytariladi." },
]

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="faq wrap">
      <Head n="07" label="Savollar">
        Odatda <em>shularni</em> so'rashadi
      </Head>
      <div className="faq-list">
        {faqs.map((f, i) => (
          <Reveal className={`faq-row ${open === i ? 'open' : ''}`} key={f.q} delay={i * 60}>
            <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              <span className="faq-n">0{i + 1}</span>
              <span>{f.q}</span>
              <span className="faq-x" aria-hidden="true" />
            </button>
            <div className="faq-a">
              <p>{f.a}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------- 9. Yakuniy CTA ---------- */

function Magnet() {
  const ref = useRef(null)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2
    const y = e.clientY - r.top - r.height / 2
    ref.current.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`
  }
  const leave = () => (ref.current.style.transform = '')
  return (
    <a
      ref={ref}
      className="magnet"
      href={CONTACT_URL}
      target="_blank"
      rel="noopener noreferrer"
      onMouseMove={move}
      onMouseLeave={leave}
    >
      <span>
        Ha, yozadi
        <small>{CONTACT_HANDLE}</small>
        <i aria-hidden="true">↗</i>
      </span>
    </a>
  )
}

function Final() {
  return (
    <section className="final">
      <div className="wrap">
        <Reveal as="h2">
          Telegram'ingizga kuniga <em>20 tadan ko'p</em> mijoz yozadimi?
        </Reveal>
        <div className="final-row">
          <Reveal as="p" delay={150}>
            Yo'q bo'lsa — hozircha kerak emas. Rostini aytdik.
          </Reveal>
          <Reveal delay={250}>
            <Magnet />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const [ref, inView] = useInView(0.3)
  const word = 'sotuvchi'
  return (
    <footer className="footer">
      <div className="wrap">
        <div ref={ref} className={`footer-word ${inView ? 'in' : ''}`} aria-label="AI Sotuvchi">
          {word.split('').map((c, i) => (
            <span key={i} style={{ '--i': i }}>
              {c}
            </span>
          ))}
          <span className="dot" style={{ '--i': word.length }}>.</span>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Zingo Tech</span>
          <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
            Telegram: {CONTACT_HANDLE} ↗
          </a>
        </div>
      </div>
    </footer>
  )
}

const heroHeight = () => window.innerHeight * 0.9

function FloatingCta() {
  const past = useScrolledPast(heroHeight)
  return (
    <a
      className={`float-cta ${past ? 'show' : ''}`}
      href={CONTACT_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      <i aria-hidden="true" /> Ariza qoldirish
    </a>
  )
}

export default function App() {
  return (
    <>
      <Hero />
      <main>
        <Bands />
        <Problem />
        <Story />
        <Specs />
        <Panel />
        <Calculator />
        <Offer />
        <Faq />
        <Final />
      </main>
      <Footer />
      <FloatingCta />
    </>
  )
}
