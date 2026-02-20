import { useState, useCallback, useRef, useEffect } from 'react';
import NoiseMap from './components/NoiseMap';
import ImpactPanel from './components/ImpactPanel';
import { VILLAGES, getNoiseZone, NOISE_ZONES, BUILDING_COUNTS, RUNWAY_CENTER } from './data/mapData';

function Header() {
  return (
    <header className="bg-[#0f1419] border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <a
          href="https://www.noairport.org.il/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 opacity-90 hover:opacity-100 transition-opacity"
          aria-label="noairport.org.il"
        >
          <img
            src="https://www.noairport.org.il/wp-content/uploads/2018/03/logo-white.png"
            alt="לא לשדה תעופה בעמק יזרעאל"
            className="h-10 md:h-12 w-auto object-contain"
          />
          <div>
            <h1 className="font-black text-sm md:text-base leading-tight">לא לשדה תעופה</h1>
            <p className="text-xs text-gray-400">בעמק יזרעאל</p>
          </div>
        </a>
      </div>
    </header>
  );
}

function Hero({ onScrollToMap }) {
  return (
    <section className="relative bg-gradient-to-b from-[#0f1419] via-[#1a2332] to-[#0f1419]">
      <div className="flex flex-col items-center justify-center px-4 py-14 md:py-20 text-center">
        <h2 className="text-4xl md:text-6xl font-black leading-tight mb-6">
          מצילים את
          <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#6bb83a] to-[#5a9e2e]"> העמק</span>
        </h2>

        <p className="text-gray-400 text-base md:text-lg max-w-lg mx-auto mb-8">
          גלו כיצד שדה תעופה בינלאומי ברמת דוד ישפיע על הישוב שלכם
        </p>

        <button
          onClick={onScrollToMap}
          className="inline-flex items-center justify-center gap-2 min-w-[200px] min-h-[52px] sm:min-w-[240px] sm:min-h-[56px] py-4 px-10 rounded-full text-base sm:text-lg font-bold text-white whitespace-nowrap bg-gradient-to-l from-[#3a6b1e] to-[#4a8526] hover:from-[#4a8526] hover:to-[#5a9e2e] transition-all duration-300 shadow-lg shadow-[#2d5016]/40 hover:shadow-[#3a6b1e]/50 cursor-pointer"
        >
          <span>מפת הרעש</span>
          <svg className="w-5 h-5 flex-shrink-0 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>

        <div className="flex flex-wrap justify-center gap-8 mt-12">
          {[
            { num: '16,085+', label: 'מבנים בתחום הרעש' },
            { num: '500M', label: 'ציפורים נודדות בסכנה' },
            { num: '250K', label: 'דונם חקלאיים בסיכון' },
          ].map(({ num, label }) => (
            <div key={label}>
              <div className="text-2xl md:text-3xl font-black text-white">{num}</div>
              <div className="text-xs text-gray-500 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function VillageSelector({ selectedVillage, onSelect, onGeolocate, geoStatus, searchInputRef }) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = search
    ? VILLAGES.filter(v => v.name.includes(search))
    : VILLAGES;

  const handleSelect = (village) => {
    onSelect(village);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div className="absolute top-4 right-4 left-4 md:left-auto md:w-96 z-[1000]">
      <div className="bg-[#1a2332]/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-700/50">
        <div className="p-3">
          <div className="flex gap-2">
            <div className="relative flex-1" ref={dropdownRef}>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="🔍 חפשו ישוב..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setIsOpen(true); }}
                onFocus={() => setIsOpen(true)}
                className="w-full bg-[#0f1419] border border-gray-600/50 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#4a8526]/60 focus:ring-1 focus:ring-[#3a6b1e]/40"
              />
              {isOpen && (
                <div className="absolute top-full mt-1 w-full bg-[#1a2332] border border-gray-700/50 rounded-lg shadow-xl max-h-60 overflow-y-auto z-[1001]">
                  {filtered.length === 0 ? (
                    <div className="p-3 text-xs text-gray-500 text-center">לא נמצאו תוצאות</div>
                  ) : (
                    filtered.map((village) => (
                      <button
                        key={village.name}
                        onClick={() => handleSelect(village)}
                        className="w-full text-right px-3 py-2 hover:bg-gray-700/30 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div>
                          <span className="text-sm text-white">{village.name}</span>
                          <span className="text-xs text-gray-500 mr-2">{village.type}</span>
                        </div>
                        {village.zone && (
                          <span
                            className="text-xs font-bold px-2 py-0.5 rounded-full"
                            style={{
                              background: NOISE_ZONES.find(z => z.level === village.zone)?.fillColor + '30',
                              color: NOISE_ZONES.find(z => z.level === village.zone)?.fillColor,
                            }}
                          >
                            {village.zone} Ldn
                          </span>
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <button
              onClick={onGeolocate}
              disabled={geoStatus === 'loading'}
              className="flex items-center gap-1 bg-[#3a6b1e]/25 hover:bg-[#3a6b1e]/35 border border-[#4a8526]/40 text-[#8dd65a] px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {geoStatus === 'loading' ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
              <span className="hidden md:inline">מיקום</span>
            </button>
          </div>
          {geoStatus === 'error' && (
            <p className="text-xs text-[#8dd65a] mt-2 px-1 animate-pulse">
              בחרו את הישוב שלכם מהרשימה למעלה
            </p>
          )}
          {geoStatus === 'loading' && (
            <p className="text-xs text-blue-400 mt-2 px-1">מאתר את המיקום שלכם...</p>
          )}
          {selectedVillage && (
            <div className="mt-2 flex items-center gap-2 px-1">
              <span className="text-xs text-gray-400">נבחר:</span>
              <span className="text-xs font-bold text-white">{selectedVillage.name}</span>
              {selectedVillage.zone ? (
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: NOISE_ZONES.find(z => z.level === selectedVillage.zone)?.fillColor + '30',
                    color: NOISE_ZONES.find(z => z.level === selectedVillage.zone)?.fillColor,
                  }}
                >
                  {selectedVillage.zone} Ldn
                </span>
              ) : (
                <span className="text-xs text-gray-500">מחוץ לתחום הרעש</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="absolute bottom-4 right-4 z-[1000] bg-[#1a2332]/90 backdrop-blur-md rounded-xl p-3 border border-gray-700/50 shadow-lg">
      <h4 className="text-xs font-bold text-gray-300 mb-2">מקרא — תחומי רעש (Ldn)</h4>
      <div className="space-y-1">
        {NOISE_ZONES.map((zone) => (
          <div key={zone.level} className="flex items-center gap-2">
            <div className="w-4 h-3 rounded-sm" style={{ background: zone.fillColor, opacity: 0.7 }} />
            <span className="text-xs text-gray-300">{zone.level} Ldn</span>
            <span className="text-xs text-gray-500">
              ({BUILDING_COUNTS[zone.level]?.toLocaleString('he-IL')} מבנים)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Footer() {
  const partners = [
    'החברה להגנת הטבע', 'אדם טבע ודין', 'השומר החדש',
    'התנועה הקיבוצית', 'תנועת המושבים', 'מכון ריפמן',
    'מועצה אזורית עמק יזרעאל', 'מועצה אזורית מגידו',
    'עיריית יקנעם', 'מגדל העמק', 'רמת ישי', 'קריית טבעון',
    'מרכז השלטון האזורי', 'תנועת אור',
  ];

  return (
    <footer className="bg-[#0a0e13] border-t border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <h3 className="text-center font-bold text-gray-400 mb-6">שותפים למאבק</h3>
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {partners.map((p) => (
            <span key={p} className="bg-[#1a2332] text-gray-400 text-xs px-3 py-1.5 rounded-full border border-gray-700/30">
              {p}
            </span>
          ))}
        </div>

        <div className="text-center space-y-2 pt-6 border-t border-gray-800">
          <p className="text-sm text-gray-400">
            הקמת שדה תעופה בינלאומי בעמק יזרעאל תהווה בכייה לדורות
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
            <a href="mailto:no2ramatdavid@gmail.com" className="hover:text-white transition-colors">
              no2ramatdavid@gmail.com
            </a>
            <span>|</span>
            <a
              href="https://www.noairport.org.il/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              האתר הרשמי
            </a>
          </div>
          <p className="text-xs text-gray-600 mt-4">
            מפה אינטראקטיבית למטרות הסברה. נתוני הרעש מבוססים על תחזית רעש נת״י.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [geoStatus, setGeoStatus] = useState('idle');
  const [showPanel, setShowPanel] = useState(false);
  const mapRef = useRef(null);
  const searchInputRef = useRef(null);
  const geoAttempted = useRef(false);

  const handleSelectVillage = useCallback((village) => {
    setSelectedVillage(village);
    setShowPanel(true);
  }, []);

  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoStatus('error');
      // Focus search input so user can pick a village
      setTimeout(() => searchInputRef.current?.focus(), 300);
      return;
    }

    setGeoStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const zone = getNoiseZone(latitude, longitude);

        let nearest = VILLAGES[0];
        let minDist = Infinity;
        for (const v of VILLAGES) {
          const d = Math.sqrt((v.lat - latitude) ** 2 + (v.lng - longitude) ** 2);
          if (d < minDist) {
            minDist = d;
            nearest = v;
          }
        }

        const userVillage = {
          name: nearest.name,
          lat: latitude,
          lng: longitude,
          type: nearest.type,
          zone,
        };
        handleSelectVillage(userVillage);
        setGeoStatus('success');
      },
      () => {
        setGeoStatus('error');
        // Focus search input so user can pick a village
        setTimeout(() => searchInputRef.current?.focus(), 300);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [handleSelectVillage]);

  // Auto-trigger geolocation on first load
  useEffect(() => {
    if (!geoAttempted.current) {
      geoAttempted.current = true;
      handleGeolocate();
    }
  }, [handleGeolocate]);

  const scrollToMap = () => {
    mapRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Hero onScrollToMap={scrollToMap} />

      <section ref={mapRef} className="flex-1">
        <div className="bg-[#0f1419] py-4 px-4 text-center">
          <h3 className="text-lg font-bold">
            מפת תחומי הרעש — שדה תעופה בינלאומי ברמת דוד
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            לחצו על ישוב במפה או חפשו בשורת החיפוש למעלה
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:h-[calc(100vh-60px)]">
          <div className="relative h-[55vh] lg:h-full lg:flex-1">
            <VillageSelector
              selectedVillage={selectedVillage}
              onSelect={handleSelectVillage}
              onGeolocate={handleGeolocate}
              geoStatus={geoStatus}
              searchInputRef={searchInputRef}
            />
            <Legend />
            <NoiseMap
              selectedVillage={selectedVillage}
              onVillageClick={handleSelectVillage}
            />
          </div>

          {showPanel && selectedVillage && (
            <div className="w-full lg:w-[380px] max-h-[60vh] lg:max-h-none lg:h-full border-t lg:border-t-0 lg:border-r border-gray-700/50 flex-shrink-0 overflow-y-auto">
              <ImpactPanel
                village={selectedVillage}
                onClose={() => { setShowPanel(false); setSelectedVillage(null); }}
              />
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
