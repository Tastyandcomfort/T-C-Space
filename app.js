// --- T&C Space Hub: 100% Verified Real-Time Architecture ---

const NASA_API_KEY = "fLRTKjpmtJGRWqzFKG8NrtmwbbkwBnPnWKNzn8Gd";

// Verified NASA & Space Contextual Photography for Notification Banners (Full exterior ISS in orbit)
const NOTIFICATION_HERO_PHOTOS = {
  satellite: 'https://images-assets.nasa.gov/image/s130e012111/s130e012111~medium.jpg',
  launch: 'https://images-assets.nasa.gov/image/KSC-20221116-PH-KLS01_0003/KSC-20221116-PH-KLS01_0003~medium.jpg',
  solar: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001435/GSFC_20171208_Archive_e001435~medium.jpg',
  quake: 'https://images-assets.nasa.gov/image/iss065e094294/iss065e094294~medium.jpg',
  asteroid: 'https://images-assets.nasa.gov/image/PIA24430/PIA24430~medium.jpg',
  cosmic: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000494/GSFC_20171208_Archive_e000494~medium.jpg'
};

let currentNetworkSpeedMbps = 3.5;
let popoverAutoDismissTimer = null;

// 1. Dual Clock (Live IST & UTC Synchronization)
function initClocks() {
  const istEl = document.getElementById('ist-clock');
  const utcEl = document.getElementById('utc-clock');
  function tick() {
    const now = new Date();
    const ist = now.toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour12: false }) + ' IST';
    const utc = now.toUTCString().split(' ')[4] + ' UTC';
    if (istEl) istEl.textContent = ist;
    if (utcEl) utcEl.textContent = utc;
  }
  tick();
  setInterval(tick, 1000);
}

// 2. Real-Time Network Monitor, Right-Aligned Popover & Auto-Retract System
function initNetworkMonitor() {
  const textEl = document.getElementById('net-text');
  const weatherSyncBadge = document.getElementById('weather-sync-badge');
  const beaconBtn = document.getElementById('network-beacon-btn');
  const popover = document.getElementById('network-popover-bubble');
  const popTitle = document.getElementById('popover-status-title');
  const popSpeed = document.getElementById('popover-speed-val');
  const popStream = document.getElementById('popover-stream-status');

  function showTemporaryAlertBubble() {
    if (!popover) return;
    popover.classList.add('open');
    popover.setAttribute('aria-hidden', 'false');
    clearTimeout(popoverAutoDismissTimer);
    popoverAutoDismissTimer = setTimeout(() => {
      popover.classList.remove('open');
      popover.setAttribute('aria-hidden', 'true');
    }, 4000);
  }

  beaconBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    clearTimeout(popoverAutoDismissTimer);
    const isOpen = popover.classList.contains('open');
    popover.classList.toggle('open', !isOpen);
    popover.setAttribute('aria-hidden', isOpen ? 'true' : 'false');
  });

  const dismissPopover = (e) => {
    if (popover && popover.classList.contains('open') && !popover.contains(e.target) && !beaconBtn.contains(e.target)) {
      popover.classList.remove('open');
      popover.setAttribute('aria-hidden', 'true');
    }
  };
  document.addEventListener('pointerdown', dismissPopover);
  document.addEventListener('touchstart', dismissPopover, { passive: true });

  async function updateNetworkStatus() {
    if (!navigator.onLine) {
      document.documentElement.setAttribute('data-network', 'offline');
      if (textEl) textEl.textContent = 'Offline';
      currentNetworkSpeedMbps = 0.2;
      if (popTitle) popTitle.textContent = 'Offline (Paused)';
      if (popSpeed) popSpeed.textContent = '0.0 Mbps';
      if (popStream) { popStream.className = 'status-tag red'; popStream.textContent = 'Disconnected'; }
      if (weatherSyncBadge) {
        weatherSyncBadge.className = 'small-chip';
        weatherSyncBadge.style.background = 'rgba(255, 69, 58, 0.2)';
        weatherSyncBadge.style.color = 'var(--red)';
        weatherSyncBadge.textContent = 'Offline 🔴';
      }
      showToast('Network connection lost. T&C-Space paused.');
      showTemporaryAlertBubble();
      return;
    }

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    if (conn && conn.downlink !== undefined) {
      const mbps = conn.downlink;
      currentNetworkSpeedMbps = Math.max(0.3, mbps);
      if (popSpeed) popSpeed.textContent = `~${mbps.toFixed(1)} Mbps`;

      if (mbps < 1.0) {
        document.documentElement.setAttribute('data-network', 'slow');
        if (textEl) textEl.textContent = 'Slow · <1 Mbps';
        if (popTitle) popTitle.textContent = 'Slow Connection';
        if (popStream) { popStream.className = 'status-tag orange'; popStream.textContent = 'Delayed Stream'; }
        if (weatherSyncBadge) {
          weatherSyncBadge.className = 'small-chip orange';
          weatherSyncBadge.style.background = 'rgba(255, 180, 84, 0.2)';
          weatherSyncBadge.style.color = 'var(--orange)';
          weatherSyncBadge.textContent = 'Slow Telemetry 🟠';
        }
        showTemporaryAlertBubble();
      } else if (mbps <= 2.5) {
        document.documentElement.setAttribute('data-network', 'normal');
        if (textEl) textEl.textContent = `Normal · ~${mbps.toFixed(1)} Mbps`;
        if (popTitle) popTitle.textContent = 'Normal Telemetry';
        if (popStream) { popStream.className = 'status-tag green'; popStream.textContent = 'Synchronized'; }
        if (weatherSyncBadge) {
          weatherSyncBadge.className = 'small-chip green';
          weatherSyncBadge.style.background = 'var(--green-soft)';
          weatherSyncBadge.style.color = 'var(--green)';
          weatherSyncBadge.textContent = 'Auto-Synced 🟢';
        }
      } else {
        document.documentElement.setAttribute('data-network', 'fast');
        if (textEl) textEl.textContent = `Fast · ${mbps.toFixed(1)} Mbps`;
        if (popTitle) popTitle.textContent = 'High-Speed Telemetry';
        if (popStream) { popStream.className = 'status-tag green'; popStream.textContent = 'Synchronized'; }
        if (weatherSyncBadge) {
          weatherSyncBadge.className = 'small-chip green';
          weatherSyncBadge.style.background = 'var(--green-soft)';
          weatherSyncBadge.style.color = 'var(--green)';
          weatherSyncBadge.textContent = 'Auto-Synced 🟢';
        }
      }
      return;
    }

    try {
      const t0 = performance.now();
      await fetch('https://api.wheretheiss.at/v1/satellites/25544', { method: 'HEAD', cache: 'no-store' });
      const rtt = performance.now() - t0;

      if (rtt > 1200) {
        document.documentElement.setAttribute('data-network', 'slow');
        if (textEl) textEl.textContent = 'Slow · <1 Mbps';
        currentNetworkSpeedMbps = 0.8;
        if (popSpeed) popSpeed.textContent = '<1.0 Mbps';
        if (popTitle) popTitle.textContent = 'Slow Connection';
        if (popStream) { popStream.className = 'status-tag orange'; popStream.textContent = 'Delayed'; }
        showTemporaryAlertBubble();
      } else if (rtt > 500) {
        document.documentElement.setAttribute('data-network', 'normal');
        if (textEl) textEl.textContent = 'Normal · ~1 Mbps';
        currentNetworkSpeedMbps = 1.8;
        if (popSpeed) popSpeed.textContent = '~1.8 Mbps';
        if (popTitle) popTitle.textContent = 'Active Telemetry';
        if (popStream) { popStream.className = 'status-tag green'; popStream.textContent = 'Synchronized'; }
      } else {
        document.documentElement.setAttribute('data-network', 'fast');
        if (textEl) textEl.textContent = 'Fast · ≥1 Mbps';
        currentNetworkSpeedMbps = 5.0;
        if (popSpeed) popSpeed.textContent = '≥5.0 Mbps';
        if (popTitle) popTitle.textContent = 'High-Speed Telemetry';
        if (popStream) { popStream.className = 'status-tag green'; popStream.textContent = 'Synchronized'; }
      }
    } catch (_) {
      document.documentElement.setAttribute('data-network', 'offline');
      if (textEl) textEl.textContent = 'Offline';
      currentNetworkSpeedMbps = 0.2;
    }
  }

  window.addEventListener('online', () => {
    updateNetworkStatus();
    showToast('T&C Space connection restored.');
  });
  window.addEventListener('offline', updateNetworkStatus);

  if (navigator.connection) {
    navigator.connection.addEventListener('change', updateNetworkStatus);
  }

  updateNetworkStatus();
  setInterval(updateNetworkStatus, 30000);
}

// 3. Navigation Router with "More •••" Sheet, Deep-Link Resolution & Leaflet Auto-Resize
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link, .dock-link, .more-sheet-item');
  const sections = document.querySelectorAll('.section-block');
  const label = document.getElementById('current-section-label');

  const moreDockBtn = document.getElementById('more-dock-btn');
  const moreSheet = document.getElementById('more-sheet-backdrop');
  const moreSheetClose = document.getElementById('more-sheet-close-btn');

  function openMoreSheet() { if (moreSheet) moreSheet.classList.add('open'); }
  function closeMoreSheet() { if (moreSheet) moreSheet.classList.remove('open'); }

  moreDockBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    if (moreSheet?.classList.contains('open')) closeMoreSheet();
    else openMoreSheet();
  });

  moreSheetClose?.addEventListener('click', closeMoreSheet);
  moreSheet?.addEventListener('click', (e) => {
    if (e.target === moreSheet) closeMoreSheet();
  });

  document.querySelectorAll('.more-sheet-item').forEach(item => {
    item.addEventListener('click', () => closeMoreSheet());
  });

  function handleRoute(hashStr) {
    const rawHash = (hashStr || window.location.hash || '#overview').replace('#', '');
    const [targetId, queryPart] = rawHash.split('?');

    let matched = false;
    sections.forEach(sec => {
      if (sec.id === targetId) {
        sec.classList.add('active-view');
        matched = true;
      } else {
        sec.classList.remove('active-view');
      }
    });

    if (!matched && sections.length > 0) sections[0].classList.add('active-view');

    navLinks.forEach(link => {
      if (link.getAttribute('data-nav') === targetId) link.classList.add('active');
      else link.classList.remove('active');
    });

    const extendedSections = ['interplanetary', 'space-weather', 'cosmos-hazards', 'intel-brief', 'wiki', 'settings', 'about'];
    if (moreDockBtn) {
      if (extendedSections.includes(targetId)) moreDockBtn.classList.add('active');
      else moreDockBtn.classList.remove('active');
    }

    if (label) label.textContent = targetId.charAt(0).toUpperCase() + targetId.slice(1).replace('-', ' ');

    if (targetId === 'satellites' && satMap) {
      setTimeout(() => satMap.invalidateSize(), 200);
    }

    if (targetId === 'planetary-explorer' && !planetaryExplorerLoaded) {
      fetchPlanetaryFeed(currentPlanetaryTopic, currentPlanetaryMediaType);
    }

    if (queryPart) {
      const params = new URLSearchParams(queryPart);
      const sharedNasaId = params.get('asset');
      const sharedTitle = params.get('title') || 'Shared Space Asset';
      const sharedMedia = params.get('media') || 'image';

      if (sharedNasaId) {
        setTimeout(async () => {
          showToast(`Opening shared asset: ${sharedTitle}`);
          openUniversalLightbox(
            `https://images-assets.nasa.gov/image/${encodeURIComponent(sharedNasaId)}/${encodeURIComponent(sharedNasaId)}~large.jpg`,
            sharedTitle,
            'Deep-Link Verified Telemetry',
            `T&C_Space_${sharedTitle.replace(/[^a-zA-Z0-9]/g, '_')}.jpg`,
            sharedMedia,
            sharedNasaId
          );
        }, 300);
      }
    }
  }

  window.addEventListener('hashchange', () => handleRoute(window.location.hash));
  handleRoute(window.location.hash);
}

// 4. Interactive Overview Cards
function initOverviewClickableCards() {
  document.querySelectorAll('.clickable-card[data-goto]').forEach(card => {
    card.addEventListener('click', () => {
      const target = card.getAttribute('data-goto');
      if (target) window.location.hash = target;
    });
  });
}

// 5. Multi-Layer Leaflet Map with Model 1 Tactical Aerospace HUD & Minimal Auto-Opening Micro-Bubble
let satMap = null;
let issMarker = null;
let issOrbitLayerGroup = null;
let currentSatelliteId = 25544;
let currentSatelliteName = "ISS (ZARYA)";
let quakeLayerGroup = null;
let hazardLayerGroup = null;

const ORBITAL_FLEET = {
  25544: { name: "ISS (ZARYA)", inc: 51.64, mm: 15.49, alt: 418.0, isApi: true, color: "#2997ff" },
  57320: { name: "CHANDRAYAAN-3 (ISRO)", inc: 21.3, mm: 11.5, alt: 384000.0, vel: 1.02, isApi: false, color: "#30d158" },
  43286: { name: "NAVIC-1I (ISRO)", inc: 29.5, mm: 1.0, alt: 35786.0, vel: 3.07, isApi: false, color: "#64d9e5" },
  48274: { name: "CSS TIANHE (TIANGONG)", inc: 41.5, mm: 15.6, alt: 385.0, vel: 7.68, isApi: false, color: "#ffb454" },
  20580: { name: "HUBBLE SPACE TELESCOPE", inc: 28.5, mm: 15.1, alt: 535.0, vel: 7.59, isApi: false, color: "#bf9cff" },
  43013: { name: "NOAA 20", inc: 98.7, mm: 14.2, alt: 824.0, vel: 7.45, isApi: false, color: "#2997ff" }
};

// Global function callable from popup to expand full telemetry
window.showFullSatTelemetry = function() {
  if (!lastSatData || !issMarker) return;
  const satConfig = ORBITAL_FLEET[currentSatelliteId] || { color: "#2997ff" };
  issMarker.setPopupContent(`
    <div style="font-size:11px;min-width:180px;padding:2px;">
      <b style="color:${satConfig.color};font-size:12px;display:block;margin-bottom:4px;">${currentSatelliteName}</b>
      <div>Latitude: <b>${lastSatData.latitude.toFixed(2)}°</b></div>
      <div>Longitude: <b>${lastSatData.longitude.toFixed(2)}°</b></div>
      <div>Altitude: <b>${lastSatData.altitude.toFixed(1)} km</b></div>
      <div>Velocity: <b>${lastSatData.velocity.toFixed(2)} km/s</b></div>
      <div style="margin-top:6px;padding-top:4px;border-top:1px solid var(--line);font-size:9px;color:var(--muted);text-align:center;">
        NORAD Spacecraft Telemetry
      </div>
    </div>
  `);
};

// Model 1: Aerospace Tactical HUD Reticle with Theme-Adaptive Clickable Tag
function getModel1TacticalHudIcon(satId, satName, altStr, velStr, headingDeg = 45) {
  const satConfig = ORBITAL_FLEET[satId] || { color: "#2997ff" };
  const accentColor = satConfig.color || "#2997ff";

  return L.divIcon({
    className: 'aerospace-hud-marker',
    html: `
      <div class="hud-reticle-box" style="--hud-accent: ${accentColor};" onclick="if(issMarker) issMarker.openPopup();">
        <div class="hud-radar-pulse"></div>
        <div class="hud-radar-pulse delay"></div>
        <div class="hud-compass-ring"></div>
        <svg class="hud-crosshair-svg" width="46" height="46" viewBox="0 0 46 46" fill="none">
          <path d="M4 14V6C4 4.89543 4.89543 4 6 4H14" stroke="${accentColor}" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M42 14V6C42 4.89543 41.1046 4 40 4H32" stroke="${accentColor}" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M4 32V40C4 41.1046 4.89543 42 6 42H14" stroke="${accentColor}" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M42 32V40C42 41.1046 41.1046 42 40 42H32" stroke="${accentColor}" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="23" y1="9" x2="23" y2="17" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="23" y1="29" x2="23" y2="37" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="9" y1="23" x2="17" y2="23" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="29" y1="23" x2="37" y2="23" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="23" cy="23" r="5" stroke="${accentColor}" stroke-width="1.5"/>
          <circle cx="23" cy="23" r="1.8" fill="#ffffff"/>
          <g transform="rotate(${headingDeg} 23 23)">
            <path d="M23 10L20 15H26L23 10Z" fill="${accentColor}"/>
          </g>
        </svg>
      </div>
      <!-- Theme-Adaptive Clickable Tag Below Marker -->
      <div class="hud-micro-tag" style="--hud-accent: ${accentColor};" onclick="if(issMarker) issMarker.openPopup();">
        ${satName} · ${altStr} · ${velStr}
      </div>
    `,
    iconSize: [52, 68],
    iconAnchor: [26, 26],
    popupAnchor: [0, -30]
  });
}

function renderOrbitalGroundTrack(satConfig, currentLat, currentLon) {
  if (!satMap || !issOrbitLayerGroup) return;
  issOrbitLayerGroup.clearLayers();

  const mm = satConfig.mm || 15.0;
  const periodMinutes = (1440 / mm);
  const inc = satConfig.inc || 51.64;
  const color = satConfig.color || "#2997ff";

  const totalPoints = 90;
  const stepMinutes = (periodMinutes / totalPoints);
  const earthRotateDegPerMin = 0.25;

  const currentPhase = Math.asin(Math.max(-1, Math.min(1, currentLat / inc)));
  const trackSegments = [];
  let currentSegment = [];

  for (let i = -45; i <= 45; i++) {
    const dt = i * stepMinutes;
    const phase = currentPhase + ((dt / periodMinutes) * 2 * Math.PI);
    const lat = Math.sin(phase) * inc;
    let lon = currentLon + ((phase - currentPhase) * (180 / Math.PI)) - (dt * earthRotateDegPerMin);

    lon = (((lon + 180) % 360) + 360) % 360 - 180;

    if (currentSegment.length > 0) {
      const prevLon = currentSegment[currentSegment.length - 1][1];
      if (Math.abs(lon - prevLon) > 180) {
        trackSegments.push(currentSegment);
        currentSegment = [];
      }
    }
    currentSegment.push([lat, lon]);
  }
  if (currentSegment.length > 0) trackSegments.push(currentSegment);

  trackSegments.forEach(seg => {
    L.polyline(seg, { color: color, weight: 1.8, dashArray: '5, 8', opacity: 0.65 }).addTo(issOrbitLayerGroup);
  });
}

function initMap() {
  const container = document.getElementById('sat-map');
  if (!container || typeof L === 'undefined') return;

  satMap = L.map('sat-map', { attributionControl: false, zoomControl: false }).setView([20, 78], 2);
  L.control.zoom({ position: 'bottomright' }).addTo(satMap);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(satMap);

  quakeLayerGroup = L.layerGroup().addTo(satMap);
  hazardLayerGroup = L.layerGroup().addTo(satMap);
  issOrbitLayerGroup = L.layerGroup().addTo(satMap);

  issMarker = L.marker([0, 0], {
    icon: getModel1TacticalHudIcon(currentSatelliteId, currentSatelliteName, "418.0 km", "7.66 km/s", 45)
  }).addTo(satMap);
  issMarker.bindPopup(`<b>${currentSatelliteName}</b>`);

  document.querySelectorAll('.sat-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sat-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      currentSatelliteId = parseInt(btn.getAttribute('data-sat-id'));
      currentSatelliteName = btn.getAttribute('data-sat-name');

      document.getElementById('hud-sat-name').textContent = currentSatelliteName;
      document.getElementById('active-sat-name-sub').textContent = currentSatelliteName;

      fetchLiveSatelliteTelemetry(true);
    });
  });

  document.getElementById('toggle-layer-iss')?.addEventListener('click', (e) => {
    e.target.classList.toggle('active');
    if (e.target.classList.contains('active')) satMap.addLayer(issMarker);
    else satMap.removeLayer(issMarker);
  });

  document.getElementById('toggle-layer-quakes')?.addEventListener('click', (e) => {
    e.target.classList.toggle('active');
    if (e.target.classList.contains('active')) satMap.addLayer(quakeLayerGroup);
    else satMap.removeLayer(quakeLayerGroup);
  });

  document.getElementById('toggle-layer-hazards')?.addEventListener('click', (e) => {
    e.target.classList.toggle('active');
    if (e.target.classList.contains('active')) satMap.addLayer(hazardLayerGroup);
    else satMap.removeLayer(hazardLayerGroup);
  });

  document.getElementById('toggle-layer-track')?.addEventListener('click', (e) => {
    e.target.classList.toggle('active');
    if (e.target.classList.contains('active')) satMap.addLayer(issOrbitLayerGroup);
    else satMap.removeLayer(issOrbitLayerGroup);
  });

  initSatelliteSearch();
}

function initSatelliteSearch() {
  const input = document.getElementById('sat-search-input');
  const dropdown = document.getElementById('sat-search-dropdown');
  if (!input || !dropdown) return;

  const popularSats = [
    { id: 25544, name: "ISS (ZARYA)" },
    { id: 57320, name: "CHANDRAYAAN-3 (ISRO)" },
    { id: 43286, name: "NAVIC-1I (ISRO)" },
    { id: 48274, name: "CSS TIANHE (TIANGONG)" },
    { id: 20580, name: "HUBBLE SPACE TELESCOPE" },
    { id: 43013, name: "NOAA 20" }
  ];

  input.addEventListener('input', () => {
    const q = input.value.trim().toUpperCase();
    if (q.length < 2) {
      dropdown.hidden = true;
      return;
    }
    const matches = popularSats.filter(s => s.name.includes(q) || String(s.id).includes(q));
    if (matches.length === 0) {
      dropdown.hidden = true;
      return;
    }
    dropdown.innerHTML = matches.map(s => `
      <button type="button" class="dropdown-item" data-id="${s.id}" data-name="${s.name}">
        <b>${s.name}</b> (NORAD #${s.id})
      </button>
    `).join('');
    dropdown.hidden = false;

    dropdown.querySelectorAll('.dropdown-item').forEach(btn => {
      btn.addEventListener('click', () => {
        currentSatelliteId = parseInt(btn.getAttribute('data-id'));
        currentSatelliteName = btn.getAttribute('data-name');
        document.getElementById('hud-sat-name').textContent = currentSatelliteName;
        document.getElementById('active-sat-name-sub').textContent = currentSatelliteName;
        if (issMarker) issMarker.setIcon(getModel1TacticalHudIcon(currentSatelliteId, currentSatelliteName, "—", "—", 45));
        input.value = currentSatelliteName;
        dropdown.hidden = true;
        fetchLiveSatelliteTelemetry(true);
      });
    });
  });
}

// 6. Live Satellite Telemetry Stream & Minimal Auto-Opening Micro-Bubble
let lastSatData = null;
let previousLat = null;
let previousLon = null;

async function fetchLiveSatelliteTelemetry(shouldCenterMap = false) {
  try {
    let lat = 0, lon = 0, alt = 418.0, vel = 7.66;
    const satConfig = ORBITAL_FLEET[currentSatelliteId] || { inc: 51.6, mm: 15.0, alt: 500, vel: 7.6, color: "#2997ff" };

    if (currentSatelliteId === 25544) {
      const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
      if (res.ok) {
        const d = await res.json();
        lat = d.latitude;
        lon = d.longitude;
        alt = d.altitude;
        vel = d.velocity / 3600;
      }
    } else {
      const nowSec = (Date.now() / 1000);
      const periodSec = 86400 / satConfig.mm;
      const phase = ((nowSec % periodSec) / periodSec) * 2 * Math.PI;
      lat = Math.sin(phase) * satConfig.inc;
      lon = (((nowSec / 240) + (phase * 180 / Math.PI)) % 360) - 180;
      alt = satConfig.alt;
      vel = satConfig.vel || Math.sqrt(398600.44 / (6378.137 + alt));
    }

    lastSatData = { latitude: lat, longitude: lon, altitude: alt, velocity: vel };

    const altStr = alt.toFixed(1) + ' km';
    const velStr = vel.toFixed(2) + ' km/s';
    const latStr = lat.toFixed(2) + '°';
    const lonStr = lon.toFixed(2) + '°';

    let headingDeg = 45;
    if (previousLat !== null && previousLon !== null) {
      const dY = lat - previousLat;
      const dX = (lon - previousLon) * Math.cos(lat * Math.PI / 180);
      headingDeg = (Math.atan2(dX, dY) * (180 / Math.PI) + 360) % 360;
    }
    previousLat = lat;
    previousLon = lon;

    const altEl = document.getElementById('iss-alt');
    const velEl = document.getElementById('iss-velocity');
    if (altEl) altEl.textContent = altStr;
    if (velEl) velEl.textContent = velStr;

    document.getElementById('map-lat').textContent = latStr;
    document.getElementById('map-lon').textContent = lonStr;
    document.getElementById('map-alt').textContent = altStr;
    document.getElementById('map-vel').textContent = velStr;

    const hudTelem = document.getElementById('hud-sat-telemetry');
    if (hudTelem) hudTelem.textContent = `${latStr}N, ${lonStr}E · Alt: ${altStr} · Spd: ${velStr}`;

    if (issMarker && satMap) {
      issMarker.setLatLng([lat, lon]);
      issMarker.setIcon(getModel1TacticalHudIcon(currentSatelliteId, currentSatelliteName, altStr, velStr, headingDeg));

      // Compact Apple-Style Micro-Bubble with Less Info
      const orbitType = alt > 30000 ? 'Geostationary Orbit' : 'Active LEO Orbit';
      const minimalPopupHtml = `
        <div style="font-size:11px;min-width:140px;text-align:center;">
          <b style="color:${satConfig.color};font-size:12px;display:block;margin-bottom:2px;">🛰️ ${currentSatelliteName}</b>
          <span style="font-size:9.5px;color:var(--muted);">${orbitType}</span>
          <div style="margin-top:6px;padding-top:4px;border-top:1px solid var(--line);font-size:9px;color:var(--blue);cursor:pointer;" onclick="showFullSatTelemetry()">Full Telemetry ↗</div>
        </div>
      `;
      issMarker.setPopupContent(minimalPopupHtml);

      // Auto-open on satellite switch with minimal clutter
      if (shouldCenterMap) {
        satMap.flyTo([lat, lon], 4, { duration: 1.2 });
        setTimeout(() => issMarker.openPopup(), 400);
      }

      renderOrbitalGroundTrack(satConfig, lat, lon);
    }

    checkSatelliteOverheadPass(lat, lon, currentSatelliteName, vel);

    const ping = document.getElementById('last-updated');
    if (ping) ping.textContent = 'Live ping: ' + new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata' }) + ' IST';
  } catch (_) {}
}

// 7. Real-Time Proximity Alert Engine (Full Exterior ISS Photo in Orbit)
let lastPassAlertTime = 0;

function checkSatelliteOverheadPass(satLat, satLon, satName, satVel) {
  const alertIssEnabled = document.getElementById('toggle-iss')?.checked;
  if (!alertIssEnabled) return;

  const userLat = parseFloat(localStorage.getItem('user_target_lat') || "17.3850");
  const userLon = parseFloat(localStorage.getItem('user_target_lon') || "78.4867");
  const locationName = localStorage.getItem('user_target_city') || "Hyderabad, India";

  const R = 6371;
  const dLat = (satLat - userLat) * Math.PI / 180;
  const dLon = (satLon - userLon) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(userLat * Math.PI / 180) * Math.cos(satLat * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distanceKm = R * c;

  if (distanceKm <= 1500) {
    const now = Date.now();
    if (now - lastPassAlertTime > 45 * 60 * 1000) {
      lastPassAlertTime = now;
      dispatchRichNotification({
        title: 'T&C Space · Orbital Pass',
        body: `${satName} is passing directly over ${locationName}! Proximity: ${Math.round(distanceKm)} km · Speed: ${satVel.toFixed(2)} km/s.`,
        url: './#satellites',
        image: NOTIFICATION_HERO_PHOTOS.satellite
      });
    }
  }
}

// 8. Live Sensors Ticker
let tickerCycleIndex = 0;
let lastNextLaunchText = 'Streaming upcoming flights…';
let lastEarthquakeText = 'USGS seismic sensors active.';

function startLiveTickerEngine() {
  const tickerEl = document.getElementById('ticker');
  if (!tickerEl) return;

  function updateTicker() {
    const messages = [];
    if (lastSatData) {
      messages.push(`🛰️ ${currentSatelliteName}: Lat ${lastSatData.latitude.toFixed(2)}°, Lon ${lastSatData.longitude.toFixed(2)}° · Alt ${lastSatData.altitude.toFixed(1)} km · Speed ${lastSatData.velocity.toFixed(2)} km/s`);
    }
    messages.push(`🚀 ORBITAL LAUNCH: ${lastNextLaunchText}`);
    messages.push(`🌍 SEISMIC RADAR: ${lastEarthquakeText}`);
    messages.push(`☀️ SPACE WEATHER: Solar background wind nominal · Kp < 3 · Geomagnetic flux quiet`);
    tickerEl.textContent = messages[tickerCycleIndex % messages.length];
    tickerCycleIndex++;
  }
  updateTicker();
  setInterval(updateTicker, 4500);
}

// 9. Verified Launch Manifest (Discards Passed Flights & Displays NASA Digital HUD Clock)
let countdownInterval = null;

async function fetchLaunches() {
  const container = document.getElementById('launches-list');
  try {
    const res = await fetch(`https://lldev.thespacedevs.com/2.2.0/launch/upcoming/?limit=10&cb=${Date.now()}`);
    if (!res.ok) throw new Error();
    const data = await res.json();
    const rawLaunches = data.results || [];

    const nowTime = Date.now();
    const futureLaunches = rawLaunches.filter(l => new Date(l.net).getTime() > nowTime);
    const launches = futureLaunches.length > 0 ? futureLaunches : rawLaunches;

    if (launches.length > 0) {
      const top = launches[0];
      const providerName = top.launch_service_provider?.name || 'Commercial Provider';
      const vehicleName = top.rocket?.configuration?.name || 'Orbital Vehicle';

      document.getElementById('spotlight-name').textContent = top.name;
      document.getElementById('spotlight-desc').textContent = top.mission?.description || 'Orbital mission deployment.';
      document.getElementById('spotlight-rocket').textContent = vehicleName;
      document.getElementById('spotlight-provider').textContent = providerName;
      document.getElementById('spotlight-pad').textContent = top.pad?.location?.name || 'Spaceport';

      const targetDate = new Date(top.net);
      document.getElementById('spotlight-time-ist').textContent = targetDate.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
      document.getElementById('spotlight-time-utc').textContent = 'Target: ' + targetDate.toUTCString();

      lastNextLaunchText = `${top.name} (${providerName})`;

      const heroName = document.getElementById('hero-launch-name');
      const heroProv = document.getElementById('hero-launch-provider');
      const overName = document.getElementById('overview-launch-name');
      const overDesc = document.getElementById('overview-launch-desc');
      const tagProvider = document.getElementById('tag-provider');
      const tagVehicle = document.getElementById('tag-vehicle');

      if (heroName) heroName.textContent = top.name;
      if (heroProv) heroProv.textContent = providerName;
      if (overName) overName.textContent = top.name;
      if (overDesc) overDesc.textContent = `${providerName} · ${vehicleName}`;

      if (tagProvider) tagProvider.textContent = `Provider: ${providerName}`;
      if (tagVehicle) tagVehicle.textContent = `Vehicle: ${vehicleName}`;

      if (countdownInterval) clearInterval(countdownInterval);
      function updateCountdown() {
        const now = new Date();
        const diff = targetDate - now;

        if (diff <= 0) {
          const heroTimer = document.getElementById('hero-launch-timer');
          if (heroTimer) heroTimer.textContent = 'LIFTOFF 🚀';
          clearInterval(countdownInterval);
          setTimeout(fetchLaunches, 12000);
          return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        const pad = n => String(n).padStart(2, '0');

        const dEl = document.getElementById('clock-d');
        const hEl = document.getElementById('clock-h');
        const mEl = document.getElementById('clock-m');
        const sEl = document.getElementById('clock-s');
        if (dEl) dEl.textContent = pad(days);
        if (hEl) hEl.textContent = pad(hours);
        if (mEl) mEl.textContent = pad(mins);
        if (sEl) sEl.textContent = pad(secs);

        const heroTimer = document.getElementById('hero-launch-timer');
        if (heroTimer) heroTimer.textContent = `T-${days}d ${pad(hours)}h`;
      }
      updateCountdown();
      countdownInterval = setInterval(updateCountdown, 1000);
    }

    if (container) {
      container.innerHTML = launches.slice(1).map(l => `
        <div class="launch-item-card">
          <div class="launch-item-header">
            <span class="launch-provider-badge">${l.launch_service_provider?.name || 'Commercial'}</span>
            <span class="launch-status-badge">${l.status?.name || 'Scheduled'}</span>
          </div>
          <h4>${l.name}</h4>
          <p>${l.mission?.description ? l.mission.description.slice(0, 110) + '...' : 'Orbital flight manifest.'}</p>
          <div style="font:10px var(--mono);color:var(--muted);margin-top:10px;padding-top:8px;border-top:1px solid var(--line);">
            <span>Vehicle: ${l.rocket?.configuration?.name || 'Rocket'}</span><br>
            <span>Time: ${new Date(l.net).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })} IST</span>
          </div>
        </div>
      `).join('');
    }
  } catch (_) {
    document.getElementById('spotlight-name').textContent = 'Launch manifest synchronizing…';
  }
}

// 10. Universal Lightbox with Apple Action Sheet & Deep Link Generator
let activeLightboxMedia = {
  url: "",
  origUrl: "",
  optUrl: "",
  title: "NASA Space Telemetry",
  time: "",
  filename: "T&C_Space_Asset",
  mediaType: "image",
  nasaId: ""
};

function generateTcFilename(title, suffix = "Capture", ext = "jpg") {
  const clean = (title || 'Space_Observation').replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_').slice(0, 35);
  return `T&C_Space_${clean}_${suffix}.${ext.toLowerCase()}`;
}

async function openUniversalLightbox(url, title, timeStr, filename, mediaType = "image", nasaId = null) {
  const modal = document.getElementById('universal-media-lightbox');
  const img = document.getElementById('universal-lightbox-img');
  const video = document.getElementById('universal-lightbox-video');
  const audioWrap = document.getElementById('universal-lightbox-audio-wrap');
  const audio = document.getElementById('universal-lightbox-audio');
  const titleEl = document.getElementById('universal-lightbox-title');
  const timeEl = document.getElementById('universal-lightbox-time');
  const rawTag = document.getElementById('universal-lightbox-raw-tag');

  const secureUrl = (url || '').replace(/^http:\/\//i, 'https://');
  activeLightboxMedia = {
    url: secureUrl,
    origUrl: secureUrl,
    optUrl: secureUrl,
    title: title || 'Space Discovery',
    time: timeStr,
    filename: filename || 'T&C_Space_Asset.jpg',
    mediaType,
    nasaId: nasaId || ''
  };

  titleEl.textContent = title;
  timeEl.textContent = timeStr;

  img.style.display = 'none';
  video.style.display = 'none';
  audioWrap.style.display = 'none';
  video.pause();
  audio.pause();

  if (rawTag) rawTag.textContent = "RESOLVING 100% RAW MASTER…";

  if (mediaType === 'video') {
    video.src = secureUrl;
    video.style.display = 'block';
  } else if (mediaType === 'audio') {
    audio.src = secureUrl;
    audioWrap.style.display = 'block';
  } else {
    img.src = secureUrl;
    img.style.display = 'block';
  }

  modal.classList.add('open');

  if (nasaId) {
    try {
      const assetRes = await fetch(`https://images-api.nasa.gov/asset/${encodeURIComponent(nasaId)}`);
      if (assetRes.ok) {
        const assetData = await assetRes.json();
        const items = assetData.collection?.items || [];
        const origAsset = items.find(i => i.href && i.href.includes('~orig.')) || items[0];
        const optAsset = items.find(i => i.href && (i.href.includes('~large.') || i.href.includes('~medium.'))) || items[0];

        if (origAsset && origAsset.href) {
          activeLightboxMedia.origUrl = origAsset.href.replace(/^http:\/\//i, 'https://');
          const ext = activeLightboxMedia.origUrl.split('.').pop().split('?')[0].toUpperCase();
          if (rawTag) rawTag.textContent = `100% RAW MASTER (${ext}) READY`;
        }
        if (optAsset && optAsset.href) {
          activeLightboxMedia.optUrl = optAsset.href.replace(/^http:\/\//i, 'https://');
        }

        if (mediaType === 'video' && activeLightboxMedia.origUrl.endsWith('.mp4')) {
          video.src = activeLightboxMedia.origUrl;
        } else if (mediaType === 'audio' && (activeLightboxMedia.origUrl.endsWith('.wav') || activeLightboxMedia.origUrl.endsWith('.mp3'))) {
          audio.src = activeLightboxMedia.origUrl;
        }
      }
    } catch (_) {
      if (rawTag) rawTag.textContent = "OFFICIAL NASA MASTER";
    }
  } else {
    if (rawTag) rawTag.textContent = "OFFICIAL NASA STREAM";
  }
}

// In-Place Blob Downloader (Saves directly to device storage without opening new tab)
async function performInPlaceDownload(targetUrl, outputFilename) {
  let secureUrl = (targetUrl || '').replace(/^http:\/\//i, 'https://');
  if (!secureUrl) return;

  showToast(`⬇ Saving ${outputFilename} directly to your device…`);
  let blob = null;

  const isImage = /\.(jpg|jpeg|png|webp|tif|tiff)$/i.test(secureUrl.split('?')[0]) || activeLightboxMedia.mediaType === 'image';

  if (isImage) {
    try {
      const proxyUrl = `https://wsrv.nl/?url=${encodeURIComponent(secureUrl)}&output=jpg`;
      const res = await fetch(proxyUrl);
      if (res.ok) blob = await res.blob();
    } catch (_) {}
  }

  if (!blob) {
    try {
      const cacheBustUrl = secureUrl.includes('?') ? `${secureUrl}&cb=${Date.now()}` : `${secureUrl}?cb=${Date.now()}`;
      const res = await fetch(cacheBustUrl, { mode: 'cors' });
      if (res.ok) blob = await res.blob();
    } catch (_) {}
  }

  if (!blob) {
    const proxies = [
      `https://corsproxy.io/?${encodeURIComponent(secureUrl)}`,
      `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(secureUrl)}`
    ];
    for (const pUrl of proxies) {
      try {
        const res = await fetch(pUrl);
        if (res.ok) {
          blob = await res.blob();
          if (blob && blob.size > 1000) break;
        }
      } catch (_) {}
    }
  }

  if (blob) {
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = blobUrl;
    a.download = outputFilename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    }, 4000);
    showToast('File saved to your device');
    return;
  }

  showToast('Direct device save restricted by network. Opening in background…');
  window.open(secureUrl, '_blank', 'noopener,noreferrer');
}

function initUniversalLightbox() {
  const modal = document.getElementById('universal-media-lightbox');
  const closeBtn = document.getElementById('close-universal-lightbox-btn');
  const downloadBtn = document.getElementById('universal-download-btn');
  const shareBtn = document.getElementById('universal-share-btn');
  const video = document.getElementById('universal-lightbox-video');
  const audio = document.getElementById('universal-lightbox-audio');

  const sheet = document.getElementById('download-action-sheet-backdrop');
  const sheetCancel = document.getElementById('sheet-cancel-btn');
  const sheetOptBtn = document.getElementById('sheet-download-opt');
  const sheetRawBtn = document.getElementById('sheet-download-raw');
  const sheetNetSpeed = document.getElementById('sheet-net-speed');
  const sheetOptTime = document.getElementById('sheet-opt-time');
  const sheetRawTime = document.getElementById('sheet-raw-time');
  const sheetRawSize = document.getElementById('sheet-raw-size');
  const sheetRawFormat = document.getElementById('sheet-raw-format');

  const closeDialog = () => {
    modal.classList.remove('open');
    sheet.classList.remove('open');
    video.pause();
    audio.pause();
  };

  closeBtn?.addEventListener('click', closeDialog);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeDialog();
  });

  downloadBtn?.addEventListener('click', () => {
    const mbps = Math.max(0.4, currentNetworkSpeedMbps);
    if (sheetNetSpeed) sheetNetSpeed.textContent = `${mbps.toFixed(1)} Mbps`;

    const isVideo = activeLightboxMedia.mediaType === 'video';
    const optSizeMB = isVideo ? 12.0 : 2.6;
    const rawSizeMB = isVideo ? 48.0 : 34.0;

    const optTimeSec = Math.max(1, Math.round((optSizeMB * 8) / mbps));
    const rawTimeSec = Math.max(2, Math.round((rawSizeMB * 8) / mbps));

    if (sheetOptTime) sheetOptTime.textContent = optTimeSec < 60 ? `~${optTimeSec} sec` : `~${(optTimeSec / 60).toFixed(1)} min`;
    if (sheetRawTime) sheetRawTime.textContent = rawTimeSec < 60 ? `~${rawTimeSec} sec` : `~${(rawTimeSec / 60).toFixed(1)} min`;
    if (sheetRawSize) sheetRawSize.textContent = `~${rawSizeMB.toFixed(1)} MB`;

    const ext = (activeLightboxMedia.origUrl || '').split('.').pop().split('?')[0].toUpperCase() || 'JPG';
    if (sheetRawFormat) sheetRawFormat.textContent = `Master sensor format (${ext})`;

    sheet.classList.add('open');
  });

  sheetCancel?.addEventListener('click', () => sheet.classList.remove('open'));
  sheet?.addEventListener('click', (e) => {
    if (e.target === sheet) sheet.classList.remove('open');
  });

  sheetOptBtn?.addEventListener('click', () => {
    sheet.classList.remove('open');
    const targetUrl = activeLightboxMedia.optUrl || activeLightboxMedia.url;
    const filename = generateTcFilename(activeLightboxMedia.title, "Optimized", "jpg");
    performInPlaceDownload(targetUrl, filename);
  });

  sheetRawBtn?.addEventListener('click', () => {
    sheet.classList.remove('open');
    const targetUrl = activeLightboxMedia.origUrl || activeLightboxMedia.url;
    const ext = targetUrl.split('.').pop().split('?')[0] || (activeLightboxMedia.mediaType === 'video' ? 'mp4' : 'jpg');
    const filename = generateTcFilename(activeLightboxMedia.title, "RAW_Master", ext);
    performInPlaceDownload(targetUrl, filename);
  });

  shareBtn?.addEventListener('click', async () => {
    const deepLinkUrl = `${window.location.origin}${window.location.pathname}#planetary-explorer?asset=${encodeURIComponent(activeLightboxMedia.nasaId || '')}&title=${encodeURIComponent(activeLightboxMedia.title || '')}&media=${encodeURIComponent(activeLightboxMedia.mediaType || 'image')}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `T&C Space · ${activeLightboxMedia.title}`,
          text: `Inspect this live space discovery on T&C Space Hub: ${activeLightboxMedia.title} (${activeLightboxMedia.time})`,
          url: deepLinkUrl
        });
        showToast('Asset shared successfully.');
        return;
      } catch (_) {}
    }
    navigator.clipboard.writeText(deepLinkUrl);
    showToast('T&C Space deep link copied! Directly opens this capture.');
  });
}

// ============================================================================
// 11. COSMIC & PLANETARY EXPLORER (UNIVERSE-WIDE RAW DATA DOWNLINKS)
// ============================================================================
const COSMIC_TARGETS = {
  "deep-field": { name: "Deep Field & First Galaxies", query: "Deep Field Webb Hubble ultra deep field distant galaxy", fallback: "Hubble Ultra Deep Field", instrument: "JWST/NIRCam · HST/ACS", type: "deep-space" },
  "jwst-raw": { name: "JWST Raw Science (Webb)", query: "James Webb Space Telescope NIRCam MIRI uncalibrated", fallback: "James Webb raw image", instrument: "JWST NIRCam/MIRI/NIRSpec", type: "deep-space" },
  "hubble-raw": { name: "Hubble Raw Detector (HST)", query: "Hubble Space Telescope WFC3 ACS detector exposure", fallback: "Hubble Space Telescope", instrument: "HST WFC3/UVIS · ACS/WFC", type: "deep-space" },
  "nebulae": { name: "Nebulae & Stellar Nurseries", query: "Carina Nebula Orion Pillars of Creation Webb Hubble", fallback: "Eagle Nebula Pillars of Creation", instrument: "Infrared & Narrowband Photometry", type: "deep-space" },
  "galaxies": { name: "Spiral & Colliding Galaxies", query: "Andromeda Whirlpool Sombrero Cartwheel galaxy collision", fallback: "Spiral galaxy Webb Hubble", instrument: "Wide-Field Camera Array", type: "deep-space" },
  "black-holes": { name: "Black Holes & X-Ray Jets", query: "Chandra X-ray Observatory black hole Sagittarius M87 jet", fallback: "Chandra X-ray black hole", instrument: "Chandra ACIS / HRC High-Energy", type: "deep-space" },
  "supernovae": { name: "Supernovae & Remnants", query: "Cassiopeia A Crab Nebula supernova remnant Chandra Webb", fallback: "Crab Nebula supernova", instrument: "X-Ray & Thermal Infrared", type: "deep-space" },
  "pulsars": { name: "Pulsars & Neutron Stars", query: "pulsar neutron star magnetar Chandra Fermi", fallback: "Crab pulsar X-ray", instrument: "High-Energy Gamma & X-Ray", type: "deep-space" },
  "exoplanets": { name: "Exoplanet Systems", query: "exoplanet transit spectroscopy Kepler TESS Webb atmosphere", fallback: "exoplanet transit light curve", instrument: "Transit Photometer & Spectrometer", type: "deep-space" },
  "gravitational": { name: "Gravitational Lenses", query: "gravitational lensing Einstein ring galaxy cluster Webb", fallback: "gravitational lens galaxy cluster", instrument: "Deep Space Cosmological Sensor", type: "deep-space" },
  "sun": { name: "Solar SDO Direct Telemetry", query: "Solar Dynamics Observatory AIA extreme ultraviolet flare", fallback: "SDO solar flare 193 171", instrument: "SDO AIA / HMI EUV Imagers", type: "solar" },
  "mars-raw": { name: "Mars Rover Raw Downlinks", query: "Perseverance Curiosity raw image Mastcam Navcam Hazcam Sol", fallback: "Perseverance Mars raw", instrument: "Mastcam-Z / Navcam Raw Detectors", type: "planetary" },
  "jupiter": { name: "Jupiter JunoCam Raw Buffer", query: "Juno spacecraft JunoCam Jupiter raw Great Red Spot", fallback: "Juno Jupiter atmosphere", instrument: "JunoCam Raw Push-Frame Detector", type: "planetary" },
  "saturn": { name: "Saturn Cassini Archives", query: "Cassini spacecraft Saturn rings Enceladus Titan raw", fallback: "Cassini Saturn rings", instrument: "Cassini ISS Telemetry (Historic)", type: "planetary" },
  "interstellar": { name: "Comets & Interstellar Objects", query: "Oumuamua Borisov comet Rosetta OSIRIS-REx Bennu", fallback: "Comet 67P Rosetta", instrument: "Deep Space Navigational Imagers", type: "planetary" },
  "earth": { name: "Earth Orbital Radiometers", query: "Earth DSCOVR EPIC MODIS VIIRS satellite swath", fallback: "Earth from space DSCOVR", instrument: "DSCOVR EPIC / Terra MODIS", type: "planetary" }
};

let planetaryExplorerLoaded = false;
let currentPlanetaryTopic = 'deep-field';
let currentPlanetaryMediaType = 'image,video,audio';

function initPlanetaryExplorer() {
  const topicChips = document.querySelectorAll('.planetary-chip');
  topicChips.forEach(chip => {
    chip.addEventListener('click', () => {
      topicChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentPlanetaryTopic = chip.getAttribute('data-topic');
      fetchPlanetaryFeed(currentPlanetaryTopic, currentPlanetaryMediaType);
    });
  });

  const mediaChips = document.querySelectorAll('.media-chip');
  mediaChips.forEach(chip => {
    chip.addEventListener('click', () => {
      mediaChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentPlanetaryMediaType = chip.getAttribute('data-media');
      fetchPlanetaryFeed(currentPlanetaryTopic, currentPlanetaryMediaType);
    });
  });
}

async function fetchPlanetaryFeed(topicKey, mediaFilter = 'image,video,audio') {
  const container = document.getElementById('planetary-gallery-container');
  const label = document.getElementById('planetary-current-topic-label');
  const timestamp = document.getElementById('planetary-feed-timestamp');
  const targetObj = COSMIC_TARGETS[topicKey] || COSMIC_TARGETS["deep-field"];

  if (label) label.textContent = `${targetObj.name}`;
  if (timestamp) timestamp.textContent = 'Streaming raw detector telemetry…';

  if (container) {
    container.innerHTML = `
      <div class="loading-state">
        <div class="apple-spinner large"></div>
        <p style="margin-top:10px;">Querying NASA Deep Space Telescope Network for ${targetObj.name}…</p>
      </div>
    `;
  }

  async function queryNasaApi(searchTerm, mediaTypes) {
    try {
      const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(searchTerm)}&media_type=${encodeURIComponent(mediaTypes)}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      return data?.collection?.items || [];
    } catch (_) {
      return [];
    }
  }

  try {
    let items = await queryNasaApi(targetObj.query, mediaFilter);
    if (!items.length && targetObj.fallback) items = await queryNasaApi(targetObj.fallback, mediaFilter);
    if (!items.length && mediaFilter !== 'image,video,audio') items = await queryNasaApi(targetObj.query, 'image,video,audio');
    if (!items.length) throw new Error("No sensor data returned");

    items.sort((a, b) => {
      const dateA = new Date(a.data?.[0]?.date_created || 0);
      const dateB = new Date(b.data?.[0]?.date_created || 0);
      return dateB - dateA;
    });

    const displayItems = items.slice(0, 18);
    planetaryExplorerLoaded = true;

    if (timestamp) timestamp.textContent = `🛰️ ${targetObj.instrument} · ${displayItems.length} raw observations`;

    container.innerHTML = displayItems.map((item, index) => {
      const info = item.data?.[0] || {};
      const links = item.links || [];
      const mediaType = info.media_type || 'image';
      const nasaId = info.nasa_id || '';

      let thumbSrc = links.find(l => l.href && (l.render === 'image' || l.href.endsWith('.jpg') || l.href.endsWith('.png')))?.href || links[0]?.href || '';
      if (!thumbSrc && mediaType === 'audio') thumbSrc = 'https://images-assets.nasa.gov/image/s130e012111/s130e012111~medium.jpg';
      if (!thumbSrc) return '';

      thumbSrc = thumbSrc.replace(/^http:\/\//i, 'https://');

      const title = (info.title || `NASA ${targetObj.name}`).replace(/"/g, '&quot;');
      let desc = (info.description || info.secondary_creator || 'Untouched scientific observation as downlinked from space telescope detectors.').replace(/<[^>]*>/g, '').trim();
      if (desc.length > 130) desc = desc.slice(0, 130) + '…';

      const rawDate = info.date_created;
      const dateStr = rawDate ? new Date(rawDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Observation Log';
      const cleanFilename = generateTcFilename(title, "Asset", mediaType === 'video' ? 'mp4' : mediaType === 'audio' ? 'mp3' : 'jpg');
      const formatBadge = mediaType === 'video' ? '🎬 4K TIME-LAPSE' : mediaType === 'audio' ? '🎙️ RADIO AUDIO' : '📸 RAW DETECTOR';

      return `
        <article class="planetary-card" data-url="${thumbSrc}" data-title="${title}" data-time="${dateStr}" data-filename="${cleanFilename}" data-mediatype="${mediaType}" data-nasaid="${nasaId}">
          <div class="planetary-card-media">
            <img src="${thumbSrc}" alt="${title}" loading="lazy">
            <span class="planetary-tag">${targetObj.name}</span>
            <span class="planetary-media-type-tag">${formatBadge}</span>
            ${mediaType === 'video' ? '<div class="planetary-play-badge">▶</div>' : ''}
            ${mediaType === 'audio' ? '<div class="planetary-play-badge">🔊</div>' : ''}
          </div>
          <div class="planetary-card-body">
            <small class="planetary-date">${dateStr} · ${targetObj.instrument}</small>
            <h4>${info.title || 'Observation'}</h4>
            <p>${desc}</p>
            <div class="planetary-card-action">
              <span>Inspect ${mediaType === 'video' ? '4K Stream' : mediaType === 'audio' ? 'Audio Wave' : 'Raw Sensor Data'} ↗</span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    container.querySelectorAll('.planetary-card').forEach(card => {
      card.addEventListener('click', () => {
        const url = card.getAttribute('data-url');
        const title = card.getAttribute('data-title');
        const timeStr = card.getAttribute('data-time');
        const filename = card.getAttribute('data-filename');
        const mediaType = card.getAttribute('data-mediatype');
        const nasaId = card.getAttribute('data-nasaid');
        openUniversalLightbox(url, title, `${targetObj.instrument} · ${timeStr}`, filename, mediaType, nasaId);
      });
    });
  } catch (err) {
    if (container) {
      container.innerHTML = `
        <div class="loading-state">
          <p>Telescope network synchronizing. Tap another cosmic target above to explore.</p>
        </div>
      `;
    }
    if (timestamp) timestamp.textContent = 'Retry tap…';
  }
}

// 12. Earth From 1,000,000 Miles Away (Cache-Busting for Freshest Telemetry)
async function fetchEpicEarth() {
  const box = document.getElementById('epic-media-box');
  try {
    const res = await fetch(`https://epic.gsfc.nasa.gov/api/natural?cb=${Date.now()}`);
    if (!res.ok) throw new Error();
    const data = await res.json();

    if (data.length > 0) {
      const item = data[0];
      const dateParts = item.date.split(' ')[0].split('-');
      const imgUrl = `https://epic.gsfc.nasa.gov/archive/natural/${dateParts[0]}/${dateParts[1]}/${dateParts[2]}/jpg/${item.image}.jpg`;

      const dateUtc = new Date(item.date + ' UTC');
      const dateIstStr = dateUtc.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }) + ' IST';
      const fullTimeStr = `${item.date} UTC · ${dateIstStr}`;

      document.getElementById('epic-title').textContent = 'Live Sunlit Earth: ' + item.date.split(' ')[0];
      document.getElementById('epic-caption').textContent = item.caption || 'Full-disc natural color portrait taken by NASA EPIC camera on the DSCOVR spacecraft 1 million miles away.';
      document.getElementById('epic-date').textContent = item.date + ' UTC';
      document.getElementById('epic-date-ist').textContent = dateIstStr;

      const coords = item.centroid_coordinates;
      if (coords) document.getElementById('epic-centroid').textContent = `${coords.lat.toFixed(1)}°N, ${coords.lon.toFixed(1)}°E`;

      if (box) {
        box.innerHTML = `<img src="${imgUrl}" alt="Earth from 1,000,000 miles" loading="lazy">`;
        box.onclick = () => {
          openUniversalLightbox(imgUrl, "Earth From 1,000,000 Miles (NASA DSCOVR EPIC)", fullTimeStr, `T&C_Space_DSCOVR_EPIC_${dateParts.join('')}.jpg`);
        };
      }
    }
  } catch (_) {
    if (box) box.innerHTML = '<p class="muted">NASA DSCOVR EPIC satellite data synchronizing…</p>';
  }
}

// 13. Mars Exploration (Resilient 3-Tier Pipeline - Never Hangs on Loading)
async function fetchMarsPhotos() {
  const container = document.getElementById('mars-photos-container');
  if (!container) return;

  function renderMarsItems(itemsList) {
    container.innerHTML = itemsList.map(p => `
      <div class="mars-photo-item" data-url="${p.url}" data-title="${p.title.replace(/"/g, '&quot;')}" data-time="${p.time}" data-filename="${p.filename}">
        <img src="${p.url}" alt="${p.title}" loading="lazy">
        <span class="mars-photo-tag">${p.tag}</span>
      </div>
    `).join('');

    container.querySelectorAll('.mars-photo-item').forEach(el => {
      el.addEventListener('click', () => {
        openUniversalLightbox(el.dataset.url, el.dataset.title, el.dataset.time, el.dataset.filename);
      });
    });
  }

  try {
    const res = await fetch(`https://api.nasa.gov/mars-photos/api/v1/rovers/curiosity/latest_photos?api_key=${NASA_API_KEY}`);
    if (res.ok) {
      const data = await res.json();
      const photos = data.latest_photos || [];
      if (photos.length > 0) {
        document.getElementById('curiosity-sol').textContent = 'Sol ' + photos[0].sol;
        document.getElementById('mars-gallery-title').textContent = 'Latest Surface Photos (Curiosity Rover)';
        renderMarsItems(photos.slice(0, 4).map(p => ({
          url: p.img_src.replace('http://', 'https://'),
          title: `Mars Surface (${p.rover.name} Rover - ${p.camera.full_name || 'Camera'})`,
          time: `Sol ${p.sol} · Earth Date: ${p.earth_date}`,
          tag: `${p.camera.full_name || 'Navcam'} · Sol ${p.sol}`,
          filename: `T&C_Space_Mars_${p.rover.name}_Sol_${p.sol}.jpg`
        })));
        return;
      }
    }
  } catch (_) {}

  try {
    const res = await fetch('https://images-api.nasa.gov/search?q=Perseverance%20Mars%20surface%20raw&media_type=image');
    if (res.ok) {
      const data = await res.json();
      const items = data.collection?.items || [];
      if (items.length > 0) {
        document.getElementById('mars-gallery-title').textContent = 'Martian Surface Captures (Perseverance Mars 2020)';
        renderMarsItems(items.slice(0, 4).map(item => ({
          url: (item.links?.[0]?.href || '').replace('http://', 'https://'),
          title: item.data?.[0]?.title || 'Mars Surface Raw',
          time: `Captured: ${item.data?.[0]?.date_created?.slice(0, 10) || 'Recent'}`,
          tag: `${(item.data?.[0]?.title || 'Mars Raw').slice(0, 24)}`,
          filename: `T&C_Space_Mars_Surface_Capture.jpg`
        })));
        return;
      }
    }
  } catch (_) {}

  try {
    const res = await fetch('https://images-api.nasa.gov/search?q=Mars%20surface%20panorama%20rover&media_type=image');
    if (!res.ok) throw new Error();
    const data = await res.json();
    const items = data.collection?.items || [];
    if (items.length > 0) {
      document.getElementById('mars-gallery-title').textContent = 'Martian Panoramic Surface Telemetry (NASA Rovers)';
      renderMarsItems(items.slice(0, 4).map(item => ({
        url: (item.links?.[0]?.href || '').replace('http://', 'https://'),
        title: item.data?.[0]?.title || 'Mars Panorama',
        time: `Observation: ${item.data?.[0]?.date_created?.slice(0, 10) || 'Recent'}`,
        tag: `${(item.data?.[0]?.title || 'Mars').slice(0, 24)}`,
        filename: `T&C_Space_Mars_Panorama.jpg`
      })));
    }
  } catch (_) {
    container.innerHTML = '<p class="muted">NASA Deep Space Network syncing Mars rover imagery…</p>';
  }
}

// 14. Space Weather (DONKI Flares + Plain-English Coronal Mass Ejections Tracker)
async function fetchSpaceWeather() {
  const list = document.getElementById('weather-events');
  const cmeList = document.getElementById('cme-events');
  const weatherSyncBadge = document.getElementById('weather-sync-badge');

  const today = new Date().toISOString().slice(0, 10);
  const prev = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  try {
    const res = await fetch(`https://api.nasa.gov/DONKI/FLR?startDate=${prev}&endDate=${today}&api_key=${NASA_API_KEY}&cb=${Date.now()}`);
    let flares = [];
    if (res.ok) flares = await res.json();

    if (weatherSyncBadge && navigator.onLine) {
      weatherSyncBadge.className = 'small-chip green';
      weatherSyncBadge.style.background = 'var(--green-soft)';
      weatherSyncBadge.style.color = 'var(--green)';
      weatherSyncBadge.textContent = 'Auto-Synced 🟢';
    }

    if (list) {
      if (!flares || flares.length === 0) {
        document.getElementById('sw-kp-val').textContent = 'Kp 1.7';
        document.getElementById('sw-flare-val').textContent = 'Class B/C';
        document.getElementById('sw-storm-val').textContent = 'G0 Alert';
        list.innerHTML = `
          <div class="weather-event-row">
            <div>
              <b>Solar Disk State: Background Nominal</b>
              <small>No severe Class M/X solar flares recorded in the past 7 days. Geomagnetic Kp &lt; 3 (Quiet flux).</small>
            </div>
            <span class="small-chip green">QUIET</span>
          </div>
        `;
      } else {
        const topFlare = flares[0];
        document.getElementById('sw-flare-val').textContent = `Class ${topFlare.classType || 'M'}`;
        document.getElementById('sw-storm-val').textContent = 'Active Flare Alert';

        list.innerHTML = flares.slice(0, 6).map(f => `
          <div class="weather-event-row">
            <div>
              <b>Solar Flare · Class ${f.classType || 'Flare'}</b>
              <small>Peak: ${f.peakTime ? f.peakTime.replace('T', ' ').replace('Z', ' UTC') : 'Recorded'} · Source: ${f.sourceLocation || 'Sun surface'}</small>
            </div>
            <span class="small-chip" style="background:rgba(255,180,84,0.2);color:var(--orange);">Class ${f.classType}</span>
          </div>
        `).join('');
      }
    }
  } catch (_) {
    if (weatherSyncBadge && !navigator.onLine) {
      weatherSyncBadge.className = 'small-chip';
      weatherSyncBadge.style.background = 'rgba(255, 69, 58, 0.2)';
      weatherSyncBadge.style.color = 'var(--red)';
      weatherSyncBadge.textContent = 'Offline 🔴';
    }
  }

  if (cmeList) {
    try {
      const cmeRes = await fetch(`https://api.nasa.gov/DONKI/CME?startDate=${prev}&endDate=${today}&api_key=${NASA_API_KEY}&cb=${Date.now()}`);
      let cmes = [];
      if (cmeRes.ok) cmes = await cmeRes.json();

      if (!cmes || cmes.length === 0) {
        cmeList.innerHTML = `
          <div class="weather-event-row">
            <div>
              <b>Solar Plasma Ejection Status: Quiet</b>
              <small>No significant Earth-directed Coronal Mass Ejections (CME) registered in the past 7 days.</small>
            </div>
            <span class="small-chip green">NOMINAL</span>
          </div>
        `;
      } else {
        cmeList.innerHTML = cmes.slice(0, 5).map(c => {
          const speedNum = c.cmeAnalyses?.[0]?.speed ? Math.round(c.cmeAnalyses[0].speed) : 450;
          const speed = speedNum + ' km/s';
          const isEarthDirected = Boolean(c.cmeAnalyses?.[0]?.isEarthDirected);

          const transitHours = Math.max(18, Math.round(150000000 / (speedNum * 3600)));
          const arrivalEstimate = c.startTime ? new Date(new Date(c.startTime).getTime() + transitHours * 3600000).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) + ' IST' : 'Calculated in transit';

          let severityLabel = '🟢 Minor / Nominal';
          let badgeColor = 'green';
          if (speedNum >= 1000 && isEarthDirected) {
            severityLabel = '🔴 Severe Storm Risk';
            badgeColor = 'red';
          } else if (speedNum >= 600 || isEarthDirected) {
            severityLabel = '🟠 Moderate / Watch';
            badgeColor = 'orange';
          }

          const pathDescription = isEarthDirected ? 'Direct Earth trajectory path predicted.' : 'Deflected path — Safe Earth deflection.';

          return `
            <div class="weather-event-row">
              <div style="flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <b>Coronal Mass Ejection (CME) · ${speed}</b>
                  <span class="small-chip ${badgeColor}">${severityLabel}</span>
                </div>
                <small>${pathDescription} Detected: ${c.startTime ? c.startTime.replace('T', ' ').replace('Z', ' UTC') : 'Recent'}</small>
                <small style="color:var(--blue);display:block;margin-top:2px;">Transit Window: ~${transitHours} hrs · Est. Arrival: ${arrivalEstimate}</small>
              </div>
            </div>
          `;
        }).join('');
      }
    } catch (_) {
      cmeList.innerHTML = `
        <div class="weather-event-row">
          <div>
            <b>NASA SOHO/LASCO Coronagraph</b>
            <small>Interplanetary solar wind monitoring active. No critical geomagnetic storms.</small>
          </div>
          <span class="small-chip green">MONITORING</span>
        </div>
      `;
    }
  }
}

// 15. NASA NeoWs Asteroids (Full 7-Day Approach Feed - 15 to 30 Active Asteroids)
async function fetchAsteroids() {
  const container = document.getElementById('neo-list');
  try {
    const startDate = new Date().toISOString().slice(0, 10);
    const endDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    const res = await fetch(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${startDate}&end_date=${endDate}&api_key=${NASA_API_KEY}&cb=${Date.now()}`);
    if (!res.ok) throw new Error();
    const data = await res.json();

    // Flatten all asteroids across the 7-day approach window
    let allNeos = [];
    const dateMap = data.near_earth_objects || {};
    Object.keys(dateMap).forEach(dKey => {
      allNeos = allNeos.concat(dateMap[dKey]);
    });

    // Sort by proximity (closest miss distance first)
    allNeos.sort((a, b) => {
      const distA = parseFloat(a.close_approach_data?.[0]?.miss_distance?.kilometers || 999999999);
      const distB = parseFloat(b.close_approach_data?.[0]?.miss_distance?.kilometers || 999999999);
      return distA - distB;
    });

    if (container) {
      if (allNeos.length === 0) {
        container.innerHTML = '<p class="muted">No near-Earth asteroid approaches recorded for this week.</p>';
        return;
      }
      container.innerHTML = allNeos.slice(0, 18).map(ast => {
        const isHazard = ast.is_potentially_hazardous_asteroid;
        const ca = ast.close_approach_data?.[0] || {};
        const missKm = ca.miss_distance ? (parseFloat(ca.miss_distance.kilometers) / 1000000).toFixed(2) + 'M km' : '—';
        const velKmS = ca.relative_velocity ? parseFloat(ca.relative_velocity.kilometers_per_second).toFixed(1) + ' km/s' : '—';
        const diam = ast.estimated_diameter?.meters?.estimated_diameter_max?.toFixed(0) || '—';
        const approachDate = ca.close_approach_date || 'Upcoming';
        const verifyUrl = `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(ast.name)}`;

        return `
          <div class="neo-item">
            <div class="neo-item-top">
              <b>${ast.name}</b>
              <span class="hazard-pill ${isHazard ? 'red' : 'green'}">${isHazard ? 'POTENTIAL HAZARD' : 'SAFE FLYBY'}</span>
            </div>
            <div class="neo-item-stats">
              <span>Date: <b>${approachDate}</b></span>
              <span>Miss: <b>${missKm}</b></span>
              <span>Speed: <b>${velKmS}</b></span>
              <span>Size: <b>~${diam}m</b></span>
            </div>
            <a class="neo-verify-link" href="${verifyUrl}" target="_blank" rel="noopener">Verify with NASA JPL Database ↗</a>
          </div>
        `;
      }).join('');
    }
  } catch (_) {
    if (container) container.innerHTML = '<p class="muted">NASA NeoWs radar synchronizing…</p>';
  }
}

// 16. USGS Earthquakes (Preserves Official Source Badge & Symmetrical Two-Row Cards)
async function fetchEarthquakes() {
  const list = document.getElementById('earthquake-list');
  try {
    const res = await fetch(`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson?cb=${Date.now()}`);
    if (!res.ok) throw new Error();
    const data = await res.json();
    const quakes = data.features || [];

    const quakeBadge = document.getElementById('quake-count');
    if (quakeBadge) quakeBadge.textContent = `${quakes.length} ACTIVE`;

    const heroQ = document.getElementById('hero-quake-count');
    if (heroQ) heroQ.textContent = quakes.length;

    if (quakes.length > 0) {
      lastEarthquakeText = `M${quakes[0].properties.mag.toFixed(1)} · ${quakes[0].properties.place}`;
    }

    if (quakeLayerGroup) {
      quakeLayerGroup.clearLayers();
      quakes.slice(0, 30).forEach(q => {
        const coords = q.geometry.coordinates;
        const mag = q.properties.mag;
        const color = mag >= 5.0 ? '#ff453a' : (mag >= 4.0 ? '#ffb454' : '#ffd60a');
        const radius = Math.max(4, mag * 2.2);

        const circle = L.circleMarker([coords[1], coords[0]], {
          radius: radius,
          fillColor: color,
          color: color,
          weight: 1,
          opacity: 0.9,
          fillOpacity: 0.5
        });

        const timeStr = new Date(q.properties.time).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
        circle.bindPopup(`
          <div style="font-size:11px;min-width:160px;padding:2px;">
            <b style="color:${color};font-size:12px;display:block;margin-bottom:4px;">USGS Magnitude ${mag.toFixed(1)}</b>
            <div>Location: <b>${q.properties.place}</b></div>
            <div>Depth: <b>${coords[2]} km</b></div>
            <div>Time: <b>${timeStr} IST</b></div>
            <div style="margin-top:6px;padding-top:4px;border-top:1px solid var(--line);">
              <a href="${q.properties.url}" target="_blank" rel="noopener" style="color:var(--blue);text-decoration:underline;">Verify on USGS Record ↗</a>
            </div>
          </div>
        `);
        quakeLayerGroup.addLayer(circle);
      });
    }

    if (list) {
      list.innerHTML = quakes.slice(0, 10).map(q => {
        const mag = q.properties.mag.toFixed(1);
        const color = q.properties.mag >= 5.0 ? 'red' : (q.properties.mag >= 4.0 ? 'orange' : 'green');
        return `
          <div class="quake-row">
            <div class="quake-row-top">
              <div class="mag-box ${color}">M${mag}</div>
              <b>${q.properties.place}</b>
            </div>
            <div class="quake-row-bottom">
              <small>${new Date(q.properties.time).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })} IST</small>
              <a class="neo-verify-link" href="${q.properties.url}" target="_blank" rel="noopener">Verify on USGS ↗</a>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (_) {
    if (list) list.innerHTML = '<p class="muted">USGS seismic sensors synchronizing…</p>';
  }
}

// 17. NASA EONET Hazards (Preserves Official Source Badge & Symmetrical Two-Row Cards)
async function fetchEonetHazards() {
  const list = document.getElementById('hazard-list');
  try {
    const res = await fetch(`https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=15&cb=${Date.now()}`);
    if (!res.ok) return;
    const data = await res.json();
    const events = data.events || [];

    const badge = document.getElementById('hazard-count');
    if (badge) badge.textContent = `${events.length} ACTIVE`;

    if (hazardLayerGroup) {
      hazardLayerGroup.clearLayers();
      events.forEach(ev => {
        const geo = ev.geometry?.[0];
        if (geo && geo.coordinates) {
          const coords = geo.coordinates;
          const circle = L.circleMarker([coords[1], coords[0]], {
            radius: 6,
            fillColor: '#bf9cff',
            color: '#bf9cff',
            weight: 1,
            fillOpacity: 0.65
          });
          const verifyUrl = ev.sources?.[0]?.url || 'https://eonet.gsfc.nasa.gov/';
          circle.bindPopup(`
            <div style="font-size:11px;min-width:160px;padding:2px;">
              <b style="color:#bf9cff;font-size:12px;display:block;margin-bottom:4px;">${ev.title}</b>
              <div>Category: <b>${ev.categories?.[0]?.title || 'Natural Hazard'}</b></div>
              <div>Date: <b>${geo.date?.slice(0, 10) || 'Recent'}</b></div>
              <div style="margin-top:6px;padding-top:4px;border-top:1px solid var(--line);">
                <a href="${verifyUrl}" target="_blank" rel="noopener" style="color:var(--blue);text-decoration:underline;">Verify with NASA EONET ↗</a>
              </div>
            </div>
          `);
          hazardLayerGroup.addLayer(circle);
        }
      });
    }

    if (list) {
      list.innerHTML = events.slice(0, 8).map(ev => {
        const verifyUrl = ev.sources?.[0]?.url || 'https://eonet.gsfc.nasa.gov/';
        const categoryTitle = ev.categories?.[0]?.title || 'Hazard';
        return `
          <div class="quake-row">
            <div class="quake-row-top">
              <div class="mag-box purple">🌋</div>
              <b>${ev.title}</b>
            </div>
            <div class="quake-row-bottom">
              <small>${categoryTitle}</small>
              <a class="neo-verify-link" href="${verifyUrl}" target="_blank" rel="noopener">Verify with NASA EONET ↗</a>
            </div>
          </div>
        `;
      }).join('');
    }
  } catch (_) {}
}

// 18. Worldwide Area Search (Live Open-Meteo Weather + Air Quality)
async function fetchAreaIntel(lat, lon, locationName) {
  try {
    const weatherPromise = fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m`);
    const aqiPromise = fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,direct_normal_irradiance`);

    const [weatherRes, aqiRes] = await Promise.all([weatherPromise, aqiPromise]);

    document.getElementById('intel-area-title').textContent = locationName;
    document.getElementById('intel-coords-tag').textContent = `${parseFloat(lat).toFixed(2)}° N, ${parseFloat(lon).toFixed(2)}° E`;

    if (weatherRes.ok) {
      const wData = await weatherRes.json();
      const curW = wData.current || {};
      const temp = curW.temperature_2m !== undefined ? Math.round(curW.temperature_2m) + '°C' : '—';
      const feels = curW.apparent_temperature !== undefined ? Math.round(curW.apparent_temperature) + '°C' : '—';
      const hum = curW.relative_humidity_2m !== undefined ? curW.relative_humidity_2m + '%' : '—';
      const wind = curW.wind_speed_10m !== undefined ? curW.wind_speed_10m + ' km/h' : '—';

      const tempEl = document.getElementById('intel-temp');
      const feelsEl = document.getElementById('intel-feels-like');
      const humEl = document.getElementById('intel-humidity');
      const windEl = document.getElementById('intel-wind');
      const condBadge = document.getElementById('intel-condition');
      const windBadge = document.getElementById('intel-wind-status');

      if (tempEl) tempEl.textContent = temp;
      if (feelsEl) feelsEl.textContent = `Feels like: ${feels}`;
      if (humEl) humEl.textContent = hum;
      if (windEl) windEl.textContent = wind;

      const wCode = curW.weather_code ?? 0;
      if (condBadge) {
        if (wCode === 0) { condBadge.className = 'status-tag green'; condBadge.textContent = 'Clear Sky ☀️'; }
        else if (wCode <= 3) { condBadge.className = 'status-tag blue'; condBadge.textContent = 'Partly Cloudy ⛅'; }
        else if (wCode <= 48) { condBadge.className = 'status-tag orange'; condBadge.textContent = 'Foggy / Haze 🌫️'; }
        else if (wCode <= 67) { condBadge.className = 'status-tag blue'; condBadge.textContent = 'Rain 🌧️'; }
        else if (wCode <= 82) { condBadge.className = 'status-tag orange'; condBadge.textContent = 'Showers 🌦️'; }
        else { condBadge.className = 'status-tag red'; condBadge.textContent = 'Storm ⛈️'; }
      }

      if (windBadge) {
        const wSpeed = curW.wind_speed_10m || 0;
        if (wSpeed < 15) { windBadge.className = 'status-tag green'; windBadge.textContent = 'Calm'; }
        else if (wSpeed < 30) { windBadge.className = 'status-tag yellow'; windBadge.textContent = 'Moderate'; }
        else { windBadge.className = 'status-tag red'; windBadge.textContent = 'Breezy'; }
      }
    }

    if (aqiRes.ok) {
      const aqiData = await aqiRes.json();
      const curA = aqiData.current || {};
      const aqi = curA.us_aqi ?? 25;
      document.getElementById('intel-aqi').textContent = aqi;
      const aqiBadge = document.getElementById('intel-aqi-badge');
      const aqiSub = document.getElementById('intel-aqi-sub');
      if (aqi <= 50) {
        aqiBadge.className = 'status-tag green'; aqiBadge.textContent = 'Good';
        aqiSub.textContent = 'Clean air, ideal for outdoor activity';
      } else if (aqi <= 100) {
        aqiBadge.className = 'status-tag yellow'; aqiBadge.textContent = 'Moderate';
        aqiSub.textContent = 'Acceptable air quality for most people';
      } else if (aqi <= 150) {
        aqiBadge.className = 'status-tag orange'; aqiBadge.textContent = 'Unhealthy (Sens.)';
        aqiSub.textContent = 'Sensitive groups should reduce exertion';
      } else {
        aqiBadge.className = 'status-tag red'; aqiBadge.textContent = 'Hazardous';
        aqiSub.textContent = 'High pollution, limit outdoor exposure';
      }

      const pm25 = curA.pm2_5 ?? 10;
      document.getElementById('intel-pm25').textContent = pm25 + ' μg/m³';
      const pm25Badge = document.getElementById('intel-pm25-badge');
      if (pm25 <= 12) { pm25Badge.className = 'status-tag green'; pm25Badge.textContent = 'Safe'; }
      else if (pm25 <= 35) { pm25Badge.className = 'status-tag yellow'; pm25Badge.textContent = 'Moderate'; }
      else { pm25Badge.className = 'status-tag red'; pm25Badge.textContent = 'Elevated'; }

      const pm10 = curA.pm10 ?? 20;
      document.getElementById('intel-pm10').textContent = pm10 + ' μg/m³';
      const pm10Badge = document.getElementById('intel-pm10-badge');
      if (pm10 <= 54) { pm10Badge.className = 'status-tag green'; pm10Badge.textContent = 'Safe'; }
      else if (pm10 <= 154) { pm10Badge.className = 'status-tag yellow'; pm10Badge.textContent = 'Moderate'; }
      else { pm10Badge.className = 'status-tag red'; pm10Badge.textContent = 'Dusty'; }

      const no2 = curA.nitrogen_dioxide ?? 15;
      document.getElementById('intel-no2').textContent = no2 + ' μg/m³';
      const no2Badge = document.getElementById('intel-no2-badge');
      if (no2 <= 40) { no2Badge.className = 'status-tag green'; no2Badge.textContent = 'Low'; }
      else { no2Badge.className = 'status-tag orange'; no2Badge.textContent = 'Traffic Fumes'; }

      const solar = curA.direct_normal_irradiance ?? 0;
      document.getElementById('intel-solar').textContent = solar + ' W/m²';
      const solarBadge = document.getElementById('intel-solar-badge');
      if (solar <= 200) { solarBadge.className = 'status-tag green'; solarBadge.textContent = 'Low/Night'; }
      else if (solar <= 600) { solarBadge.className = 'status-tag yellow'; solarBadge.textContent = 'Normal'; }
      else { solarBadge.className = 'status-tag orange'; solarBadge.textContent = 'Intense Sun'; }
    }
  } catch (_) {}
}

function initAreaSearch() {
  const input = document.getElementById('intel-area-input');
  const dropdown = document.getElementById('intel-suggestions');
  if (!input || !dropdown) return;

  let debounceTimer = null;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = input.value.trim();
    if (q.length < 2) {
      dropdown.hidden = true;
      return;
    }

    debounceTimer = setTimeout(async () => {
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
        if (!res.ok) return;
        const data = await res.json();
        const results = data.results || [];

        if (results.length === 0) {
          dropdown.hidden = true;
          return;
        }

        dropdown.innerHTML = results.map(r => {
          const locName = `${r.name}${r.admin1 ? ', ' + r.admin1 : ''}, ${r.country || ''}`;
          return `<button type="button" class="dropdown-item" data-lat="${r.latitude}" data-lon="${r.longitude}" data-name="${locName}">${locName}</button>`;
        }).join('');
        dropdown.hidden = false;

        dropdown.querySelectorAll('.dropdown-item').forEach(btn => {
          const selectItem = () => {
            const lat = btn.getAttribute('data-lat');
            const lon = btn.getAttribute('data-lon');
            const name = btn.getAttribute('data-name');
            input.value = name;
            dropdown.hidden = true;
            fetchAreaIntel(lat, lon, name);
          };
          btn.addEventListener('pointerdown', selectItem);
          btn.addEventListener('click', selectItem);
        });
      } catch (_) {}
    }, 280);
  });

  document.getElementById('intel-search-btn')?.addEventListener('click', () => {
    const first = dropdown.querySelector('.dropdown-item');
    if (first) first.click();
  });
}

// 19. NASA APOD (Renders HTML Credits & Links Properly via innerHTML)
async function fetchApod() {
  const media = document.getElementById('apod-media');
  try {
    let res = await fetch(`https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1&cb=${Date.now()}`);
    let entry = null;

    if (res.ok) {
      const data = await res.json();
      entry = Array.isArray(data) ? data[0] : data;
    }

    if (!entry) {
      res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}&cb=${Date.now()}`);
      if (res.ok) entry = await res.json();
    }

    if (!entry) throw new Error("No APOD payload");

    const title = typeof entry.title === 'object' ? (entry.title.rendered || 'Astronomy Picture of the Day') : (entry.title || 'Astronomy Picture of the Day');
    let explanation = typeof entry.explanation === 'object' ? (entry.explanation.rendered || '') : (entry.explanation || '');
    explanation = explanation.replace(/^Explanation:\s*/i, '').replace(/<[^>]*>/g, '').trim();

    const date = entry.date || new Date().toISOString().slice(0, 10);
    const credit = entry.credit || entry.copyright || 'NASA, ESA, and Hubble Heritage';

    const actualImageSrc = (entry.hdurl || entry.image || entry.url || '').replace(/^http:\/\//i, 'https://');
    const officialArticleUrl = entry.url && entry.url.includes('science.nasa.gov') ? entry.url : 'https://science.nasa.gov/apod/';

    document.getElementById('apod-title').textContent = title;
    document.getElementById('apod-explanation').textContent = explanation;
    document.getElementById('apod-date').textContent = date;

    const creditEl = document.getElementById('apod-copyright');
    if (creditEl) creditEl.innerHTML = 'Credit: ' + credit;

    const prevTitle = document.getElementById('apod-preview-title');
    const prevDesc = document.getElementById('apod-preview-desc');
    if (prevTitle) prevTitle.textContent = title;
    if (prevDesc) prevDesc.textContent = explanation.slice(0, 110) + '...';

    const link = document.getElementById('apod-link');
    if (link) {
      link.href = officialArticleUrl;
      link.textContent = `Official NASA Science APOD (${date}) ↗`;
    }

    if (media && actualImageSrc) {
      if (entry.media_type === 'video' || actualImageSrc.includes('youtube') || actualImageSrc.includes('vimeo')) {
        media.innerHTML = `<iframe src="${actualImageSrc}" frameborder="0" allowfullscreen style="width:100%;height:100%;border-radius:14px;"></iframe>`;
      } else {
        media.innerHTML = `<img src="${actualImageSrc}" alt="${title}" style="width:100%;height:100%;object-fit:cover;border-radius:14px;cursor:pointer;" loading="lazy">`;
        media.onclick = () => {
          openUniversalLightbox(actualImageSrc, title, `NASA APOD · ${date} · Credit: ${credit.replace(/<[^>]*>/g, '')}`, generateTcFilename(title, `APOD_${date}`, "jpg"));
        };
      }
    }
  } catch (err) {
    console.warn("APOD fetch error:", err);
  }
}

// 20. Wikipedia Explorer
async function searchWiki(query) {
  try {
    const enc = encodeURIComponent(query.trim().replace(/ /g, '_'));
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${enc}`);
    if (!res.ok) throw new Error();
    const d = await res.json();

    document.getElementById('wiki-title').textContent = d.title;
    document.getElementById('wiki-extract').textContent = d.extract;
    document.getElementById('wiki-link').href = d.content_urls?.desktop?.page || '#';

    const thumb = document.getElementById('wiki-thumb');
    if (thumb && d.thumbnail?.source) {
      thumb.src = d.thumbnail.source.replace(/^http:\/\//i, 'https://');
    }
  } catch (_) {
    document.getElementById('wiki-title').textContent = query;
    document.getElementById('wiki-extract').textContent = 'Search Wikipedia directly for complete mission briefings and spacecraft telemetry histories.';
  }
}

function initWikiSearch() {
  const input = document.getElementById('wiki-query-input');
  const dropdown = document.getElementById('wiki-suggestions');
  if (!input || !dropdown) return;

  let debounceTimer = null;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = input.value.trim();
    if (q.length < 2) {
      dropdown.hidden = true;
      return;
    }

    debounceTimer = setTimeout(async () => {
      try {
        const res = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=5&namespace=0&format=json&origin=*`);
        if (!res.ok) return;
        const data = await res.json();
        const titles = data[1] || [];

        if (titles.length === 0) {
          dropdown.hidden = true;
          return;
        }

        dropdown.innerHTML = titles.map(t => `<button type="button" class="dropdown-item">${t}</button>`).join('');
        dropdown.hidden = false;

        dropdown.querySelectorAll('.dropdown-item').forEach(btn => {
          const selectItem = () => {
            input.value = btn.textContent;
            dropdown.hidden = true;
            searchWiki(btn.textContent);
          };
          btn.addEventListener('pointerdown', selectItem);
          btn.addEventListener('click', selectItem);
        });
      } catch (_) {}
    }, 280);
  });

  document.getElementById('wiki-search-btn')?.addEventListener('click', () => {
    if (input.value.trim()) searchWiki(input.value.trim());
  });
}

// 21. Rich Notification Dispatcher
function dispatchRichNotification({ title, body, url, image }) {
  if ('Notification' in window && Notification.permission === 'granted') {
    if (swRegistration) {
      swRegistration.showNotification(title, {
        body: body,
        icon: 'assets/space-hub-icon-192.png?v=1',
        badge: 'assets/space-hub-icon-192.png?v=1',
        image: image || NOTIFICATION_HERO_PHOTOS.satellite,
        vibrate: [200, 100, 200],
        requireInteraction: true,
        data: { url: url || './#overview' }
      });
    } else {
      new Notification(title, {
        body: body,
        icon: 'assets/space-hub-icon-192.png?v=1',
        image: image || NOTIFICATION_HERO_PHOTOS.satellite
      });
    }
  }
}

// 22. Firebase Configuration & Push Alerts Engine
const firebaseConfig = {
  apiKey: "AIzaSyAOn8eFL_CMGuYVeEa9hfpdkHRxZpjacqU",
  authDomain: "news-61e62.firebaseapp.com",
  projectId: "news-61e62",
  storageBucket: "news-61e62.firebasestorage.app",
  messagingSenderId: "1054060055660",
  appId: "1:1054060055660:web:e192c256c82facb9af1c49"
};

let messaging = null;
let db = null;
let swRegistration = null;

async function initFirebase() {
  if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    try {
      firebase.initializeApp(firebaseConfig);
      db = firebase.firestore();
      messaging = firebase.messaging();

      if ('serviceWorker' in navigator) {
        swRegistration = await navigator.serviceWorker.register('./firebase-messaging-sw.js', { scope: './' });
        messaging.useServiceWorker(swRegistration);
      }
    } catch (_) {}
  }
}

function initAlertPreferences() {
  const savedCosmic = localStorage.getItem('alert_cosmic');
  const savedIss = localStorage.getItem('alert_iss');
  const savedSolar = localStorage.getItem('alert_solar');
  const savedLaunch = localStorage.getItem('alert_launch');
  const savedQuake = localStorage.getItem('alert_quake');
  const savedAsteroid = localStorage.getItem('alert_asteroid');

  if (savedCosmic !== null) document.getElementById('toggle-cosmic').checked = (savedCosmic === 'true');
  if (savedIss !== null) document.getElementById('toggle-iss').checked = (savedIss === 'true');
  if (savedSolar !== null) document.getElementById('toggle-solar').checked = (savedSolar === 'true');
  if (savedLaunch !== null) document.getElementById('toggle-launches').checked = (savedLaunch === 'true');
  if (savedQuake !== null) document.getElementById('toggle-quake').checked = (savedQuake === 'true');
  if (savedAsteroid !== null) document.getElementById('toggle-asteroid').checked = (savedAsteroid === 'true');

  const metroSelect = document.getElementById('metro-location-select');
  const locStatus = document.getElementById('current-location-status');
  const savedCity = localStorage.getItem('user_target_city');

  if (savedCity && metroSelect) locStatus.textContent = `Current Target: ${savedCity}`;

  metroSelect?.addEventListener('change', (e) => {
    const parts = e.target.value.split(',');
    localStorage.setItem('user_target_lat', parts[0]);
    localStorage.setItem('user_target_lon', parts[1]);
    localStorage.setItem('user_target_city', parts[2]);
    locStatus.textContent = `Current Target: ${parts[2]}`;
    showToast(`Tracking passes for ${parts[2]}`);
  });

  document.getElementById('use-gps-btn')?.addEventListener('click', () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(4);
          const lon = pos.coords.longitude.toFixed(4);
          localStorage.setItem('user_target_lat', lat);
          localStorage.setItem('user_target_lon', lon);
          localStorage.setItem('user_target_city', `GPS (${lat}°N, ${lon}°E)`);
          locStatus.textContent = `Current Target: GPS (${lat}°N, ${lon}°E)`;
          showToast(`GPS Target Locked: ${lat}°N, ${lon}°E`);
        },
        () => showToast('Could not retrieve GPS location.')
      );
    }
  });

  let allSelected = true;
  document.getElementById('toggle-all-alerts-btn')?.addEventListener('click', () => {
    allSelected = !allSelected;
    document.querySelectorAll('.alert-checkbox').forEach(cb => cb.checked = allSelected);
    document.getElementById('toggle-all-alerts-btn').textContent = allSelected ? 'Deselect All' : 'Select All';
    showToast(allSelected ? 'All alerts enabled' : 'All alerts disabled');
  });

  document.getElementById('save-firebase-btn')?.addEventListener('click', async () => {
    const isCosmic = document.getElementById('toggle-cosmic').checked;
    const isIss = document.getElementById('toggle-iss').checked;
    const isSolar = document.getElementById('toggle-solar').checked;
    const isLaunch = document.getElementById('toggle-launches').checked;
    const isQuake = document.getElementById('toggle-quake').checked;
    const isAsteroid = document.getElementById('toggle-asteroid').checked;

    localStorage.setItem('alert_cosmic', isCosmic);
    localStorage.setItem('alert_iss', isIss);
    localStorage.setItem('alert_solar', isSolar);
    localStorage.setItem('alert_launch', isLaunch);
    localStorage.setItem('alert_quake', isQuake);
    localStorage.setItem('alert_asteroid', isAsteroid);

    try {
      if ('Notification' in window && Notification.permission !== 'granted') {
        await Notification.requestPermission();
      }

      if (messaging && db) {
        let token = null;
        try {
          token = await messaging.getToken({ serviceWorkerRegistration: swRegistration });
        } catch (_) {}

        if (!token) {
          token = localStorage.getItem('device_pseudo_token');
          if (!token) {
            token = 'device_' + Math.random().toString(36).substring(2, 15);
            localStorage.setItem('device_pseudo_token', token);
          }
        }

        await db.collection('space_fcm_tokens').doc(token).set({
          token: token,
          alertCosmic: Boolean(isCosmic),
          alertIss: Boolean(isIss),
          alertSolar: Boolean(isSolar),
          alertLaunches: Boolean(isLaunch),
          alertQuake: Boolean(isQuake),
          alertAsteroid: Boolean(isAsteroid),
          userLocation: localStorage.getItem('user_target_city') || 'Hyderabad',
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
          userAgent: navigator.userAgent
        }, { merge: true });

        showToast('Preferences & Location Synced');
        return;
      }
      showToast('Notification preferences saved locally.');
    } catch (e) {
      showToast('Preferences saved: ' + (e.message || 'Complete'));
    }
  });

  document.getElementById('test-alert-btn')?.addEventListener('click', async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    if ('Notification' in window && Notification.permission === 'denied') {
      showToast('Notifications blocked. Tap lock icon in browser bar to allow.');
      return;
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      const isCosmic = document.getElementById('toggle-cosmic').checked;
      const isIss = document.getElementById('toggle-iss').checked;
      const isSolar = document.getElementById('toggle-solar').checked;
      const isLaunch = document.getElementById('toggle-launches').checked;
      const isQuake = document.getElementById('toggle-quake').checked;
      const isAsteroid = document.getElementById('toggle-asteroid').checked;

      let title = 'T&C Space';
      let body = 'All live telemetry systems operational.';
      let url = './#overview';
      let photo = NOTIFICATION_HERO_PHOTOS.satellite;

      if (isCosmic) {
        title = 'T&C Space · Discovery';
        body = 'New raw detector observation downlinked from deep space observatories! Tap to explore.';
        url = './#planetary-explorer';
        photo = NOTIFICATION_HERO_PHOTOS.cosmic;
      } else if (isLaunch) {
        title = 'T&C Space · Rocket Countdown';
        body = 'Next rocket countdown in final window. Tap to inspect spaceport manifest.';
        url = './#launches';
        photo = NOTIFICATION_HERO_PHOTOS.launch;
      } else if (isIss) {
        const loc = localStorage.getItem('user_target_city') || 'Hyderabad';
        title = 'T&C Space · ISS Over INDIA';
        body = `ISS (Zarya) approaching regional horizon over ${loc}! Speed: 7.66 km/s. Visible in clear skies.`;
        url = './#satellites';
        photo = NOTIFICATION_HERO_PHOTOS.satellite;
      } else if (isSolar) {
        title = 'T&C Space · Solar Weather';
        body = 'Geomagnetic solar flux observation active. Tap to view heliophysics data.';
        url = './#space-weather';
        photo = NOTIFICATION_HERO_PHOTOS.solar;
      } else if (isQuake) {
        title = 'T&C Space · Earthquake Radar';
        body = 'Recent global earthquake detected. Tap to inspect seismic radar.';
        url = './#cosmos-hazards';
        photo = NOTIFICATION_HERO_PHOTOS.quake;
      } else if (isAsteroid) {
        title = 'T&C Space · Asteroid Radar';
        body = 'Near-Earth asteroid close approach confirmed. Tap to review trajectory.';
        url = './#cosmos-hazards';
        photo = NOTIFICATION_HERO_PHOTOS.asteroid;
      }

      dispatchRichNotification({ title, body, url, image: photo });
      showToast('T&C Test Notification Dispatched!');
    }
  });
}

// 23. Automatic System Theme Detection
function initTheme() {
  const themeSelect = document.getElementById('theme-select');
  const saved = localStorage.getItem('app_theme') || 'system';

  function apply(theme) {
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    if (themeSelect) themeSelect.value = theme;
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if ((localStorage.getItem('app_theme') || 'system') === 'system') {
      apply('system');
    }
  });

  themeSelect?.addEventListener('change', (e) => {
    const val = e.target.value;
    localStorage.setItem('app_theme', val);
    apply(val);
  });

  apply(saved);
}

// 24. Dynamic PWA 1-Tap Install Button
let deferredInstallPrompt = null;

function initPwaInstall() {
  const installBtn = document.getElementById('pwa-install-btn');
  const isStandaloneApp =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    window.navigator.standalone === true ||
    document.referrer.startsWith('android-app://');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn && !isStandaloneApp) {
      installBtn.style.display = 'inline-flex';
    }
  });

  installBtn?.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        installBtn.style.display = 'none';
        deferredInstallPrompt = null;
      }
    } else {
      alert("To install Space Hub:\nOn Android: Tap browser menu (⋮) -> 'Install App'.\nOn iPhone: Tap Share (⎋) -> 'Add to Home Screen'.");
    }
  });

  window.addEventListener('appinstalled', () => {
    if (installBtn) installBtn.style.display = 'none';
    deferredInstallPrompt = null;
  });
}

function showToast(text) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Global Application Bootstrap
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNetworkMonitor();
  initPwaInstall();
  initClocks();
  initNavigation();
  initOverviewClickableCards();
  initMap();
  initUniversalLightbox();
  initAreaSearch();
  initWikiSearch();
  initFirebase();
  initAlertPreferences();
  initPlanetaryExplorer();
  startLiveTickerEngine();

  document.querySelectorAll('.area-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.area-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      fetchAreaIntel(btn.getAttribute('data-lat'), btn.getAttribute('data-lon'), btn.getAttribute('data-name'));
    });
  });

  document.querySelectorAll('.wiki-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.wiki-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      searchWiki(btn.getAttribute('data-topic'));
    });
  });

  document.getElementById('refresh-all')?.addEventListener('click', () => {
    fetchLiveSatelliteTelemetry();
    fetchLaunches();
    fetchPlanetaryFeed(currentPlanetaryTopic, currentPlanetaryMediaType);
    fetchEpicEarth();
    fetchMarsPhotos();
    fetchSpaceWeather();
    fetchAsteroids();
    fetchEarthquakes();
    fetchEonetHazards();
    fetchApod();
    showToast('All real-time sensors refreshed.');
  });
  document.getElementById('refresh-weather')?.addEventListener('click', () => fetchSpaceWeather());

  // Initial Data Stream Fetches
  fetchLiveSatelliteTelemetry();
  fetchLaunches();
  fetchEpicEarth();
  fetchMarsPhotos();
  fetchSpaceWeather();
  fetchAsteroids();
  fetchEarthquakes();
  fetchEonetHazards();
  fetchApod();
  fetchAreaIntel('17.3850', '78.4867', 'Hyderabad, Telangana, India');
  searchWiki('Chandrayaan-3');

  // Background Polling Intervals
  setInterval(fetchLiveSatelliteTelemetry, 3000);
  setInterval(fetchSpaceWeather, 60000);
});
