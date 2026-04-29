import { useEffect, useRef, useState } from "react";

const schedule = [
  {
    time: "16:30",
    title: "Сбор гостей",
    text: "Встречаемся, обнимаемся и настраиваемся на вечер в красивом кругу."
  },
  {
    time: "17:00",
    title: "Церемония",
    text: "Скажем друг другу самое важное и будем рады видеть вас рядом."
  },
  {
    time: "18:00",
    title: "Праздничный ужин",
    text: "Теплые слова, музыка, ужин и разговоры, которые хочется запомнить."
  },
  {
    time: "21:30",
    title: "Свадебный торт",
    text: "Сладкий финал официальной части и еще немного сияния этого дня."
  }
];

const palette = ["#fff8f8", "#f6dce2", "#e9aebb", "#b85f75", "#6f1730"];
const telegramFallbackUrl = "https://t.me/urlifeuselessugonnatilldie";

function createRsvpMessage(guest, answer, note = "") {
  const lines = [
    `Здравствуйте! ${guest}: ${answer} на свадьбе Данила и Ангелины 27 июля 2027.`
  ];

  if (note) {
    lines.push(`Комментарий: ${note}`);
  }

  return lines.join("\n");
}

function useReveal() {
  useEffect(() => {
    const nodes = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );

    nodes.forEach((node, index) => {
      node.style.transitionDelay = `${Math.min(index * 45, 220)}ms`;
      observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);
}

function useInitialHashScroll() {
  useEffect(() => {
    if (!window.location.hash) return;

    const targetId = decodeURIComponent(window.location.hash.slice(1));
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView();
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);
}

function useScrollMotion(timelineRef) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const parallaxNodes = document.querySelectorAll("[data-parallax]");
    let ticking = false;

    const updateMotion = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 24);

      parallaxNodes.forEach((node) => {
        const speed = Number(node.dataset.parallax || 0);
        const rect = node.parentElement.getBoundingClientRect();
        const shift = rect.top * speed;
        node.style.transform = `translate3d(0, ${shift}px, 0) scale(1.06)`;
      });

      if (timelineRef.current) {
        const rect = timelineRef.current.getBoundingClientRect();
        const viewport = window.innerHeight;
        const total = rect.height + viewport * 0.42;
        const viewed = viewport * 0.74 - rect.top;
        const progress = Math.max(0, Math.min(1, viewed / total));
        timelineRef.current.style.setProperty("--progress", `${progress * 100}%`);
      }

      ticking = false;
    };

    const requestMotion = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateMotion);
        ticking = true;
      }
    };

    window.addEventListener("scroll", requestMotion, { passive: true });
    window.addEventListener("resize", requestMotion);
    updateMotion();

    return () => {
      window.removeEventListener("scroll", requestMotion);
      window.removeEventListener("resize", requestMotion);
    };
  }, [timelineRef]);

  return isScrolled;
}

function PetalField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let petals = [];
    let width = 0;
    let height = 0;
    let animationFrame = 0;

    const resizeCanvas = () => {
      const ratio = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const createPetals = () => {
      const amount = Math.min(54, Math.max(24, Math.round(width / 26)));
      petals = Array.from({ length: amount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1.8 + Math.random() * 4.6,
        speed: 0.22 + Math.random() * 0.72,
        drift: -0.28 + Math.random() * 0.56,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.18 + Math.random() * 0.42
      }));
    };

    const drawPetals = () => {
      ctx.clearRect(0, 0, width, height);

      petals.forEach((petal) => {
        petal.phase += 0.012;
        petal.y += petal.speed;
        petal.x += petal.drift + Math.sin(petal.phase) * 0.18;

        if (petal.y > height + 20) {
          petal.y = -20;
          petal.x = Math.random() * width;
        }

        if (petal.x < -20) petal.x = width + 20;
        if (petal.x > width + 20) petal.x = -20;

        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.rotate(Math.sin(petal.phase) * 0.9);
        ctx.fillStyle = `rgba(255, 226, 235, ${petal.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.size * 0.56, petal.size * 1.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animationFrame = window.requestAnimationFrame(drawPetals);
    };

    const startCanvas = () => {
      if (prefersReducedMotion.matches) return;
      resizeCanvas();
      createPetals();
      drawPetals();
    };

    const handleResize = () => {
      resizeCanvas();
      createPetals();
    };

    const handleMotionPreference = () => {
      if (prefersReducedMotion.matches) {
        window.cancelAnimationFrame(animationFrame);
        ctx.clearRect(0, 0, width, height);
      } else {
        startCanvas();
      }
    };

    window.addEventListener("resize", handleResize);
    prefersReducedMotion.addEventListener("change", handleMotionPreference);
    startCanvas();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", handleResize);
      prefersReducedMotion.removeEventListener("change", handleMotionPreference);
    };
  }, []);

  return <canvas ref={canvasRef} className="petal-field" aria-hidden="true" />;
}

function Header({ isScrolled }) {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className={`site-header ${isScrolled ? "is-scrolled" : ""}`}>
      <a className="brand" href="#top" aria-label="К началу страницы">
        D & A
      </a>
      <nav className={`nav ${isOpen ? "is-open" : ""}`} aria-label="Навигация">
        <a href="#story" onClick={closeMenu}>
          Приглашение
        </a>
        <a href="#schedule" onClick={closeMenu}>
          Программа
        </a>
        <a href="#place" onClick={closeMenu}>
          Локация
        </a>
        <a href="#rsvp" onClick={closeMenu}>
          Ответить
        </a>
      </nav>
      <button
        className={`menu-button ${isOpen ? "is-open" : ""}`}
        type="button"
        aria-label="Открыть меню"
        onClick={() => setIsOpen((value) => !value)}
      >
        <span></span>
        <span></span>
      </button>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-media"></div>
      <div className="hero-shade"></div>
      <div className="hero-content">
        <p className="eyebrow hero-kicker">Приглашение на свадьбу</p>
        <h1 id="hero-title">
          <span className="name-line name-line-top">
            Данил <span className="ampersand">&</span>
          </span>
          <span className="name-line">Ангелина</span>
        </h1>
        <p className="hero-date">27 июля 2027</p>
        <div className="hero-actions">
          <a className="button button-light" href="#rsvp">
            Ответить на приглашение
          </a>
          <a className="button button-ghost" href="#schedule">
            Программа дня
          </a>
        </div>
      </div>
      <div className="scroll-cue" aria-hidden="true">
        <span></span>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section className="intro section-grid" id="story">
      <div className="section-copy" data-reveal>
        <p className="eyebrow">Дорогие гости</p>
        <h2>Будем счастливы видеть вас рядом в этот день.</h2>
        <p>
          Мы собираем самых близких людей, чтобы вместе прожить вечер с музыкой,
          теплом, улыбками и моментами, которые останутся с нами надолго.
        </p>
      </div>
      <div className="date-panel" data-reveal>
        <span className="save">сохраните дату</span>
        <div className="date-line">
          <strong>27</strong>
          <span>07</span>
          <strong>27</strong>
        </div>
        <div className="mini-calendar" aria-label="Календарь июля 2027">
          <span>Пн</span>
          <span>Вт</span>
          <span>Ср</span>
          <span>Чт</span>
          <span>Пт</span>
          <span>Сб</span>
          <span>Вс</span>
          <i>26</i>
          <i className="selected">27</i>
          <i>28</i>
          <i>29</i>
          <i>30</i>
          <i>31</i>
          <i>1</i>
        </div>
        <p>начало в 16:30</p>
      </div>
    </section>
  );
}

function Ticker() {
  return (
    <section className="ticker" aria-label="Дата свадьбы">
      <div className="ticker-track">
        <span>Данил и Ангелина</span>
        <span>27.07.2027</span>
        <span>ждем вас</span>
        <span>Данил и Ангелина</span>
        <span>27.07.2027</span>
        <span>ждем вас</span>
      </div>
    </section>
  );
}

function Schedule({ timelineRef }) {
  return (
    <section className="schedule" id="schedule">
      <div className="section-heading" data-reveal>
        <p className="eyebrow">Программа дня</p>
        <h2>Все главное - в спокойном, красивом ритме.</h2>
      </div>

      <div className="timeline" data-timeline ref={timelineRef}>
        <div className="timeline-progress" aria-hidden="true"></div>
        {schedule.map((item) => (
          <article className="timeline-item" data-reveal key={item.time}>
            <time>{item.time}</time>
            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Details() {
  return (
    <section className="details section-grid">
      <div className="dress-code" data-reveal>
        <p className="eyebrow">Пожелания</p>
        <h2>Будем рады нежной палитре с бордовым акцентом.</h2>
        <div className="swatches" aria-label="Цветовая палитра">
          {palette.map((tone) => (
            <span style={{ "--tone": tone }} key={tone}></span>
          ))}
        </div>
        <p>
          Если вам близка идея общего настроения, выбирайте белые, розовые,
          пудровые и бордовые оттенки. А главное украшение вечера - вы.
        </p>
      </div>

      <div className="wish-list" data-reveal>
        <h3>О подарках</h3>
        <p>
          Если захотите порадовать нас без цветов, будем благодарны за бутылочку
          вина или вклад в наше первое семейное путешествие.
        </p>
      </div>
    </section>
  );
}

function Place() {
  return (
    <section className="place" id="place">
      <div className="place-photo" data-parallax="-0.08" aria-hidden="true"></div>
      <div className="place-content" data-reveal>
        <p className="eyebrow">Где встречаемся</p>
        <h2>Челябинск</h2>
        <p>ул. Карла Маркса, д. 131</p>
        <a
          className="button button-dark"
          href="https://yandex.ru/maps/?text=%D0%A7%D0%B5%D0%BB%D1%8F%D0%B1%D0%B8%D0%BD%D1%81%D0%BA%2C%20%D1%83%D0%BB.%20%D0%9A%D0%B0%D1%80%D0%BB%D0%B0%20%D0%9C%D0%B0%D1%80%D0%BA%D1%81%D0%B0%2C%20%D0%B4.%20131"
          target="_blank"
          rel="noreferrer"
        >
          Построить маршрут
        </a>
      </div>
    </section>
  );
}

function Rsvp() {
  const [note, setNote] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNote("");
    setIsSending(true);

    const form = event.currentTarget;
    const formData = new FormData(event.currentTarget);
    const guest = formData.get("guest").trim();
    const answer = formData.get("answer");
    const noteText = String(formData.get("note") || "").trim();
    const message = createRsvpMessage(guest, answer, noteText);

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ guest, answer, note: noteText })
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Could not send invitation reply");
      }

      await navigator.clipboard.writeText(message);
      setNote("Спасибо! Мы получили ваш ответ и уже очень ждем встречи.");
      form.reset();
    } catch (error) {
      console.error(error);
      try {
        await navigator.clipboard.writeText(message);
        setNote("Не получилось отправить ответ автоматически. Текст скопирован, мы открыли чат для ручной отправки.");
      } catch {
        setNote(`Не получилось отправить ответ автоматически. Напишите нам: ${message}`);
      }
      window.open(telegramFallbackUrl, "_blank", "noopener,noreferrer");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="rsvp" id="rsvp">
      <div className="rsvp-inner" data-reveal>
        <p className="eyebrow">Будете с нами?</p>
        <h2>Пожалуйста, дайте знать до 1 июля.</h2>
        <p className="rsvp-copy">
          Так нам будет легче подготовить для каждого гостя место, бокал и
          немного заботы.
        </p>
        <form className="rsvp-form" onSubmit={handleSubmit}>
          <label>
            <span>Ваше имя</span>
            <input name="guest" type="text" placeholder="Например, Анна" required />
          </label>
          <label>
            <span>Ваш ответ</span>
            <select name="answer" required defaultValue="Буду с радостью">
              <option value="Буду с радостью">Буду с радостью</option>
              <option value="Буду с парой">Буду с парой</option>
              <option value="К сожалению, не получится">
                К сожалению, не получится
              </option>
            </select>
          </label>
          <label className="form-field-wide">
            <span>Пожелание или комментарий</span>
            <textarea
              name="note"
              rows="3"
              placeholder="Например, буду после 18:00 или хочу передать пару теплых слов"
            ></textarea>
          </label>
          <button className="button button-light" type="submit" disabled={isSending}>
            {isSending ? "Отправляем..." : "Отправить ответ"}
          </button>
        </form>
        <p className="form-note" role="status">
          {note}
        </p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <span>Данил & Ангелина</span>
      <span>27 июля 2027</span>
    </footer>
  );
}

export default function App() {
  const timelineRef = useRef(null);
  useInitialHashScroll();
  useReveal();
  const isScrolled = useScrollMotion(timelineRef);

  return (
    <>
      <PetalField />
      <Header isScrolled={isScrolled} />
      <main id="top">
        <Hero />
        <Intro />
        <Ticker />
        <Schedule timelineRef={timelineRef} />
        <Details />
        <Place />
        <Rsvp />
      </main>
      <Footer />
    </>
  );
}
