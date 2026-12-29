import {useSectionActive} from "../hooks/sectionActivity";
import {useReducedMotion} from "../hooks/motionPreference";
import { useEffect, useMemo, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import WORLD_LAND from "../data/world-land.json";

const CX = 260;
const CY = 260;
const R = 205;
const GRID = geoGraticule10();
const SPHERE = { type: "Sphere" };

function shortestAngle(from, to) {
  return ((to - from + 540) % 360) - 180;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function venueAt(talks, selected, focusedGeo) {
  if (focusedGeo === null) return null; // A year filter has no destination.
  return talks[selected]?.geo[focusedGeo] || talks[selected]?.geo[0];
}

export default function TourGlobe({ talks, selected, focusedGeo = 0, activationKey = 0, onSelect, selectLabel, statusLabel, ariaPrefix }) {
  const initial = venueAt(talks, selected, focusedGeo) || {lat: 10, lon: -69};
  const [view, setView] = useState({ lon: initial.lon, lat: initial.lat });
  const [dragging, setDragging] = useState(false);
  const viewRef = useRef(view);
  const dragRef = useRef(null);
  const surface = useRef(null);
  const flight = useRef(null);
  const [intersecting, setVisible] = useState(false);
  const visible = useSectionActive() && intersecting;
  const reduced=useReducedMotion();

  const commitView = (next) => {
    viewRef.current = next;
    setView(next);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(surface.current);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const destination = venueAt(talks, selected, focusedGeo);
    flight.current = null;
    if (!destination) return;
    const start = viewRef.current;
    const delta = shortestAngle(start.lon, destination.lon);
    const lat = clamp(destination.lat, -70, 70);
    if (reduced) {
      commitView({ lon: destination.lon, lat });
    } else if (delta || lat !== start.lat) {
      flight.current = { start, delta, lat, started: performance.now() };
    }
  }, [activationKey, focusedGeo, selected, talks, reduced]);

  // A single clock owns both the trip to a marker and the three-minute orbit.
  useEffect(() => {
    if (!visible || reduced || dragging) return;
    let frame, last = performance.now(), resume = last;
    const rotate = now => {
      const dt = Math.min(64, Math.max(0, now - last));
      last = now;
      const trip = flight.current;
      if (trip) {
        const progress = clamp((now - trip.started) / 720, 0, 1);
        const eased = 1 - (1 - progress) ** 3;
        commitView({
          lon: trip.start.lon + trip.delta * eased,
          lat: trip.start.lat + (trip.lat - trip.start.lat) * eased,
        });
        if (progress === 1) {
          flight.current = null;
          resume = now;
        }
      } else if (!surface.current.querySelector(".globe-marker:focus-visible")) {
        const speed = 2 * clamp((now - resume) / 500, 0, 1);
        const {lon, lat} = viewRef.current;
        commitView({ lon: (lon + speed * dt / 1000 + 540) % 360 - 180, lat });
      }
      frame = requestAnimationFrame(rotate);
    };
    frame = requestAnimationFrame(rotate);
    return () => cancelAnimationFrame(frame);
  }, [visible, reduced, dragging]);

  const venues = useMemo(()=>{
    const byLocation=new Map();
    talks.forEach((talk,talkIndex)=>talk.geo.forEach((point,geoIndex)=>{
      const key=point.lat+":"+point.lon;
      if(!byLocation.has(key))byLocation.set(key,{...point,appearances:[]});
      byLocation.get(key).appearances.push({talkIndex,geoIndex});
    }));
    return [...byLocation.values()];
  },[talks]);
  const geometry = useMemo(() => {
    const projection=geoOrthographic().translate([CX,CY]).scale(R)
      .rotate([-view.lon,-view.lat,0]).clipAngle(90).precision(.45);
    const path=geoPath(projection);
    const center = [view.lon, view.lat];
    const locations = venues.flatMap((location) => {
      if (geoDistance(center, [location.lon, location.lat]) >= Math.PI / 2 - 0.008) return [];
      const projected = projection([location.lon, location.lat]);
      if (!projected) return [];
      const active = location.appearances.some(({ talkIndex, geoIndex }) => talkIndex === selected && geoIndex === focusedGeo);
      const related = location.appearances.some(({ talkIndex }) => talkIndex === selected);
      return [{ ...location, x: projected[0], y: projected[1], active, related }];
    }).sort((a, b) => Number(a.active) - Number(b.active));

    return {
      sphere: path(SPHERE),
      graticule: path(GRID),
      land: path(WORLD_LAND),
      locations,
    };
  }, [focusedGeo, selected, venues, view]);

  const activeVenue = venueAt(talks, selected, focusedGeo);

  const selectLocation = (location) => {
    const exactIndex = location.appearances.findIndex(({ talkIndex, geoIndex }) => talkIndex === selected && geoIndex === focusedGeo);
    const sameTalk = location.appearances.find(({ talkIndex }) => talkIndex === selected);
    const target = sameTalk && exactIndex < 0
      ? sameTalk
      : exactIndex >= 0 && location.appearances.length > 1
        ? location.appearances[(exactIndex + 1) % location.appearances.length]
        : location.appearances[0];
    onSelect?.(target.talkIndex, target.geoIndex);
  };

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    flight.current = null;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, view: viewRef.current };
    setDragging(true);
  };
  const onPointerMove = (event) => {
    if (!dragRef.current) return;
    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    commitView({
      lon: dragRef.current.view.lon - dx * 0.34,
      lat: clamp(dragRef.current.view.lat + dy * 0.24, -70, 70),
    });
  };
  const endDrag = (event) => {
    if (dragRef.current && event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setDragging(false);
  };

  return (
    <div className={`tour-globe ${dragging ? "dragging" : ""}`} role="group" aria-label={activeVenue ? `${ariaPrefix} ${activeVenue.label}` : talks[selected].name}>
      <svg
        ref={surface}
        viewBox="18 18 484 484"
        role="group" aria-label={selectLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <defs>
          <radialGradient id="oceans" cx="32%" cy="23%" r="80%">
            <stop stopColor="#105372"/><stop offset=".57" stopColor="#062a4a"/><stop offset=".96" stopColor="#011323"/><stop offset="1" stopColor="#0d636c"/>
          </radialGradient>
          <radialGradient id="continents" cx="39%" cy="28%" r="80%">
            <stop stopColor="#8af9dc"/><stop offset=".55" stopColor="#36c8bc"/><stop offset="1" stopColor="#0d636b"/>
          </radialGradient>
          <radialGradient id="globe-shell" cx="34%" cy="26%" r="76%">
            <stop offset="0" stopColor="currentColor" stopOpacity=".2" />
            <stop offset=".62" stopColor="currentColor" stopOpacity=".045" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".15" />
          </radialGradient>
          <linearGradient id="globe-land-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity=".3" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".08" />
          </linearGradient>
          <radialGradient id="active-location-fill">
            <stop offset="0" stopColor="var(--geo-active)" stopOpacity=".46" />
            <stop offset=".48" stopColor="var(--geo-active)" stopOpacity=".18" />
            <stop offset="1" stopColor="var(--geo-active)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="active-label-fill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--geo-active)" stopOpacity=".22" />
            <stop offset="1" stopColor="var(--panel-solid)" stopOpacity=".92" />
          </linearGradient>
          <clipPath id="globe-clip"><circle cx={CX} cy={CY} r={R} /></clipPath>
        </defs>

        <circle className="globe-halo outer" cx={CX} cy={CY} r={R + 31} />
        <circle className="globe-halo inner" cx={CX} cy={CY} r={R + 18} />
        <circle className="sea-depth" cx={CX} cy={CY} r={R} fill="url(#oceans)" />
        <path className="globe-shell" d={geometry.sphere} fill="url(#globe-shell)" />
        <g clipPath="url(#globe-clip)">
          <path className="globe-grid" d={geometry.graticule} />
          <path className="globe-land" d={geometry.land} fill="url(#globe-land-fill)" />
          <path className="globe-scan" d={`M${CX - R},${CY} Q${CX},${CY - 42} ${CX + R},${CY}`} />
          <g className="globe-reticle">
            <path d={`M${CX - 22} ${CY}h44M${CX} ${CY - 22}v44`} />
            <circle cx={CX} cy={CY} r="8" />
          </g>
        </g>
        <path className="globe-edge" d={geometry.sphere} />

        {geometry.locations.map((point) => {
          const textWidth = (text, fontSize, tracking) => text.length * fontSize * 0.64 + Math.max(0, text.length - 1) * tracking;
          const labelWidth = Math.ceil(Math.max(
            textWidth(point.label, 10.5, 1.15),
            point.active ? textWidth(statusLabel, 5.6, 1) : 0,
          ) + 18);
          const gap = point.active ? 30 : 16;
          const placeLeft = point.x > CX;
          const labelX = placeLeft ? -labelWidth - gap : gap;
          const labelY = point.active ? -50 : -26;
          const labelHeight = point.active ? 32 : 16;
          return (
            <g
              key={`${point.lat}:${point.lon}`}
              className={`globe-marker ${point.related ? "related" : ""} ${point.active ? "active" : ""}`}
              transform={`translate(${point.x} ${point.y})`}
              role="button"
              tabIndex="0"
              aria-label={`${point.label}${point.active ? " "+statusLabel : ""}${point.appearances.length>1 ? " ×"+point.appearances.length : ""} · ${selectLabel}`}
              aria-pressed={point.active}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => selectLocation(point)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  selectLocation(point);
                }
              }}
            >
              <circle className="marker-hit" r="20" />
              {point.active && (
                <g className="marker-acquisition" key={`acquire-${activationKey}`}>
                  <circle className="acquire-field" r="25" fill="url(#active-location-fill)" />
                  <circle className="acquire-ring" r="14" />
                  <path className="acquire-cross" d="M-22 0h8M14 0h8M0-22v8M0 14v8" />
                </g>
              )}
              <circle className="pulse" r={point.active ? 10 : 7} />
              <circle className="node" r={point.active ? 5.5 : 4} />
              <rect rx="7" className="marker-label-bg" x={labelX} y={labelY} width={labelWidth} height={labelHeight} />
              <text x={placeLeft ? labelX + labelWidth - 9 : labelX + 9} y={point.active ? labelY + 14 : labelY + 12} textAnchor={placeLeft ? "end" : "start"}>{point.label}</text>
              {point.active && <text className="marker-status" x={placeLeft ? labelX + labelWidth - 9 : labelX + 9} y={labelY + 26} textAnchor={placeLeft ? "end" : "start"}>{statusLabel}</text>}
              {point.appearances.length > 1 && <text className="marker-count" x={placeLeft ? 14 : -14} y="16" textAnchor={placeLeft ? "start" : "end"}>×{point.appearances.length}</text>}
            </g>
          );
        })}
      </svg>
      {activeVenue && <div className="globe-readout mono">
        <span>LAT {activeVenue.lat.toFixed(2)}°</span>
        <span>LON {activeVenue.lon.toFixed(2)}°</span>
        <b>{statusLabel} / {activeVenue.label} · {talks[selected].code}</b>
      </div>}
    </div>
  );
}
