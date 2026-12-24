import { useEffect, useRef, useState } from 'react';
import SplitText from './rb/SplitText';
import CountUp from './rb/CountUp';
import AnimatedContent from './rb/AnimatedContent';
import SpotlightCard from './rb/SpotlightCard';
import PillNav from './rb/PillNav';
import StaggeredMenu from './rb/StaggeredMenu';
import Carousel from './rb/Carousel';
import CoverageMap from './CoverageMap';

const img = n => `img/${n}`;
const NAVY = '#00124e';
const RED = '#cf2e26';

const NAV = [
  { label: 'Números', href: '#numeros' },
  { label: 'Por qué TDU', href: '#por-que' },
  { label: 'Soluciones', href: '#soluciones' },
  { label: 'Cobertura', href: '#cobertura' }
];

// Secciones que, al scrollear, encienden el ítem del menú que las contiene
const SPY_GROUP = { valores: 'por-que' };

const NUMEROS = [
  [62, 'unidades propias + 7 fleteros'],
  [1100, 'viajes por mes'],
  [4500, 'puntos de entrega'],
  [70000, 'km recorridos por mes'],
  [8500, 'pallets por mes en cross docking'],
  [5000, 'pallets de capacidad de almacenamiento']
];

const SOLUCIONES = [
  ['Transporte urbano', 'Transporte de carga en entornos urbanos con flota propia.', '05-sol-transporte-urbano', ['62 unidades propias y 7 fleteros', 'Flota diseñada para moverse en la ciudad', 'Unidades de back up ante imprevistos']],
  ['Distribución y última milla', 'Entregas B2B a puntos de venta.', '05-sol-ultima-milla', ['4.500 puntos de entrega', '1.100 viajes por mes', 'Manejo de ventanas horarias y restricciones de carga']],
  ['Logística inversa', 'Envases retornables y devoluciones de puntos de venta.', '05-sol-logistica-inversa', ['Retiro de envases retornables', 'Gestión de devoluciones desde el punto de venta']],
  ['Cross docking', 'Transferencia ágil entre recepción y despacho.', '05-sol-cross-docking', ['8.500 pallets por mes en cross docking', 'Menos tiempo de stock entre recepción y despacho']],
  ['Trazabilidad', 'Seguimiento de cada unidad con LoJack y telemetría.', '05-sol-trazabilidad', ['Rastreo satelital y telemetría', 'Supervisores de ruta', 'Información casi en tiempo real para el cliente']],
  ['Almacenamiento y depósito', '5.000 pallets y gestión del depósito del cliente.', '05-sol-almacenamiento', ['28.000 m² de depósito', 'Capacidad para 5.000 pallets', 'Gestión del depósito del cliente']],
  ['Entregas en el día', 'Pedidos urgentes en el día con flota propia y back up.', '05-sol-entregas-en-el-dia', ['Preparación y entrega en menos de 24 h', 'Flota propia y unidades de back up']],
  ['Cobranza y rendición', 'Cobro en el punto de entrega y rendición al cliente.', '05-sol-cobranza-rendicion', ['Cobro en el punto de entrega', 'Rendición al cliente']],
  ['Gestión operativa', 'Planificación, supervisión y medición de la operación.', '05-sol-gestion-operativa', ['Planificación de rutas y recursos', 'Supervisión diaria', 'Medición de la operación']]
];

const VALORES = [
  ['Respeto', 'Actuamos con honestidad, transparencia y ética en cada decisión y acción que tomamos, construyendo confianza y respeto en todas nuestras relaciones. Asumimos la responsabilidad de nuestras acciones y compromisos, cumpliendo con nuestros deberes hacia la Empresa, la sociedad y el medio ambiente.'],
  ['Sostenibilidad', 'Tomamos decisiones y llevamos a cabo acciones que protegen y preservan nuestro entorno natural y social, promoviendo un ambiente inclusivo signado por la igualdad de oportunidades para cada colaborador y buscando un equilibrio duradero entre el éxito empresarial y el bienestar del planeta.'],
  ['Excelencia', 'Nos esforzamos incansablemente por alcanzar la perfección en todo lo que hacemos. Buscando la mejora continua, y la superación de expectativas.'],
  ['Innovación', 'Buscamos constantemente nuevas formas de abordar los desafíos y mejorar procesos para ofrecer soluciones creativas y vanguardistas. Exploramos nuevas perspectivas en busca de oportunidades, creando junto a clientes, socios y colaboradores soluciones conjuntas que sean innovadoras, efectivas y satisfactorias para todas las partes involucradas.']
];

const useMedia = q => {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
};

const useWidth = () => {
  const [w, setW] = useState(innerWidth);
  useEffect(() => {
    const on = () => setW(innerWidth);
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, []);
  return w;
};

// AnimatedContent con los valores que usamos en todo el sitio
const Reveal = ({ children, ...p }) => (
  <AnimatedContent distance={36} duration={0.9} ease="power3.out" threshold={0.12} {...p}>
    {children}
  </AnimatedContent>
);

const Note = ({ children, sup }) => <span className={'nt' + (sup ? ' sup' : '')}>{children}</span>;

const Eyebrow = ({ children }) => <div className="eyebrow">{children}</div>;

// Números: video institucional sin sonido, en loop. Se reproduce solo cuando está
// en pantalla. Con "reducir movimiento" activado, o si no carga, queda la foto.
function NumVideo() {
  const still = useMedia('(prefers-reduced-motion: reduce)');
  const ref = useRef(null);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const userPaused = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused.current) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [still, failed]);
  if (still || failed) {
    return <img className="wide" src={img('02-numeros-banda.webp')} alt="Patio del CD Santos Lugares con la flota TDU en los muelles" loading="lazy" />;
  }
  const toggle = () => {
    const el = ref.current;
    if (el.paused) { userPaused.current = false; el.play(); setPaused(false); }
    else { userPaused.current = true; el.pause(); setPaused(true); }
  };
  return (
    <div className="wide wvid">
      <video
        ref={ref}
        src={img('02-numeros-video.mp4')}
        poster={img('02-numeros-video-poster.webp')}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Video institucional: la flota TDU y el CD Santos Lugares en operación"
        onError={() => setFailed(true)}
      />
      <button type="button" className="wvid-btn" onClick={toggle} aria-label={paused ? 'Reproducir video' : 'Pausar video'}>
        {paused
          ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
          : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>}
      </button>
    </div>
  );
}

function Header({ active }) {
  return (
    <header className="hdr">
      <div className="wrap hd">
        <a className="logo" href="#inicio" aria-label="TDU, inicio">
          <img src={img('isotipo.svg')} alt="TDU Transporte y Distribución Urbana" width="153" height="154" />
        </a>
        <div className="navr">
          <PillNav
            items={NAV}
            activeHref={active}
            theme="light"
            size="lg"
            layout="joined"
            surface="glass"
            indicator="pill"
            highlightColor={NAVY}
            highlightTextColor="#ffffff"
            textColor={NAVY}
            collapse="never"
            ariaLabel="Principal"
          />
          <a className="btn red" href="#contacto">Contacto</a>
        </div>
      </div>
    </header>
  );
}

function MobileMenu() {
  return (
    <StaggeredMenu
      isFixed
      position="right"
      logoUrl={img('isotipo.svg')}
      colors={[RED, NAVY]}
      accentColor={RED}
      menuButtonColor={NAVY}
      openMenuButtonColor={NAVY}
      changeMenuColorOnOpen={false}
      displaySocials={false}
      displayItemNumbering
      items={[...NAV.map(n => ({ label: n.label, link: n.href, ariaLabel: n.label })), { label: 'Contacto', link: '#contacto', ariaLabel: 'Contacto' }, { label: 'Trabajá con nosotros', link: '#trabaja', ariaLabel: 'Trabajá con nosotros' }]}
    />
  );
}

function SolCard({ s, i, onOpen }) {
  return (
    <SpotlightCard
      className="card"
      theme="light"
      spotlightColor={NAVY}
      intensity={0.35}
      spotlightSize={260}
      borderGlow={0.8}
      style={{ '--spotlight-card-surface': '#ffffff' }}
    >
      <button type="button" className="card-btn" onClick={() => onOpen(i)} aria-haspopup="dialog">
        <div className="im"><img src={img(s[2] + '.webp')} alt="" loading="lazy" draggable={false} /></div>
        <div className="cb">
          <h3>{s[0]}</h3>
          <p>{s[1]}</p>
          <span className="more">Ver más</span>
        </div>
      </button>
    </SpotlightCard>
  );
}

function Soluciones({ onOpen }) {
  const mobile = useMedia('(max-width: 600px)');
  const w = useWidth();
  const cards = SOLUCIONES.map((s, i) => <SolCard key={s[0]} s={s} i={i} onOpen={onOpen} />);
  return (
    <section className="band" id="soluciones">
      <div className="wrap">
        <Note>SpotlightCard en cada card · Carousel en mobile</Note>
        <Note sup>Detalle de "Ver más" a completar con TDU</Note>
        <Reveal>
          <Eyebrow>Soluciones</Eyebrow>
          <h2>Soluciones para una distribución eficiente</h2>
        </Reveal>
        {mobile ? (
          <div className="scar">
            <Carousel
              items={cards}
              baseWidth={Math.min(420, w - 32)}
              aspectRatio={0.92}
              gap={14}
              radius={16}
              frame={false}
              effect="slide"
              indicator="dots"
              arrows
              draggable
              theme="light"
            />
          </div>
        ) : (
          <AnimatedContent className="sgrid" stagger={0.08} distance={30} duration={0.8} threshold={0.08}>
            {cards}
          </AnimatedContent>
        )}
      </div>
    </section>
  );
}

function SolDialog({ idx, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (idx !== null && !d.open) d.showModal();
    if (idx === null && d.open) d.close();
  }, [idx]);
  const s = idx !== null ? SOLUCIONES[idx] : null;
  const consult = () => {
    const t = document.getElementById('c-tipo');
    const m = document.getElementById('c-msg');
    if (t) t.value = 'Cotizar un servicio';
    if (m && !m.value) m.value = 'Me interesa: ' + s[0] + '. ';
    onClose();
  };
  return (
    <dialog ref={ref} aria-labelledby="dsol-t" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      {s && (
        <>
          <button className="x" onClick={onClose} aria-label="Cerrar">×</button>
          <img src={img(s[2] + '.webp')} alt={s[0]} />
          <div className="dlg">
            <Note sup>Texto de detalle provisorio, a validar con TDU</Note>
            <h3 id="dsol-t">{s[0]}</h3>
            <p>{s[1]}</p>
            <ul>{s[3].map(x => <li key={x}>{x}</li>)}</ul>
            <div className="row">
              <a className="btn red" href="#contacto" onClick={consult}>Consultar por este servicio</a>
              <button className="btn line" type="button" onClick={onClose}>Volver</button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  const submit = e => {
    e.preventDefault();
    const f = e.currentTarget;
    const bad = [...f.querySelectorAll('[required]')].filter(i => !i.checkValidity());
    bad.forEach(i => (i.style.borderColor = RED));
    if (bad.length) return bad[0].focus();
    f.reset();
    setSent(true);
    setTimeout(() => setSent(false), 6000);
  };
  const clear = e => (e.target.style.borderColor = '');
  return (
    <form id="fc" noValidate onSubmit={submit} onInput={clear} className={sent ? 'sent' : ''}>
      <h3>Envianos tu consulta</h3>
      <div className="f"><label htmlFor="c-nom">Nombre y apellido</label><input id="c-nom" name="nombre" autoComplete="name" required /></div>
      <div className="f"><label htmlFor="c-emp">Empresa</label><input id="c-emp" name="empresa" autoComplete="organization" /></div>
      <div className="f"><label htmlFor="c-mail">Mail</label><input id="c-mail" name="mail" type="email" autoComplete="email" required /></div>
      <div className="f"><label htmlFor="c-tipo">Tipo de consulta</label>
        <select id="c-tipo" name="tipo" defaultValue="">
          <option value="">Elegí una opción</option>
          <option>Cotizar un servicio</option><option>Transporte y distribución</option><option>Almacenamiento y cross docking</option><option>Proveedores</option><option>Otra consulta</option>
        </select>
      </div>
      <div className="f w"><label htmlFor="c-msg">Mensaje</label><textarea id="c-msg" name="mensaje" placeholder="Contanos sobre tu operación: volumen, zonas, frecuencia…" /></div>
      <span className="nt sup" style={{ gridColumn: '1/-1', justifySelf: 'start' }}>Opciones de "Tipo de consulta" a definir</span>
      <button className="btn red" type="submit">Enviar</button>
      <p className="ok" role="status">¡Gracias! Recibimos tu consulta y te respondemos a la brevedad. <small>(Prototipo: no se envía.)</small></p>
    </form>
  );
}

function CvDialog({ open, onClose }) {
  const ref = useRef(null);
  const [file, setFile] = useState('');
  const [sent, setSent] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const submit = e => {
    e.preventDefault();
    const f = e.currentTarget;
    const bad = [...f.querySelectorAll('[required]')].filter(i => !i.checkValidity());
    bad.forEach(i => (i.style.borderColor = RED));
    if (bad.length) return bad[0].focus();
    f.reset();
    setFile('');
    setSent(true);
    setTimeout(() => setSent(false), 6000);
  };
  return (
    <dialog ref={ref} aria-labelledby="dcv-t" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <button className="x" onClick={onClose} aria-label="Cerrar">×</button>
      <form id="fcv" noValidate onSubmit={submit} className={'flat' + (sent ? ' sent' : '')} onInput={e => (e.target.style.borderColor = '')}>
        <h3 id="dcv-t">Cargá tu CV</h3>
        <div className="f w"><label htmlFor="cv-nom">Nombre y apellido</label><input id="cv-nom" name="nombre" autoComplete="name" required /></div>
        <div className="f"><label htmlFor="cv-mail">Mail</label><input id="cv-mail" name="mail" type="email" autoComplete="email" required /></div>
        <div className="f"><label htmlFor="cv-area">Área de interés</label>
          <select id="cv-area" name="area" defaultValue=""><option value="">Elegí un área</option><option>Choferes y ayudantes</option><option>Depósito</option><option>Operaciones y monitoreo</option><option>Administración</option><option>Otra</option></select>
        </div>
        <div className="f w"><span className="lbl">CV (PDF, hasta 5 MB)</span>
          <div className="file"><input type="file" id="cv-file" accept=".pdf,.doc,.docx" onChange={e => setFile(e.target.files[0]?.name || '')} /><label htmlFor="cv-file">Elegir archivo</label><span>{file || 'Ningún archivo seleccionado'}</span></div>
        </div>
        <span className="nt sup" style={{ gridColumn: '1/-1', justifySelf: 'start' }}>Los CV llegan a RR.HH. del grupo; el mail no se muestra</span>
        <button className="btn red" type="submit">Enviar CV</button>
        <p className="ok" role="status">¡Listo! Recibimos tu CV. <small>(Prototipo: no se envía.)</small></p>
      </form>
    </dialog>
  );
}

function Notes() {
  const [on, setOn] = useState(() => {
    try { return !!localStorage.getItem('tdu-notes'); } catch { return false; }
  });
  useEffect(() => {
    document.body.classList.toggle('notes', on);
    try { localStorage.setItem('tdu-notes', on ? '1' : ''); } catch { /* sin storage */ }
  }, [on]);
  return (
    <>
      <button className="fab" aria-expanded={on} aria-controls="panel" onClick={() => setOn(!on)}>
        <span className="t">Notas del prototipo</span><span className="m" aria-hidden="true">Notas</span> <i>7</i>
      </button>
      <aside className="panel" id="panel" aria-label="Notas del prototipo">
        <h4>Notas del prototipo</h4>
        <p>Con las notas activas se ve, sobre cada sección, qué componente de React Bits usa y qué falta confirmar.</p>
        <h5>Para confirmar con TDU</h5>
        <ul>
          <li><b>Ver más de soluciones:</b> el detalle es provisorio, armado con datos del wireframe.</li>
          <li><b>Tipo de consulta:</b> opciones propuestas, a definir.</li>
          <li><b>Mapa de cobertura:</b> cartografía real del Instituto Geográfico Nacional; falta confirmar qué partidos y comunas cubre cada corredor y la dirección de los centros.</li>
          <li><b>Misión y visión:</b> pendientes de aprobación; el bloque queda preparado para sumarse después de Valores.</li>
          <li><b>Centros operativos:</b> nomenclatura unificada como CD Santos Lugares. Confirmar dirección.</li>
          <li><b>Trabajá con nosotros:</b> formulario con adjunto, sin mostrar el mail de RR.HH.</li>
          <li><b>Pie de página:</b> redes y textos legales a confirmar.</li>
        </ul>
        <h5>Componentes de React Bits en uso</h5>
        <ul>
          <li><b>PillNav:</b> menú en desktop y tablet.</li>
          <li><b>StaggeredMenu:</b> menú en mobile.</li>
          <li><b>SplitText:</b> título de la portada.</li>
          <li><b>CountUp:</b> cifras de Números y Cobertura.</li>
          <li><b>AnimatedContent:</b> entrada de cada bloque al hacer scroll.</li>
          <li><b>SpotlightCard:</b> cards de Soluciones y bloque del diferencial.</li>
          <li><b>Carousel:</b> Soluciones en mobile.</li>
        </ul>
      </aside>
    </>
  );
}

export default function App() {
  const desktopNav = useMedia('(min-width: 861px)');
  const [active, setActive] = useState(undefined);
  const [sol, setSol] = useState(null);
  const [cv, setCv] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      es => es.forEach(e => e.isIntersecting && setActive('#' + (SPY_GROUP[e.target.id] || e.target.id))),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ['inicio', 'numeros', 'por-que', 'valores', 'soluciones', 'cobertura', 'expertise', 'contacto'].forEach(id => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <>
      {desktopNav ? <Header active={NAV.some(n => n.href === active) ? active : ''} /> : <MobileMenu />}

      <main className={desktopNav ? '' : 'pad'}>
        {/* 01 Portada */}
        <section className="hero" id="inicio">
          <div className="ph">
            <picture>
              <source media="(max-width:700px)" srcSet={img('01-hero-mobile.webp')} />
              <img src={img('01-hero-desktop.webp')} alt="Flota TDU frente a la nave del CD Santos Lugares" fetchPriority="high" />
            </picture>
          </div>
          <div className="wrap">
            <div><Note>SplitText en el título · PillNav y StaggeredMenu en el menú</Note></div>
            <div className="kick">Transporte y distribución urbana</div>
            <SplitText
              tag="h1"
              text="Distribución urbana que llega y cumple."
              splitType="words"
              effect="rise"
              mask
              trigger="load"
              textAlign="left"
              delay={70}
              duration={1.1}
            />
            <AnimatedContent trigger="mount" delay={0.5} distance={24} duration={0.9}>
              <p className="sub">Servicios a medida, flota propia diseñada para la ciudad y un sistema de seguimiento que mantiene cada entrega bajo control.</p>
              <div className="ctas">
                <a className="btn red" href="#contacto">Escribinos</a>
                <a className="btn ghost" href="#soluciones">Ver soluciones</a>
              </div>
            </AnimatedContent>
            <AnimatedContent className="hstats" trigger="mount" delay={0.8} stagger={0.1} distance={20} duration={0.8}>
              <div><b>Desde 2006</b><span>en distribución urbana</span></div>
              <div><b><CountUp to={302} duration={1.6} delay={0.9} trigger="load" /></b><span>colaboradores</span></div>
              <div><b><CountUp to={28000} separator="." duration={1.8} delay={0.9} trigger="load" /> m²</b><span>de depósito</span></div>
            </AnimatedContent>
          </div>
        </section>

        {/* 02 Números */}
        <section className="band" id="numeros">
          <div className="wrap">
            <Note>CountUp en cada cifra · AnimatedContent · video sin sonido en loop</Note>
            <Reveal>
              <Eyebrow>TDU en números</Eyebrow>
              <h2>Una operación que se mide todos los días</h2>
            </Reveal>
            <AnimatedContent className="ngrid" stagger={0.08} distance={24} threshold={0.1}>
              {NUMEROS.map(([n, t]) => (
                <div key={t}><b><CountUp to={n} separator="." duration={1.8} /></b><span>{t}</span></div>
              ))}
            </AnimatedContent>
            <Reveal distance={50}>
              <NumVideo />
            </Reveal>
          </div>
        </section>

        {/* 03 Por qué TDU */}
        <section className="band soft" id="por-que">
          <div className="wrap why">
            <div>
              <Note>AnimatedContent con entrada escalonada</Note>
              <Reveal>
                <Eyebrow>Propuesta de valor</Eyebrow>
                <h2>Por qué elegir TDU</h2>
              </Reveal>
              <AnimatedContent className="pillars" stagger={0.12} distance={28}>
                <article>
                  <svg viewBox="0 0 44 44" fill="none" stroke={NAVY} strokeWidth="2"><circle cx="22" cy="22" r="17" /><path d="M14 22.5l5.5 5.5L30 17" stroke={RED} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <div><h3>Cumplimiento</h3><p>Cada pedido, en tiempo y forma. Es lo que más valoran nuestros clientes.</p></div>
                </article>
                <article>
                  <svg viewBox="0 0 44 44" fill="none" stroke={NAVY} strokeWidth="2" strokeLinejoin="round"><path d="M4 12h22v18H4zM26 18h8l6 6v6H26z" /><circle cx="12" cy="32" r="3.5" fill="#fff" /><circle cx="33" cy="32" r="3.5" fill="#fff" stroke={RED} /></svg>
                  <div><h3>Flota propia y disponibilidad</h3><p>Unidades de back up y personal eventual para responder ante picos de demanda o imprevistos.</p></div>
                </article>
                <article>
                  <svg viewBox="0 0 44 44" fill="none" stroke={NAVY} strokeWidth="2" strokeLinecap="round"><path d="M22 38s12-10.5 12-20a12 12 0 10-24 0c0 9.5 12 20 12 20z" /><circle cx="22" cy="18" r="4" stroke={RED} /></svg>
                  <div><h3>Información y respuesta</h3><p>Seguimos cada entrega y mantenemos al cliente al tanto de lo que pasa en la calle, casi en tiempo real.</p></div>
                </article>
              </AnimatedContent>
            </div>
            <Reveal className="pq" direction="horizontal" distance={40}>
              <img src={img('03-porque-tdu.webp')} alt="Chofer de TDU frente a un semirremolque de la flota" loading="lazy" />
            </Reveal>
          </div>
          <div className="wrap">
            <Reveal>
              <SpotlightCard
                className="diff"
                theme="dark"
                spotlightColor="#ffffff"
                intensity={0.18}
                spotlightSize={420}
                borderGlow={0.7}
                style={{ '--spotlight-card-surface': NAVY }}
              >
                <img src={img('03-diferencial-seguimiento.webp')} alt="Centro de monitoreo de TDU con el mapa de unidades en pantalla" loading="lazy" />
                <div className="tx">
                  <Note>SpotlightCard</Note>
                  <b>Nuestro diferencial</b>
                  <p>Un sistema de seguimiento integral para tener todas las variables de cada entrega bajo control.</p>
                  <div className="tags"><span>Supervisores de ruta</span><span>Equipos de modulación</span><span>Rastreo satelital</span><span>Telemetría</span></div>
                </div>
              </SpotlightCard>
            </Reveal>
          </div>
        </section>

        {/* 04 Valores */}
        <section className="band navy" id="valores">
          <div className="wrap vals">
            <Reveal distance={40}><figure><img src={img('04-valores.webp')} alt="Integrante del equipo de TDU en la oficina" loading="lazy" /></figure></Reveal>
            <div>
              <Note>Acordeón con AnimatedContent</Note>
              <Reveal>
                <Eyebrow>Nuestros valores</Eyebrow>
                <h2>Lo que guía cada decisión</h2>
              </Reveal>
              <Accordion />
            </div>
          </div>
        </section>

        {/* 05 Soluciones */}
        <Soluciones onOpen={setSol} />

        {/* 06 Cobertura */}
        <section className="band soft" id="cobertura">
          <div className="wrap cov">
            <div>
              <Note>CountUp en cifras · AnimatedContent</Note>
              <Reveal>
                <Eyebrow>Cobertura</Eyebrow>
                <h2>Corredor norte y oeste del AMBA</h2>
                <p className="lead">Y una parte de la Ciudad de Buenos Aires.</p>
              </Reveal>
              <AnimatedContent className="cfacts" stagger={0.1} distance={20}>
                <div className="cnum"><b><CountUp to={70000} separator="." duration={1.8} /></b><span>km por mes</span></div>
                <div className="cnum"><b><CountUp to={4500} separator="." duration={1.8} /></b><span>puntos de entrega</span></div>
                <div className="ccen">
                  <span>2 centros operativos</span>
                  <ul><li>CD Santos Lugares</li><li>Pacheco Trade Center II</li></ul>
                </div>
              </AnimatedContent>
            </div>
            <Reveal className="map" scale={0.97} distance={20}>
              <Note sup>Partidos, comunas y ubicación de centros a confirmar con TDU</Note>
              <CoverageMap />
            </Reveal>
          </div>
          <div className="wrap">
            <Reveal distance={50}>
              <figure className="cdsl">
                <img src={img('06-cobertura-cd-santos-lugares-mapas.webp')} alt="Sala de operaciones del CD Santos Lugares con el mapa de unidades" loading="lazy" />
                <figcaption><b>CD Santos Lugares</b><span>Planificación, monitoreo y despacho en un mismo lugar.</span></figcaption>
              </figure>
            </Reveal>
          </div>
        </section>

        {/* 07 Expertise */}
        <section className="band" id="expertise">
          <div className="wrap">
            <Reveal distance={50}>
              <div className="exp">
                <div className="tx">
                  <Note>AnimatedContent en chips · CountUp en "24 h"</Note>
                  <Eyebrow>Expertise</Eyebrow>
                  <h2>Especialistas en distribución urbana</h2>
                  <p className="lead">Resolvemos los desafíos de la ciudad.</p>
                  <AnimatedContent className="chips" stagger={0.06} distance={14} duration={0.6}>
                    <span>Ventanas horarias</span><span>Restricciones de carga</span><span>Alto volumen de puntos de entrega</span><span>Picos de demanda</span><span>Retornables</span>
                  </AnimatedContent>
                  <div className="big"><b><i>&lt;</i> <CountUp to={24} duration={1.4} /> h</b><span>Tiempo real de preparación y entrega de pedidos.</span></div>
                </div>
                <div className="ph"><img src={img('07-expertise.webp')} alt="Camiones TDU cargando en los muelles" loading="lazy" /></div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 08 Contacto */}
        <section className="band soft" id="contacto">
          <div className="wrap">
            <div className="ct">
              <Reveal>
                <Eyebrow>Contacto</Eyebrow>
                <h2>Hablemos de tu operación</h2>
                <p className="lead">Contanos qué necesitás y te respondemos a la brevedad.</p>
                <div className="cinfo">
                  <div><small>Mail comercial</small><a href="mailto:comercial@tdu-sa.com">comercial@tdu-sa.com</a></div>
                  <div><small>Centros operativos</small><b>CD Santos Lugares · Pacheco Trade Center II</b></div>
                </div>
              </Reveal>
              <Reveal delay={0.1}><ContactForm /></Reveal>
            </div>
            <Reveal distance={50}>
              <div className="join" id="trabaja">
                <img src={img('08-trabaja-con-nosotros.webp')} alt="Equipo de TDU frente a la nave del CD Santos Lugares" loading="lazy" />
                <div className="tx">
                  <Eyebrow>Trabajá con nosotros</Eyebrow>
                  <h2>Sumate al equipo</h2>
                  <p className="lead">Somos más de 300 personas moviendo la ciudad todos los días. Dejanos tu CV y te contactamos cuando haya una búsqueda para tu perfil.</p>
                  <button className="btn blue" type="button" onClick={() => setCv(true)}>Cargar mi CV</button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="ft">
            <div className="fbrand">
              <img src={img('tdu-horizontal.svg')} alt="TDU Transporte y Distribución Urbana" width="153" height="51" />
              <div className="endorse"><span>Una marca de</span><img src={img('grupo-codylsa.svg')} alt="Grupo Codylsa" width="649" height="100" /></div>
            </div>
            <div><h4>Empresa</h4><ul><li><a href="#por-que">Por qué TDU</a></li><li><a href="#valores">Valores</a></li><li><a href="#numeros">Números</a></li><li><a href="#trabaja">Trabajá con nosotros</a></li></ul></div>
            <div><h4>Soluciones</h4><ul><li><a href="#soluciones">Transporte urbano</a></li><li><a href="#soluciones">Última milla</a></li><li><a href="#soluciones">Cross docking</a></li><li><a href="#soluciones">Todas las soluciones</a></li></ul></div>
            <div><h4>Contacto</h4><ul><li><a href="mailto:comercial@tdu-sa.com">comercial@tdu-sa.com</a></li><li><a href="#cobertura">CD Santos Lugares</a></li><li><a href="#cobertura">Pacheco Trade Center II</a></li></ul></div>
          </div>
          <div className="legal"><span>© 2026 TDU · Grupo Codylsa</span><span>tdu-sa.com</span></div>
          <span className="nt sup" style={{ marginTop: 16 }}>Contenido del pie (redes, legales) a confirmar</span>
        </div>
      </footer>

      <SolDialog idx={sol} onClose={() => setSol(null)} />
      <CvDialog open={cv} onClose={() => setCv(false)} />
      <Notes />
    </>
  );
}

function Accordion() {
  const [open, setOpen] = useState(0);
  return (
    <AnimatedContent className="acc" stagger={0.08} distance={20}>
      {VALORES.map(([t, d], i) => (
        <details key={t} open={open === i} onToggle={e => { if (e.currentTarget.open) setOpen(i); else if (open === i) setOpen(-1); }}>
          <summary onClick={e => { e.preventDefault(); setOpen(open === i ? -1 : i); }}>{t}</summary>
          <p>{d}</p>
        </details>
      ))}
    </AnimatedContent>
  );
}
