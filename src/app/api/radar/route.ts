import { NextResponse } from "next/server";
import { SITE } from "@/data/site";

export interface LiveAircraft {
  id: string;
  callsign: string;
  type: string;
  altFt: number | null;
  onGround: boolean;
  gs: number | null;
  track: number;
  dist: number;
  bearing: number;
  lat: number;
  lon: number;
}

const DVT = { lat: SITE.airportCoords.lat, lon: SITE.airportCoords.lon };
const RANGE_NM = 30;
const CACHE_TTL_MS = 10_000;

let cachedPayload: {
  ts: number;
  source: string;
  aircraft: LiveAircraft[];
} | null = null;

function haversineNm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 3440.065;
  const toR = Math.PI / 180;
  const dLat = (lat2 - lat1) * toR;
  const dLon = (lon2 - lon1) * toR;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toR) * Math.cos(lat2 * toR) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearingDeg(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toR = Math.PI / 180;
  const y = Math.sin((lon2 - lon1) * toR) * Math.cos(lat2 * toR);
  const x =
    Math.cos(lat1 * toR) * Math.sin(lat2 * toR) -
    Math.sin(lat1 * toR) *
      Math.cos(lat2 * toR) *
      Math.cos((lon2 - lon1) * toR);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function normalizeV2Item(raw: Record<string, unknown>): LiveAircraft | null {
  const lat = typeof raw.lat === "number" ? raw.lat : null;
  const lon = typeof raw.lon === "number" ? raw.lon : null;
  if (lat == null || lon == null) return null;

  const dist =
    typeof raw.dst === "number"
      ? raw.dst
      : haversineNm(DVT.lat, DVT.lon, lat, lon);
  if (dist > RANGE_NM) return null;

  const bearing =
    typeof raw.dir === "number"
      ? raw.dir
      : bearingDeg(DVT.lat, DVT.lon, lat, lon);
  const onGround = raw.alt_baro === "ground";
  const altFt = onGround
    ? 0
    : typeof raw.alt_baro === "number"
    ? raw.alt_baro
    : typeof raw.alt_geom === "number"
    ? raw.alt_geom
    : null;
  const gs = typeof raw.gs === "number" ? raw.gs : null;
  const track = typeof raw.track === "number" ? raw.track : bearing;
  const callsign =
    String(raw.flight || raw.r || raw.hex || "").trim() || "——";
  const type = String(raw.t || "").trim() || "—";
  const id = String(raw.hex || callsign);

  return {
    id,
    callsign,
    type,
    altFt,
    onGround,
    gs,
    track,
    dist,
    bearing,
    lat,
    lon,
  };
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 6500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: "no-store",
      signal: ctrl.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "ElevateAtDVT/1.0 (+https://elevateatdvt.com)",
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  const now = Date.now();
  if (cachedPayload && now - cachedPayload.ts < CACHE_TTL_MS) {
    return NextResponse.json(
      {
        ok: true,
        source: cachedPayload.source,
        aircraft: cachedPayload.aircraft,
        cached: true,
      },
      { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" } }
    );
  }

  // 1. adsb.lol (free, no key)
  // 2. opendata.adsb.fi (free, no key)
  const v2Sources = [
    {
      url: `https://api.adsb.lol/v2/lat/${DVT.lat}/lon/${DVT.lon}/dist/${RANGE_NM}`,
      label: "ADS-B · adsb.lol",
    },
    {
      url: `https://opendata.adsb.fi/api/v2/lat/${DVT.lat}/lon/${DVT.lon}/dist/${RANGE_NM}`,
      label: "ADS-B · adsb.fi",
    },
  ];

  for (const src of v2Sources) {
    const json = await fetchJsonWithTimeout(src.url);
    if (!json) continue;
    const rawList = Array.isArray(json.ac)
      ? (json.ac as Record<string, unknown>[])
      : Array.isArray(json.aircraft)
      ? (json.aircraft as Record<string, unknown>[])
      : null;

    if (!rawList) continue;
    const aircraft = rawList
      .map(normalizeV2Item)
      .filter(
        (item): item is LiveAircraft =>
          item !== null && !(item.onGround && item.dist > 2.5)
      )
      .sort((a, b) => a.dist - b.dist);

    cachedPayload = { ts: now, source: src.label, aircraft };
    return NextResponse.json(
      { ok: true, source: src.label, aircraft, cached: false },
      { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" } }
    );
  }

  // 3. OpenSky Network fallback (free anonymous bbox around KDVT)
  const osUrl =
    "https://opensky-network.org/api/states/all?lamin=33.18&lomin=-112.68&lamax=34.18&lomax=-111.48";
  const osJson = await fetchJsonWithTimeout(osUrl);
  if (osJson && Array.isArray(osJson.states)) {
    const aircraft: LiveAircraft[] = [];
    for (const row of osJson.states as unknown[][]) {
      const lon = typeof row[5] === "number" ? row[5] : null;
      const lat = typeof row[6] === "number" ? row[6] : null;
      if (lat == null || lon == null) continue;
      const dist = haversineNm(DVT.lat, DVT.lon, lat, lon);
      if (dist > RANGE_NM) continue;
      const bearing = bearingDeg(DVT.lat, DVT.lon, lat, lon);
      const onGround = Boolean(row[8]);
      const altMeters =
        typeof row[7] === "number"
          ? row[7]
          : typeof row[13] === "number"
          ? row[13]
          : null;
      const altFt = onGround
        ? 0
        : altMeters != null
        ? Math.round(altMeters * 3.28084)
        : null;
      const velMps = typeof row[9] === "number" ? row[9] : null;
      const gs = velMps != null ? Math.round(velMps * 1.94384) : null;
      const track = typeof row[10] === "number" ? row[10] : bearing;
      const callsign =
        String(row[1] || row[0] || "").trim() || "——";
      const id = String(row[0] || callsign);

      aircraft.push({
        id,
        callsign,
        type: "—",
        altFt,
        onGround,
        gs,
        track,
        dist,
        bearing,
        lat,
        lon,
      });
    }
    aircraft.sort((a, b) => a.dist - b.dist);
    cachedPayload = { ts: now, source: "ADS-B · OpenSky", aircraft };
    return NextResponse.json(
      { ok: true, source: "ADS-B · OpenSky", aircraft, cached: false },
      { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" } }
    );
  }

  // Serve last known good payload (up to 5 min old) if all upstream feeds temporarily fail
  const STALE_MAX_MS = 5 * 60 * 1000;
  if (cachedPayload && now - cachedPayload.ts < STALE_MAX_MS) {
    return NextResponse.json(
      {
        ok: true,
        source: cachedPayload.source,
        aircraft: cachedPayload.aircraft,
        cached: true,
        stale: true,
      },
      { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30" } }
    );
  }

  return NextResponse.json(
    { ok: false, source: null, aircraft: [] },
    { status: 503 }
  );
}

