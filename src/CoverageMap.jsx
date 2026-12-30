import { useLayoutEffect, useRef, useState } from 'react';
import AMBA from './amba.js';

const GROUPS = [
  { id: 'all', label: 'Toda la cobertura' },
  { id: 'norte', label: 'Corredor norte' },
  { id: 'oeste', label: 'Corredor oeste' },
  { id: 'caba', label: 'CABA' }
];
const GROUP_NAME = { norte: 'Corredor norte', oeste: 'Corredor oeste', caba: 'Ciudad de Buenos Aires' };
const covered = g => g === 'norte' || g === 'oeste' || g === 'caba';

// Etiquetas grandes de cada zona, en coordenadas del mapa (1000 de ancho)
const ZONES = [
  { g: 'norte', x: 250, y: 290, t: 'Corredor norte' },
  { g: 'oeste', x: 285, y: 515, t: 'Corredor oeste' },
  { g: 'caba', x: 660, y: 432, t: 'CABA' }
];

export default function CoverageMap() {
  const [sel, setSel] = useState('all');
  const [hover, setHover] = useState(null);
  const on = g => covered(g) && (sel === 'all' || sel === g);
  const info = hover ? AMBA.features.find(f => f.id === hover) : null;

  return (
    <div className="cmap">
      <div className="cmap-tabs" role="group" aria-label="Filtrar zona de cobertura">
        {GROUPS.map(b => (
          <button key={b.id} type="button" aria-pressed={sel === b.id} onClick={() => setSel(b.id)}>
            {b.label}
          </button>
        ))}
      </div>

      <div className="cmap-frame">
        <svg viewBox={`0 0 ${AMBA.w} ${AMBA.h}`} role="img" aria-label="Mapa de cobertura de TDU en el AMBA: corredor norte, corredor oeste y noroeste de la Ciudad de Buenos Aires, con los dos centros operativos">
          <text x="925" y="330" className="cm-river" textAnchor="middle" transform="rotate(-62 925 330)">Río de la Plata</text>
          <g>
            {AMBA.features.map(f => (
              <path
                key={f.id}
                d={f.d}
                className={'cm-p' + (covered(f.g) ? ' cov ' + f.g : '') + (on(f.g) ? ' on' : '') + (hover === f.id ? ' hv' : '')}
                onPointerEnter={() => setHover(f.id)}
                onPointerLeave={() => setHover(h => (h === f.id ? null : h))}
                onClick={() => setHover(f.id)}
              />
            ))}
          </g>
          <path d={AMBA.caba} className="cm-caba" />
          {ZONES.map(z => (
            <text key={z.g} x={z.x} y={z.y} className={'cm-zone' + (on(z.g) ? '' : ' off')} textAnchor="middle">
              {z.t}
            </text>
          ))}
          {AMBA.pins.map(p => (
            <g key={p.id} className="cm-pin" transform={`translate(${p.xy[0]} ${p.xy[1]})`}>
              <circle r="11" fill="#fff" />
              <circle r="5.5" fill="#cf2e26" />
            </g>
          ))}
          <Tag x={AMBA.pins[0].xy[0]} y={AMBA.pins[0].xy[1] + 46} anchor="middle" text="CD Santos Lugares" />
          <Tag x={AMBA.pins[1].xy[0]} y={AMBA.pins[1].xy[1] - 30} anchor="middle" text="Pacheco Trade Center II" />
        </svg>

        <div className={'cmap-info' + (info ? ' show' : '')} aria-live="polite">
          {info ? (
            <>
              <b>{info.name}</b>
              <span>{covered(info.g) ? GROUP_NAME[info.g] : 'Fuera de la cobertura actual'}</span>
            </>
          ) : null}
        </div>
      </div>

    </div>
  );
}

// Etiqueta de centro: texto blanco sobre un rectángulo rojo medido al tamaño del texto
function Tag({ x, y, text, anchor = 'start' }) {
  const ref = useRef(null);
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    const measure = () => {
      const b = ref.current?.getBBox();
      if (b) setBox({ x: b.x, y: b.y, w: b.width, h: b.height });
    };
    measure();
    document.fonts?.ready.then(measure);
    addEventListener('resize', measure);
    return () => removeEventListener('resize', measure);
  }, [text]);
  const px = 10, py = 5;
  return (
    <g className="cm-tag" transform={`translate(${x} ${y})`}>
      {box && <rect x={box.x - px} y={box.y - py} width={box.w + px * 2} height={box.h + py * 2} rx="4" />}
      <text ref={ref} textAnchor={anchor}>{text}</text>
    </g>
  );
}
