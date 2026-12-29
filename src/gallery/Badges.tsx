import {useReducedMotion} from "../hooks/motionPreference";
import {
  useRef,
  useState,
  useEffect,
  type PointerEvent,
  type CSSProperties,
} from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useAnimationFrame,
} from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import "./badges.css";

export type BadgeData = {
  en?: boolean;
  current?: boolean;
  name: string;
  role: string;
  about: string;
  tags: string;
  contact: string;
  href: string;
  image?: string;
  portrait?: number;
  color?: string;
  period?: string;
  number: number;
};
type Props = {
  items: readonly BadgeData[];
  career?: boolean;
  selected:number|null;
  select:(i:number|null)=>void;
};
const positions = [3.7, 6.2, 5.8, 3.9];
const phase = [-1.15, 1.8, -0.4, 1.2];
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
type Pendulum = { angle: number; velocity: number; target: number | null };
function Picture({
  data: d,
  small = false,
}: {
  data: BadgeData;
  small?: boolean;
}) {
  if (d.portrait != null)
    return (
      <span
        className="badge-print"
        style={{
          backgroundImage: "url(" + d.image + ")",
          backgroundPosition:
            (d.portrait % 2 ? "100%" : "0%") +
            " " +
            (d.portrait > 1
              ? small
                ? "100%"
                : d.portrait === 3
                  ? "92%"
                  : "89%"
              : "0%"),
        }}
      />
    );
  return (
    <span
      className="badge-print job-print"
      style={{ "--brand": d.color } as CSSProperties}
    >
      <span className="job-line" />
      <span className="job-logo">
        {d.image ? <img alt="" src={d.image} /> : "0V"}
      </span>
      <span className="job-date">{d.period}</span>
    </span>
  );
}

function Badge({
  d,
  i,
  career,
  bodies, selected, select,
}: Pick<Props,"selected"|"select"> & {
  d: BadgeData;
  i: number;
  career: boolean;
  bodies: Pendulum[];
}) {
  const reduced = !!useReducedMotion();
  const flipped = selected===i;
  const [pulling, setPulling] = useState(false);
  const turn = useSpring(0, {
    stiffness: 175,
    damping: 24,
    mass: 0.87,
    restDelta: 0.04,
  });
  const lift = useSpring(0, { stiffness: 210, damping: 24 });
  const stretch = useSpring(0, { stiffness: 300, damping: 19 });
  const angle = useMotionValue(0);
  const length = positions[i%4];
  // Leave room for the clasp above and the rotating corners below.
  const offset = useTransform(() => Math.max(1-length,Math.min(8.1-length,lift.get()+stretch.get())));
  const scale = useTransform(offset, (y) => 1 + y / length);
  const translate = useTransform(offset, (y) => y + "cqw");
  const sheen = useTransform(angle, [-35, 35], ["-22%", "22%"]);
  const drag = useRef<null | {
    id: number;
    x: number;
    y: number;
    unit: number;
    radius: number;
    start: number;
    dist: number;
    moved: boolean;
    touch: boolean;
  }>(null);
  const body = bodies[i];
  useEffect(() => {
    const a = flipped ? 180 : 0;
    if (reduced) {
      turn.jump(a);
      lift.jump(0);
      stretch.jump(0);
      angle.jump(0);
      body.angle = body.velocity = 0;
    } else {
      turn.set(a);
      lift.set(flipped ? -2.1 : 0);
    }
  }, [flipped, reduced, angle, lift, turn, stretch, body]);
  function bump(direction: number, strength: number) {
    const j = i + direction;
    if (Math.floor(j/2)!==Math.floor(i/2)) return;
    if (!reduced && bodies[j] && bodies[j].target === null)
      bodies[j].velocity = clamp(
        bodies[j].velocity - direction * strength,
        105,
      );
  }
  // Semi-implicit pendulum integration. No layout queries in the frame loop.
  useAnimationFrame((time, delta) => {
    if (reduced) return;
    let dt = Math.min(delta / 1000, 0.048);
    const sway = 2.85 * Math.sin(time * (0.00094 + 0.00009 * i) + phase[i%4]);
    while (dt > 0) {
      const h = Math.min(dt, 1 / 120),
        held = body.target !== null;
      const error = body.angle - (body.target ?? sway);
      const spring = held ? 540 : 42;
      body.velocity -=
        h *
        (spring *
          (held ? error : (Math.sin((error * Math.PI) / 180) * 180) / Math.PI) +
          (held ? 37 : 3.25) * body.velocity);
      body.angle += h * body.velocity;
      dt -= h;
    }
    angle.set(body.angle);
  });
  function down(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary || drag.current) return;
    const rect = e.currentTarget.parentElement!.getBoundingClientRect();
    const unit = e.currentTarget.offsetWidth / 22;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      unit,
      radius: Math.max(length + 5, (e.clientY - rect.top) / unit),
      start: angle.get(),
      dist: stretch.get(),
      moved: false,
      touch: e.pointerType !== "mouse",
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const a = drag.current;
    if (!a || a.id !== e.pointerId) return;
    const x = e.clientX - a.x,
      y = e.clientY - a.y;
    if (!a.moved && Math.hypot(x, y) < 5) return;
    if (!a.moved) {
      setPulling(true);
      a.moved = true;
    }
    if (reduced) return;
    const old = body.target ?? body.angle;
    body.target = clamp(
      a.start -
        (Math.atan2(x / a.unit, Math.max(6, a.radius + y / a.unit)) * 180) /
          Math.PI,
      36,
    );
    stretch.set(clamp(a.dist + (y / a.unit) * 0.67, 5));
    for (const dir of [-1, 1]) {
      if (-dir * old < 9 && -dir * body.target >= 9) bump(dir, 72);
    }
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const a = drag.current;
    if (!a || a.id !== e.pointerId) return;
    drag.current = null;
    body.target = null;
    stretch.set(0);
    setPulling(false);
    if (a.moved && !reduced) {
      body.velocity = clamp(body.velocity, 120);
      bump(a.x > e.clientX ? -1 : 1, 22);
    }
    if (!cancel && !a.moved) select(flipped?null:i);
  }
  const num = String(d.number).padStart(2, "0");
  return (
    <div
      className="hanger"
      data-current={d.current}
      style={{
        left: 25 + 50 * (i%2) + "%",
        top: "1cqw",
        zIndex: pulling ? 10 : flipped ? 6 : 1,
      }}
    >
      <div className="rivet" />
      <motion.div className="pendulum" style={{ rotate: angle }}>
        <motion.div
          className="thread"
          style={{ height: length + "cqw", scaleY: scale }}
        />
        <motion.div
          className="card-place"
          style={{ top: length + "cqw", y: translate }}
        >
          <div className="clasp" />
          <motion.div className="turner" style={{ rotateY: turn }}>
            <div className="badge-face obverse" aria-hidden="true">
              {d.current && <motion.div className="foil" style={{ x: sheen }}><span className="card-foil" /></motion.div>}
              <div className="badge-label flex justify-between">
                <span>{career ? (d.en ? "0VAS  /  CAREER" : "0VAS  /  CARRERA") : "PEOPLE · STUDIO"}</span>
                {d.current?<span className="live-pill">{d.en?"PRESENT":"PRESENTE"}</span>:<span>#{num}</span>}
              </div>
              <Picture data={d} />
              <h2>{d.name}</h2>
              <p className="job">{d.role}</p>
              <div className="badge-bottom flex items-center justify-between">
                <span>{career ? (d.en ? "VIEW EXPERIENCE" : "VER EXPERIENCIA") : "VIEW PROFILE"}</span>
                <b>↗</b>
              </div>
            </div>
            <div className="badge-face reverse" aria-hidden="true">
              <motion.div className="foil" style={{ x: sheen }}>{d.current && <span className="card-foil" />}</motion.div>
              <div className="badge-label flex justify-between">
                <span>{career ? (d.en ? "0VAS  /  CAREER" : "0VAS  /  CARRERA") : "PEOPLE · STUDIO"}</span>
                {d.current?<span className="live-pill">{d.en?"PRESENT":"PRESENTE"}</span>:<span>#{num}</span>}
              </div>
              <div className="identity flex items-center">
                <Picture small data={d} />
                <div>
                  <h2>{d.name}</h2>
                  <p className="job">{d.role}</p>
                </div>
              </div>
              <div className="about">
                <b>{career ? d.period : "ABOUT"}</b>
                <p>{d.about}</p>
              </div>
              <div className="about">
                <b>{career ? (d.en ? "FOCUS" : "ESPECIALIDAD") : "FOCUS"}</b>
                <p>{d.tags}</p>
              </div>
              <div className="badge-bottom flex justify-between items-end">
                <div>
                  <b>{career ? (d.en ? "CONTACT" : "CONTACTO") : "LET’S CONNECT"}</b>
                  <p>{d.contact}</p>
                </div>
                <QRCodeSVG
                  value={d.href}
                  size={128}
                  marginSize={4}
                  bgColor="#ffffff"
                  fgColor="#131326"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
      <button
        type="button"
        className="hit"
        style={{ top: length - 2.2 + "cqw" }}
        aria-label={
          d.name +
          " · " +
          d.role +
          (d.period ? " · " + d.period : "") +
          (flipped ? " · " + d.about + " · " + d.tags + " · " + d.contact : "")
        }
        aria-pressed={flipped}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={(e) => release(e)}
        onPointerCancel={(e) => release(e, true)}
        onLostPointerCapture={(e) => release(e, true)}
        onClick={(e) => {
          if (e.detail === 0) select(flipped?null:i);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") select(null);
        }}
      ></button>
    </div>
  );
}

export function HangingBadges({ items, selected, select, career = false }: Props) {
  const bodies = useRef(
    items.map(() => ({ angle: 0, velocity: 0, target: null }) as Pendulum),
  ).current;
  const rows=Math.ceil(items.length/2);
  return (
    <div className={"badge-rail " + (career ? "work" : "")}>
      {Array.from({length:rows},(_,row)=>(
        <div className="badge-pair" key={row}>
          <svg className="wire" viewBox="0 0 500 20" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 Q250 26.67 500 0" fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke"/>
          </svg>
          {items.slice(row*2,row*2+2).map((d,column)=>(
            <Badge key={d.number} {...{d,i:row*2+column,career,bodies,selected,select}}/>
          ))}
        </div>
      ))}
    </div>
  );
}
