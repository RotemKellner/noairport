import { useState, useRef, useCallback } from 'react';
import {
  ZONE_IMPACTS,
  OUTSIDE_ZONE_INFO,
  DB_COMPARISONS,
  BUILDING_COUNTS,
  playJetFlyover,
} from '../data/mapData';

function SeverityMeter({ level }) {
  const levels = [55, 60, 65, 70, 75];
  const idx = levels.indexOf(level);
  return (
    <div className="flex items-center gap-1.5 mt-2">
      {levels.map((l, i) => (
        <div
          key={l}
          className="h-3 flex-1 rounded-full transition-all duration-500"
          style={{
            background: i <= idx
              ? `hsl(${40 - i * 10}, 90%, ${55 - i * 5}%)`
              : '#2a3444',
          }}
        />
      ))}
    </div>
  );
}

function SoundVisualizer({ isPlaying }) {
  if (!isPlaying) return null;
  return (
    <div className="flex items-end gap-0.5 h-6 mr-2">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="sound-bar w-1 bg-red-500 rounded-full"
          style={{ height: `${10 + Math.random() * 14}px` }}
        />
      ))}
    </div>
  );
}

function ImpactSection({ icon, title, items, color }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="mb-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full text-right group cursor-pointer"
      >
        <span className="text-xl">{icon}</span>
        <h4 className="font-bold text-sm flex-1" style={{ color }}>{title}</h4>
        <svg
          className={`w-4 h-4 transition-transform duration-200 text-gray-400 ${expanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {expanded && (
        <ul className="mt-2 space-y-1.5 pr-7">
          {items.map((item, i) => (
            <li key={i} className="text-xs leading-relaxed text-gray-300 flex gap-2">
              <span className="text-gray-500 mt-0.5 flex-shrink-0">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ImpactPanel({ village, onClose }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const handlePlaySound = useCallback(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.stop();
      setIsPlaying(false);
      return;
    }
    if (!village.zone) return;

    setIsPlaying(true);
    const result = playJetFlyover(village.zone);
    audioRef.current = result;
    setTimeout(() => {
      setIsPlaying(false);
      audioRef.current = null;
    }, result.duration * 1000);
  }, [village.zone, isPlaying]);

  if (!village) return null;

  const zone = village.zone;
  const impacts = zone ? ZONE_IMPACTS[zone] : null;
  const comparison = zone ? DB_COMPARISONS[zone] : null;
  const buildingCount = zone ? BUILDING_COUNTS[zone] : null;

  return (
    <div className="h-full flex flex-col bg-[#141c26] border-r border-gray-700/50">
      <div className="flex items-center justify-between p-4 border-b border-gray-700/50 bg-[#1a2332]">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg truncate">{village.name}</h3>
          <p className="text-xs text-gray-400">{village.type}</p>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-700/50 transition-colors text-gray-400 hover:text-white cursor-pointer mr-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {zone ? (
          <>
            <div className="bg-[#1a2332] rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className={`px-3 py-1 rounded-full text-white text-xs font-bold ${impacts.severityClass}`}>
                  {impacts.severity}
                </div>
                <span className="text-2xl font-black text-white">{zone} Ldn</span>
              </div>
              <SeverityMeter level={zone} />
              <p className="text-xs text-gray-400 mt-3">
                רמת רעש קבועה של {zone} דציבל — {comparison.text}
              </p>
              {buildingCount && (
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className="text-gray-500">🏘️</span>
                  <span className="text-gray-300">
                    <strong className="text-white">{buildingCount.toLocaleString('he-IL')}</strong> מבנים באזור רעש זה
                  </span>
                </div>
              )}
            </div>

            <div className="bg-[#1a2332] rounded-xl p-4">
              <p className="text-xs text-gray-300 leading-relaxed mb-3">
                {impacts.flyoverNote}
              </p>
              <button
                onClick={handlePlaySound}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-sm transition-all duration-300 cursor-pointer ${
                  isPlaying
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-gradient-to-l from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white'
                }`}
              >
                <SoundVisualizer isPlaying={isPlaying} />
                {isPlaying ? 'עצור השמעה' : '🔊 השמע דמו של המראת מטוס'}
              </button>
              {isPlaying && (
                <p className="text-center text-xs text-red-400 mt-2 animate-pulse">
                  ⚠️ כך יישמע כל המראה — כל 3-5 דקות בשעות השיא
                </p>
              )}
            </div>

            <ImpactSection
              icon="🏥"
              title="השפעות בריאותיות"
              items={impacts.health}
              color="#ef4444"
            />
            <ImpactSection
              icon="🌿"
              title="פגיעה בסביבה ובטבע"
              items={impacts.environment}
              color="#22c55e"
            />
            <ImpactSection
              icon="🌾"
              title="פגיעה בחקלאות ובכלכלה"
              items={impacts.agriculture}
              color="#eab308"
            />
            <ImpactSection
              icon="🏠"
              title="פגיעה בקהילה ובאיכות חיים"
              items={impacts.community}
              color="#3b82f6"
            />

            <div className="bg-[#1a2332] rounded-xl p-4 border border-gray-700/50">
              <p className="text-xs text-gray-400 leading-relaxed">
                <strong className="text-gray-300">מקורות:</strong> ארגון הבריאות העולמי (WHO), ארגון התעופה הבינלאומי (ICAO),
                פרופ׳ אביטל (הטכניון), ד"ר יצחקי, ד"ר נועה ציון (אורנים), פרופ׳ שלומית פז (אוניברסיטת חיפה),
                החברה להגנת הטבע, פרופ׳ יוסי לשם, משרד החקלאות.
              </p>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="bg-[#1a2332] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">📍</span>
                <h4 className="font-bold text-sm text-gray-200">{OUTSIDE_ZONE_INFO.title}</h4>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                {OUTSIDE_ZONE_INFO.description}
              </p>
            </div>
            <ul className="space-y-2 pr-2">
              {OUTSIDE_ZONE_INFO.impacts.map((impact, i) => (
                <li key={i} className="text-xs leading-relaxed text-gray-300 flex gap-2">
                  <span className="text-amber-500 mt-0.5 flex-shrink-0">⚠️</span>
                  <span>{impact}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="text-center pt-4 pb-2">
          <a
            href="https://www.noairport.org.il/%d7%a6%d7%95%d7%a8-%d7%a7%d7%a9%d7%a8/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-valley-700 hover:bg-valley-600 text-white font-bold py-3 px-6 rounded-lg transition-colors text-sm"
          >
            הצטרפו למאבק — יחד ננצח! ✊
          </a>
        </div>
      </div>
    </div>
  );
}
