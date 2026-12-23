#include <HardwareSerial.h>

// ───────────── PINS ─────────────
#define GPS_RX     34
#define GPS_TX     12
#define GPS_POWER  4
#define MODEM_RX   13
#define MODEM_TX   25

// ───────────── NETWORK ─────────────
#define APN "www"

// ───────────── SUPABASE ─────────────
#define SUPABASE_HOST "kruwarhbrxliiuiwcdcf.supabase.co"
#define SUPABASE_KEY  "sb_publishable_k3KsRM3bBi8tdQo2vYOVaQ_vIH7BdCz"   // anon/publishable key ONLY
#define DEVICE_ID     "tbeam_001"

// ───────────── OBJECTS ─────────────
HardwareSerial GPS(1);
HardwareSerial modem(2);

// ───────────── GPS DATA ─────────────
double gpsLat = 0, gpsLng = 0;
float  gpsSpeed = 0, gpsHeading = 0;
int    gpsSats = 0;
bool   gpsFix = false;

// ───────────── TIMING / STATE ─────────────
unsigned long lastSend = 0, lastPrint = 0;
const unsigned long SEND_INTERVAL = 2000;
int failCount = 0;
String lastReply = "";

// ───────────── HELPERS ─────────────
double nmeaToDecimal(String val, String dir) {
  if (val.length() == 0) return 0;
  double raw = val.toDouble();
  int deg = (int)(raw / 100);
  double dec = deg + (raw - deg * 100) / 60.0;
  if (dir == "S" || dir == "W") dec = -dec;
  return dec;
}

void splitFields(const String &s, String *f, int maxFields) {
  int fi = 0, start = 0;
  for (int i = 0; i <= (int)s.length() && fi < maxFields; i++) {
    if (i == (int)s.length() || s[i] == ',') {
      f[fi++] = s.substring(start, i);
      start = i + 1;
    }
  }
}

void parseNMEA(const String &s) {
  if (s.startsWith("$GNGGA") || s.startsWith("$GPGGA")) {
    String f[15];
    splitFields(s, f, 15);
    int fix = f[6].toInt();
    gpsSats = f[7].toInt();
    if (fix > 0 && gpsSats >= 4 && f[2].length() > 0) {
      gpsFix = true;
      gpsLat = nmeaToDecimal(f[2], f[3]);
      gpsLng = nmeaToDecimal(f[4], f[5]);
    } else {
      gpsFix = false;
    }
  }
  if (s.startsWith("$GNRMC") || s.startsWith("$GPRMC")) {
    String f[15];
    splitFields(s, f, 15);
    if (f[2] == "A") {
      gpsSpeed = f[7].toFloat() * 1.852;
      gpsHeading = f[8].toFloat();
    }
  }
}

String sendAT(String cmd, int waitMs = 1000) {
  while (modem.available()) modem.read();
  modem.println(cmd);
  delay(waitMs);
  String r = "";
  while (modem.available()) r += (char)modem.read();
  Serial.println(">>> " + cmd);
  Serial.println("<<< " + r);
  return r;
}

bool waitFor(const char *target, unsigned long timeoutMs) {
  lastReply = "";
  unsigned long start = millis();
  while (millis() - start < timeoutMs) {
    while (modem.available()) {
      char c = modem.read();
      Serial.write(c);
      lastReply += c;
    }
    if (lastReply.indexOf(target) >= 0) return true;
    if (lastReply.indexOf("ERROR") >= 0) return false;
    delay(10);
  }
  return false;
}

// ───────────── NETWORK ─────────────
void configureSSL() {
  sendAT("AT+CSSLCFG=\"sslversion\",0,4", 500);
  sendAT("AT+CSSLCFG=\"authmode\",0,0", 500);
  sendAT("AT+CSSLCFG=\"ignorertctime\",0,1", 500);
  sendAT("AT+CSSLCFG=\"enableSNI\",0,1", 500);
}

bool activateData() {
  sendAT("AT+CGATT=1", 2000);
  sendAT("AT+CGDCONT=1,\"IP\",\"" + String(APN) + "\"", 1000);
  for (int attempt = 0; attempt < 3; attempt++) {
    sendAT("AT+CGACT=1,1", 4000);
    String ip = sendAT("AT+CGPADDR=1", 1500);
    if (ip.indexOf("+CGPADDR:") >= 0 && ip.indexOf("0.0.0.0") < 0 && ip.indexOf(".") >= 0) {
      return true;
    }
    delay(2000);
  }
  return false;
}

bool waitForModem(int maxAttempts = 30) {
  Serial.println("Waiting for modem AT response...");
  for (int i = 0; i < maxAttempts; i++) {
    String r = sendAT("AT", 800);
    if (r.indexOf("OK") >= 0) {
      Serial.println("Modem responded!");
      return true;
    }
    delay(500);
  }
  Serial.println("ERROR: Modem did not respond on battery/power");
  return false;
}

bool connectNetwork() {
  Serial.println("\n=== CONNECTING TO 4G ===");
  if (!waitForModem()) return false;
  sendAT("ATE0", 500);

  for (int i = 0; i < 5; i++) {
    if (sendAT("AT+CPIN?", 1500).indexOf("READY") >= 0) break;
    if (i == 4) {
      Serial.println("ERROR: SIM not ready");
      return false;
    }
    delay(1500);
  }

  bool registered = false;
  for (int i = 0; i < 25; i++) {
    String creg = sendAT("AT+CREG?", 1000);
    String cereg = sendAT("AT+CEREG?", 1000);
    if (creg.indexOf(",1") >= 0 || creg.indexOf(",5") >= 0 ||
        cereg.indexOf(",1") >= 0 || cereg.indexOf(",5") >= 0) {
      registered = true;
      break;
    }
    delay(1500);
  }
  if (!registered) {
    Serial.println("ERROR: not registered on network");
    return false;
  }

  if (!activateData()) {
    Serial.println("ERROR: no IP address");
    return false;
  }

  configureSSL();
  Serial.println("=== NETWORK READY ===");
  return true;
}

// ───────────── SEND TO SUPABASE (HTTPS PUT upsert) ─────────────
bool sendToSupabase() {
  // Keys must match the SQL function's parameter names
  String body = "{";
  body += "\"p_id\":\"" + String(DEVICE_ID) + "\",";
  body += "\"p_lat\":" + String(gpsLat, 6) + ",";
  body += "\"p_lng\":" + String(gpsLng, 6) + ",";
  body += "\"p_speed\":" + String(gpsSpeed, 1) + ",";
  body += "\"p_heading\":" + String(gpsHeading, 1) + ",";
  body += "\"p_satellites\":" + String(gpsSats);
  body += "}";

  Serial.println("\n=== SENDING TO SUPABASE ===");
  Serial.println(body);

  sendAT("AT+HTTPTERM", 300);
  while (modem.available()) modem.read();

  modem.println("AT+HTTPINIT");
  if (!waitFor("OK", 5000)) {
    Serial.println("STEP FAILED: HTTPINIT");
    return false;
  }

  sendAT("AT+HTTPPARA=\"CID\",1", 300);
  sendAT("AT+HTTPPARA=\"SSLCFG\",0", 300);
  sendAT("AT+HTTPPARA=\"URL\",\"https://" + String(SUPABASE_HOST) +
         "/rest/v1/rpc/upsert_bus\"", 500);
  sendAT("AT+HTTPPARA=\"CONTENT\",\"application/json\"", 300);
  sendAT("AT+HTTPPARA=\"USERDATA\",\"apikey: " + String(SUPABASE_KEY) + "\"", 500);

  while (modem.available()) modem.read();
  modem.println("AT+HTTPDATA=" + String(body.length()) + ",10000");
  if (!waitFor("DOWNLOAD", 10000)) {
    Serial.println("STEP FAILED: HTTPDATA prompt");
    sendAT("AT+HTTPTERM", 300);
    return false;
  }

  modem.print(body);
  if (!waitFor("OK", 10000)) {
    Serial.println("STEP FAILED: body upload");
    sendAT("AT+HTTPTERM", 300);
    return false;
  }

  while (modem.available()) modem.read();
  modem.println("AT+HTTPACTION=1");   // 1 = POST (4/PUT is not supported)
  if (!waitFor("+HTTPACTION:", 60000)) {
    Serial.println("STEP FAILED: no HTTPACTION reply");
    sendAT("AT+HTTPTERM", 300);
    return false;
  }

  // keep reading so the status digits (e.g. 1,204,0) arrive
  unsigned long t = millis();
  while (millis() - t < 1500) {
    while (modem.available()) {
      char c = modem.read();
      Serial.write(c);
      lastReply += c;
    }
    delay(5);
  }

  int status = 0;
  int p = lastReply.indexOf("+HTTPACTION:");
  if (p >= 0) {
    int c1 = lastReply.indexOf(',', p);
    if (c1 > 0) {
      int c2 = lastReply.indexOf(',', c1 + 1);
      if (c2 > c1) status = lastReply.substring(c1 + 1, c2).toInt();
    }
  }
  Serial.println("\nHTTP STATUS: " + String(status));

  bool ok = (status == 200 || status == 201 || status == 204);
  if (!ok) {
    Serial.println("Server message:");
    modem.println("AT+HTTPREAD=0,300");
    delay(2000);
    while (modem.available()) Serial.write(modem.read());
  }

  sendAT("AT+HTTPTERM", 300);
  Serial.println(ok ? "SUCCESS: row updated" : "FAILED: see HTTP STATUS above");
  return ok;
}

// ───────────── SETUP ─────────────
void setup() {
  Serial.begin(115200);
  Serial.println("\n===== RIDERADAR STARTING =====");

  pinMode(GPS_POWER, OUTPUT);
  digitalWrite(GPS_POWER, HIGH);
  delay(2000);

  GPS.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);
  Serial.println("GPS started");

  modem.begin(115200, SERIAL_8N1, MODEM_RX, MODEM_TX);
  Serial.println("Waiting 5s for modem boot...");
  delay(5000);

  if (!connectNetwork()) {
    Serial.println("Network failed, restarting...");
    delay(5000);
    ESP.restart();
  }
  Serial.println("RIDERADAR READY");
}

// ───────────── LOOP ─────────────
void loop() {
  static String nmeaLine = "";

  while (GPS.available()) {
    char c = GPS.read();
    if (c == '\n') {
      nmeaLine.trim();
      if (nmeaLine.length() > 5) parseNMEA(nmeaLine);
      nmeaLine = "";
    } else if (c != '\r') {
      if (nmeaLine.length() < 120) nmeaLine += c;
    }
  }

  if (millis() - lastPrint >= 5000) {
    lastPrint = millis();
    Serial.println("\n--- GPS --- Sats: " + String(gpsSats) +
                   " | Fix: " + String(gpsFix ? "YES" : "NO"));
    if (gpsFix) {
      Serial.println("Lat: " + String(gpsLat, 6) + "  Lng: " + String(gpsLng, 6) +
                     "  Spd: " + String(gpsSpeed, 1) + " km/h");
    }
  }

  if (millis() - lastSend >= SEND_INTERVAL) {
    lastSend = millis();

    if (!gpsFix) {
      Serial.println("No GPS fix yet, skipping upload");
      return;
    }

    if (sendToSupabase()) {
      failCount = 0;
    } else {
      failCount++;
      Serial.println("Fail count: " + String(failCount));
      if (failCount >= 3) {
        Serial.println("Re-activating data connection...");
        sendAT("AT+CGACT=0,1", 1500);
        if (!activateData()) {
          Serial.println("Reconnect failed, restarting");
          delay(2000);
          ESP.restart();
        }
        configureSSL();
        failCount = 0;
      }
    }
  }
}@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap');

:root {
  --rr-navy: #07182D;
  --rr-navy-light: #0F2744;
  --rr-blue: #1677E8;
  --rr-blue-hover: #1262C4;
  --rr-green: #20C997;
  --rr-cloud: #F5F7FA;
  --rr-white: #FFFFFF;
  --rr-text-dark: #0B1B2E;
  --rr-text-muted: #5A6B7E;
  --rr-border: #E1E7EF;
  --rr-radius-card: 16px;
  --rr-radius-btn: 14px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background-color: var(--rr-cloud);
  color: var(--rr-text-dark);
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3 {
  font-family: 'Manrope', 'Inter', sans-serif;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* --- SPLASH SCREEN --- */
.rr-splash {
  position: fixed;
  inset: 0;
  background-color: var(--rr-navy);
  color: var(--rr-white);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 9999;
  transition: opacity 0.35s ease;
}

.rr-splash--exit {
  opacity: 0;
  pointer-events: none;
}

.rr-skip-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  min-width: 44px;
  min-height: 44px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.rr-skip-btn:hover {
  background: rgba(255, 255, 255, 0.16);
}

.rr-radar-stage {
  position: relative;
  width: 220px;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.rr-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--rr-green);
  box-shadow: 0 0 16px var(--rr-green);
  z-index: 3;
  animation: rrDotPop 0.3s ease-out forwards;
}

.rr-wave {
  position: absolute;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(32, 201, 151, 0.55);
  animation: rrRadarExpand 1.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.rr-wave--delay {
  animation-delay: 0.25s;
}

.rr-route-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
}

.rr-route-path {
  stroke: var(--rr-blue);
  stroke-width: 3;
  stroke-linecap: round;
  fill: none;
  stroke-dasharray: 120;
  stroke-dashoffset: 120;
  animation: rrDrawRoute 0.65s ease-out 0.35s forwards;
}

.rr-pin {
  opacity: 0;
  transform-origin: center;
  animation: rrPinAppear 0.35s ease-out 0.85s forwards;
}

.rr-brand-block {
  text-align: center;
  opacity: 0;
  transform: translateY(6px);
  animation: rrFadeUp 0.45s ease-out 0.65s forwards;
}

.rr-logo-text {
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--rr-white);
  text-shadow: 0 0 24px rgba(22, 119, 232, 0.55);
}

.rr-tagline {
  margin-top: 8px;
  font-size: 14px;
  color: rgba(245, 247, 250, 0.78);
}

/* Short repeat-visit transition */
.rr-splash--repeat .rr-brand-block {
  animation-delay: 0s;
  animation-duration: 0.25s;
}

@keyframes rrDotPop {
  from { transform: scale(0); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

@keyframes rrRadarExpand {
  from { transform: scale(1); opacity: 0.8; }
  to { transform: scale(11); opacity: 0; }
}

@keyframes rrDrawRoute {
  to { stroke-dashoffset: 0; }
}

@keyframes rrPinAppear {
  from { opacity: 0; transform: scale(0.7); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes rrFadeUp {
  to { opacity: 1; transform: translateY(0); }
}

/* Accessibility: Reduced motion */
@media (prefers-reduced-motion: reduce) {
  .rr-dot, .rr-wave, .rr-route-path, .rr-pin, .rr-brand-block {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
    stroke-dashoffset: 0 !important;
  }
  .rr-wave {
    display: none;
  }
}

/* --- NETWORK SELECTION SCREEN --- */
.rr-select-page {
  min-height: 100dvh;
  background-color: var(--rr-cloud);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
}

.rr-select-container {
  width: 100%;
  max-width: 480px;
}

.rr-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.rr-brand-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--rr-navy);
  color: var(--rr-white);
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
}

.rr-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--rr-green);
}

.rr-select-heading {
  font-size: 26px;
  font-weight: 800;
  color: var(--rr-navy);
  line-height: 1.2;
}

.rr-select-sub {
  margin-top: 6px;
  font-size: 15px;
  color: var(--rr-text-muted);
}

.rr-network-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 24px;
}

.rr-network-card {
  width: 100%;
  min-height: 84px;
  background: var(--rr-white);
  border: 1.5px solid var(--rr-border);
  border-radius: var(--rr-radius-card);
  padding: 18px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, transform 0.12s ease, box-shadow 0.18s ease;
}

.rr-network-card:hover {
  border-color: var(--rr-blue);
  box-shadow: 0 6px 20px rgba(7, 24, 45, 0.06);
}

.rr-network-card:active {
  transform: scale(0.99);
}

.rr-network-card--last {
  border-color: var(--rr-blue);
  background: #F0F6FE;
}

.rr-card-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.rr-card-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--rr-navy);
  color: var(--rr-white);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rr-card-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--rr-navy);
  display: flex;
  align-items: center;
  gap: 8px;
}

.rr-last-badge {
  font-size: 11px;
  font-weight: 600;
  color: var(--rr-blue);
  background: rgba(22, 119, 232, 0.12);
  padding: 2px 8px;
  border-radius: 999px;
}

.rr-card-desc {
  margin-top: 3px;
  font-size: 13.5px;
  color: var(--rr-text-muted);
}

.rr-chevron {
  color: var(--rr-blue);
  font-size: 20px;
  font-weight: 700;
}export type NetworkId = 'svnit' | 'brts' | 'school';

export interface NetworkConfig {
  id: NetworkId;
  name: string;
  subtitle: string;
  routePath: string;
  isPublicLiveMap: boolean;
}

export const NETWORKS: NetworkConfig[] = [
  {
    id: 'svnit',
    name: 'SVNIT Campus',
    subtitle: 'Campus bus tracking',
    routePath: '/svnit/home',
    isPublicLiveMap: true,
  },
  {
    id: 'brts',
    name: 'Surat BRTS',
    subtitle: 'City bus tracking',
    routePath: '/brts/home',
    isPublicLiveMap: true,
  },
  {
    id: 'school',
    name: 'School Transport',
    subtitle: 'School bus tracking',
    routePath: '/school/home',
    isPublicLiveMap: false, // Child safety rule: never public
  },
];

export const LAST_NETWORK_STORAGE_KEY = 'rideradar_last_network';
export const SPLASH_SEEN_SESSION_KEY = 'rideradar_splash_seen';import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SPLASH_SEEN_SESSION_KEY } from '../config/networks';

export const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const [isExiting, setIsExiting] = useState(false);

  const isRepeatVisit = Boolean(sessionStorage.getItem(SPLASH_SEEN_SESSION_KEY));
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const completeSplash = () => {
    sessionStorage.setItem(SPLASH_SEEN_SESSION_KEY, 'true');
    setIsExiting(true);
    setTimeout(() => {
      navigate('/select', { replace: true });
    }, 250);
  };

  useEffect(() => {
    const duration = prefersReducedMotion ? 400 : isRepeatVisit ? 550 : 1550;
    const timer = setTimeout(completeSplash, duration);
    return () => clearTimeout(timer);
  }, [isRepeatVisit, prefersReducedMotion]);

  return (
    <main
      className={`rr-splash ${isRepeatVisit ? 'rr-splash--repeat' : ''} ${
        isExiting ? 'rr-splash--exit' : ''
      }`}
      aria-label="RideRadar Loading"
    >
      <button
        type="button"
        className="rr-skip-btn"
        onClick={completeSplash}
        aria-label="Skip intro animation"
      >
        Skip
      </button>

      <div className="rr-radar-stage" aria-hidden="true">
        {!isRepeatVisit && (
          <>
            <span className="rr-wave" />
            <span className="rr-wave rr-wave--delay" />
          </>
        )}
        <span className="rr-dot" />

        <svg className="rr-route-svg" viewBox="0 0 220 160">
          <path
            className="rr-route-path"
            d="M 110 80 Q 145 45, 178 48"
          />
          <g className="rr-pin" transform="translate(178, 48)">
            <circle cx="0" cy="0" r="7" fill="#1677E8" />
            <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      <div className="rr-brand-block">
        <h1 className="rr-logo-text">RideRadar</h1>
        <p className="rr-tagline">Removing uncertainty. Creating possibilities.</p>
      </div>
    </main>
  );
};import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  NETWORKS,
  NetworkConfig,
  LAST_NETWORK_STORAGE_KEY,
} from '../config/networks';

const NetworkIcon: React.FC<{ id: NetworkConfig['id'] }> = ({ id }) => {
  if (id === 'svnit') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    );
  }
  if (id === 'brts') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="3" width="16" height="15" rx="2" />
        <path d="M4 11h16M8 18v3M16 18v3M8 15h.01M16 15h.01" />
      </svg>
    );
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
};

export const NetworkSelectScreen: React.FC = () => {
  const navigate = useNavigate();
  const [lastSelected] = useState<string | null>(() =>
    localStorage.getItem(LAST_NETWORK_STORAGE_KEY)
  );

  const handleSelect = (network: NetworkConfig) => {
    localStorage.setItem(LAST_NETWORK_STORAGE_KEY, network.id);
    navigate(network.routePath);
  };

  return (
    <main className="rr-select-page">
      <div className="rr-select-container">
        <header className="rr-topbar">
          <div className="rr-brand-pill">
            <span className="rr-status-dot" aria-hidden="true" />
            <span>RideRadar</span>
          </div>
        </header>

        <h1 className="rr-select-heading">Where are you travelling?</h1>
        <p className="rr-select-sub">
          Choose your transport network to continue.
        </p>

        <div className="rr-network-list" role="list">
          {NETWORKS.map((network) => {
            const isLast = lastSelected === network.id;
            return (
              <button
                key={network.id}
                type="button"
                role="listitem"
                onClick={() => handleSelect(network)}
                className={`rr-network-card ${
                  isLast ? 'rr-network-card--last' : ''
                }`}
              >
                <div className="rr-card-left">
                  <div className="rr-card-icon" aria-hidden="true">
                    <NetworkIcon id={network.id} />
                  </div>
                  <div>
                    <div className="rr-card-title">
                      <span>{network.name}</span>
                      {isLast && (
                        <span className="rr-last-badge">Last used</span>
                      )}
                    </div>
                    <p className="rr-card-desc">{network.subtitle}</p>
                  </div>
                </div>
                <span className="rr-chevron" aria-hidden="true">
                  →
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
};
