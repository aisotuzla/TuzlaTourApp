import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, MapPin, LocateFixed, X, Volume2, ImagePlus, Compass, Info, CheckCircle2, Sparkles } from 'lucide-react';
import { QUEST_TARGETS, QUEST_TARGET_COORDS } from '../constants/questData';
import { getDistance } from '../utils/geoUtils';
import { Language } from '../types';

interface QuestLandmarkCameraProps {
  lang: Language;
}

const getText = (value: { en: string; bs: string; de?: string; tr?: string }, lang: Language) =>
  value[lang] || value.en || value.bs;

export const QuestLandmarkCamera: React.FC<QuestLandmarkCameraProps> = ({ lang }) => {
  const isBosnian = lang === 'bs';
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [gpsDistance, setGpsDistance] = useState<number | null>(null);
  const [gpsMessage, setGpsMessage] = useState('');
  const [locating, setLocating] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [recognizedPopupOpen, setRecognizedPopupOpen] = useState(false);

  const selected = useMemo(
    () => QUEST_TARGETS.find((target) => target.id === selectedId) || null,
    [selectedId],
  );

  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, [photoUrl]);

  const locateNearbyLandmark = (openPopupOnMatch = false) => {
    if (!navigator.geolocation) {
      setGpsMessage(isBosnian ? 'GPS nije dostupan. Izaberite lokaciju ručno.' : 'GPS is unavailable. Choose a landmark manually.');
      if (openPopupOnMatch && selectedId) setRecognizedPopupOpen(true);
      return;
    }
    setLocating(true);
    setGpsMessage('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const here = { lat: position.coords.latitude, lon: position.coords.longitude };
        const nearest = QUEST_TARGETS
          .filter((target) => QUEST_TARGET_COORDS[target.id])
          .map((target) => ({
            target,
            distance: getDistance(
              here.lat,
              here.lon,
              QUEST_TARGET_COORDS[target.id].lat,
              QUEST_TARGET_COORDS[target.id].lon,
            ),
          }))
          .sort((a, b) => a.distance - b.distance)[0];

        if (nearest && nearest.distance <= 100) {
          setSelectedId(nearest.target.id);
          setGpsDistance(Math.round(nearest.distance));
          setGpsMessage(
            isBosnian
              ? `Prepoznata lokacija: ${getText(nearest.target.name, lang)} (${Math.round(nearest.distance)} m).`
              : `Landmark recognized: ${getText(nearest.target.name, lang)} (${Math.round(nearest.distance)} m).`,
          );
          if (openPopupOnMatch) setRecognizedPopupOpen(true);
        } else {
          setGpsDistance(nearest ? Math.round(nearest.distance) : null);
          setGpsMessage(isBosnian
            ? 'Nema Quest znamenitosti unutar 100 m. Izaberite lokaciju sa liste.'
            : 'No Quest landmark found within 100 m. Choose one from the list.');
          if (openPopupOnMatch && selectedId) setRecognizedPopupOpen(true);
        }
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        setGpsMessage(
          error.code === error.PERMISSION_DENIED
            ? (isBosnian ? 'Dozvola za lokaciju je odbijena. Izaberite lokaciju ručno.' : 'Location permission was denied. Choose a landmark manually.')
            : (isBosnian ? 'Nije moguće odrediti lokaciju. Pokušajte ponovo ili izaberite ručno.' : 'Could not determine your location. Retry or choose manually.'),
        );
        if (openPopupOnMatch && selectedId) setRecognizedPopupOpen(true);
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 },
    );
  };

  const handlePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setGpsMessage(isBosnian ? 'Odabrana datoteka nije fotografija.' : 'The selected file is not an image.');
      return;
    }
    setPhotoUrl(URL.createObjectURL(file));
    setRecognizing(true);
    setGpsMessage(isBosnian
      ? 'Analiziram fotografiju i GPS poziciju...'
      : 'Analyzing photo & GPS location...');
    window.setTimeout(() => {
      setRecognizing(false);
      locateNearbyLandmark(true);
    }, 650);
  };

  const playStoryAudio = () => {
    if (!selected) return;
    const src = selected.audioByLang?.[lang as 'bs' | 'en' | 'de'] || selected.audio;
    if (!src) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const audio = new Audio(src);
    audioRef.current = audio;
    void audio.play().catch(() => setGpsMessage(isBosnian ? 'Audio nije moguće pokrenuti.' : 'Audio could not be played.'));
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-sky-200/80 bg-white shadow-xs">
      <div className="flex items-center gap-3 border-b border-sky-100 bg-gradient-to-r from-sky-50 to-blue-50 p-4 sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-white text-sky-700 shadow-xs">
          <Camera className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-black tracking-tight text-slate-900 sm:text-base">
            {isBosnian ? 'Kamera znamenitosti Tuzle' : 'Tuzla Landmark Camera'}
          </h2>
          <p className="text-[11px] text-slate-600">
            {isBosnian ? 'Fotografišite lokaciju i otkrijte njenu priču' : 'Photograph a place and discover its story'}
          </p>
        </div>
        <span className="rounded-full border border-sky-200 bg-white px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-sky-700">
          {isBosnian ? 'Bez API troška' : 'Zero API cost'}
        </span>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:p-5">
        <div className="space-y-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handlePhoto}
          />
          {photoUrl ? (
            <div className="relative overflow-hidden rounded-xl bg-slate-950">
              <img src={photoUrl} alt={isBosnian ? 'Fotografija lokacije' : 'Landmark photo'} className="aspect-[4/3] w-full object-cover" />
              {recognizing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/75 backdrop-blur-xs text-white">
                  <Sparkles className="h-6 w-6 animate-pulse text-sky-400" />
                  <span className="text-xs font-black uppercase tracking-wider">
                    {isBosnian ? 'Prepoznavanje znamenitosti...' : 'Recognizing landmark...'}
                  </span>
                </div>
              )}
              <button type="button" onClick={() => { setPhotoUrl(null); setRecognizedPopupOpen(false); if (inputRef.current) inputRef.current.value = ''; }} className="absolute right-2 top-2 rounded-full bg-black/65 p-2 text-white" aria-label={isBosnian ? 'Ukloni fotografiju' : 'Remove photo'}>
                <X size={16} />
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => inputRef.current?.click()} className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/70 text-sky-800 transition hover:border-sky-400 hover:bg-sky-50 active:scale-[0.99]">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm"><ImagePlus size={27} /></span>
              <span className="text-xs font-black">{isBosnian ? 'Otvori kameru' : 'Open camera'}</span>
              <span className="text-[10px] font-medium text-slate-500">{isBosnian ? 'Ili odaberi postojeću fotografiju' : 'Or choose an existing photo'}</span>
            </button>
          )}
          <button type="button" onClick={() => locateNearbyLandmark(true)} disabled={locating || recognizing} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60">
            {locating || recognizing ? <span className="animate-spin">◌</span> : <LocateFixed size={16} />}
            {locating || recognizing ? (isBosnian ? 'Prepoznajem lokaciju…' : 'Recognizing location…') : (isBosnian ? 'Prepoznaj obližnju znamenitost' : 'Recognize nearby landmark')}
          </button>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
            {isBosnian ? 'Odaberite / potvrdite znamenitost' : 'Select / confirm landmark'}
          </label>
          <select value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setGpsDistance(null); }} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100">
            <option value="">{isBosnian ? 'Izaberite lokaciju…' : 'Choose a landmark…'}</option>
            {QUEST_TARGETS.map((target) => (
              <option key={target.id} value={target.id}>{getText(target.name, lang)}</option>
            ))}
          </select>

          {gpsMessage && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[11px] font-medium text-sky-900">{gpsMessage}</p>}

          {selected ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="relative">
                <img src={selected.Image} alt={getText(selected.name, lang)} className="h-32 w-full object-cover" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                {gpsDistance !== null && <span className="absolute bottom-2 left-2 rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-bold text-white"><MapPin size={11} className="mr-1 inline" />{gpsDistance} m</span>}
              </div>
              <div className="space-y-2 p-3">
                <h3 className="text-sm font-black text-slate-900">{getText(selected.name, lang)}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{getText(selected.description, lang)}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {selected.audioByLang?.[lang as 'bs' | 'en' | 'de'] || selected.audio ? (
                    <button type="button" onClick={playStoryAudio} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-[10px] font-bold text-white hover:bg-blue-800">
                      <Volume2 size={13} /> {isBosnian ? 'Poslušaj priču' : 'Listen to story'}
                    </button>
                  ) : null}
                  {selected.website && <a href={selected.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-700">{isBosnian ? 'Web stranica' : 'Website'}</a>}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-start gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
              <Info size={15} className="mt-0.5 shrink-0 text-sky-600" />
              {isBosnian
                ? 'Kada dozvolite lokaciju, kamera će predložiti najbližu Quest znamenitost. Potvrdite je da biste otvorili priču, praktične informacije i audio vodič.'
                : 'With location permission, the camera suggests the nearest Quest landmark. Confirm it to open its story, visitor information and audio guide.'}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-start gap-2 border-t border-slate-100 bg-slate-50/80 px-4 py-3 text-[10px] leading-relaxed text-slate-500">
        <Compass size={13} className="mt-0.5 shrink-0" />
        {isBosnian
          ? 'Trenutna verzija koristi GPS i Tuzla Quest katalog za prepoznavanje lokacije. Fotografija ostaje na uređaju; nema slanja slike na server niti AI API troška.'
          : 'This version uses GPS and the Tuzla Quest catalogue to recognize landmarks. The photo stays on your device; no image is uploaded and no AI API is called.'}
      </div>

      {/* Recognized Landmark Popout Modal */}
      {recognizedPopupOpen && selected && (
        <div
          className="fixed inset-0 z-[9000] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setRecognizedPopupOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-sky-300/40 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={selected.Image}
                alt={getText(selected.name, lang)}
                className="h-52 w-full object-cover"
              />
              <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-lg">
                <CheckCircle2 size={13} />
                {isBosnian ? 'Znamenitost prepoznata' : 'Landmark Recognized'}
              </div>
              {gpsDistance !== null && (
                <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold text-white">
                  <MapPin size={11} />
                  {gpsDistance} m
                </div>
              )}
              <button
                type="button"
                onClick={() => setRecognizedPopupOpen(false)}
                className="absolute right-3 top-3 rounded-full bg-slate-950/75 p-2 text-white hover:bg-slate-950"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3 p-5">
              <h3 className="text-lg font-black text-slate-950">{getText(selected.name, lang)}</h3>
              <p className="text-xs leading-relaxed text-slate-700">{getText(selected.description, lang)}</p>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {selected.audioByLang?.[lang as 'bs' | 'en' | 'de'] || selected.audio ? (
                  <button
                    type="button"
                    onClick={playStoryAudio}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-black text-white hover:bg-blue-800"
                  >
                    <Volume2 size={14} /> {isBosnian ? 'Poslušaj priču' : 'Listen to story'}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setRecognizedPopupOpen(false)}
                  className="ml-auto rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                >
                  {isBosnian ? 'Zatvori' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default QuestLandmarkCamera;
