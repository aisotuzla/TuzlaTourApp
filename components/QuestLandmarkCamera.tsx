import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, MapPin, LocateFixed, X, Volume2, ImagePlus, Compass, Info } from 'lucide-react';
import { QUEST_TARGETS } from '../constants/questData';
import { Language } from '../types';

interface QuestLandmarkCameraProps {
  lang: Language;
}

const LANDMARK_COORDS: Record<string, { lat: number; lon: number }> = {
  trg_slobode: { lat: 44.5395175, lon: 18.6749037 },
  stara_cesma: { lat: 44.538982, lon: 18.67558 },
  salt_square: { lat: 44.5382182, lon: 18.6759398 },
  palacinkara: { lat: 44.5383762, lon: 18.6775339 },
  slana_banja: { lat: 44.536961, lon: 18.687983 },
  panonika: { lat: 44.539076, lon: 18.679488 },
  slapovi: { lat: 44.5404243, lon: 18.6819408 },
  kapija: { lat: 44.53863, lon: 18.676805 },
  atelje_ismet: { lat: 44.5371465, lon: 18.6810454 },
  bingo_city_centar: { lat: 44.532177, lon: 18.651743 },
  mesa_selimovic: { lat: 44.5370993, lon: 18.6781216 },
  tvrtko_park: { lat: 44.5380826, lon: 18.6783327 },
};

const distanceMeters = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const radians = Math.PI / 180;
  const dLat = (b.lat - a.lat) * radians;
  const dLon = (b.lon - a.lon) * radians;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const getText = (value: { en: string; bs: string; de?: string; tr?: string }, lang: Language) =>
  value[lang] || value.en || value.bs;

export const QuestLandmarkCamera: React.FC<QuestLandmarkCameraProps> = ({ lang }) => {
  const isBosnian = lang === 'bs';
  const inputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [gpsDistance, setGpsDistance] = useState<number | null>(null);
  const [gpsMessage, setGpsMessage] = useState('');
  const [locating, setLocating] = useState(false);

  const selected = useMemo(
    () => QUEST_TARGETS.find((target) => target.id === selectedId) || null,
    [selectedId],
  );

  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  const locateNearbyLandmark = () => {
    if (!navigator.geolocation) {
      setGpsMessage(isBosnian ? 'GPS nije dostupan. Izaberite lokaciju ručno.' : 'GPS is unavailable. Choose a landmark manually.');
      return;
    }
    setLocating(true);
    setGpsMessage('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const here = { lat: position.coords.latitude, lon: position.coords.longitude };
        const nearest = QUEST_TARGETS
          .filter((target) => LANDMARK_COORDS[target.id])
          .map((target) => ({
            target,
            distance: distanceMeters(here, LANDMARK_COORDS[target.id]),
          }))
          .sort((a, b) => a.distance - b.distance)[0];

        if (nearest && nearest.distance <= 400) {
          setSelectedId(nearest.target.id);
          setGpsDistance(Math.round(nearest.distance));
          setGpsMessage(
            isBosnian
              ? `Najbliža Quest lokacija je ${getText(nearest.target.name, lang)}.`
              : `Nearest Quest landmark: ${getText(nearest.target.name, lang)}.`,
          );
        } else {
          setSelectedId('');
          setGpsDistance(nearest ? Math.round(nearest.distance) : null);
          setGpsMessage(isBosnian
            ? 'Nema Quest znamenitosti u blizini. Izaberite lokaciju sa liste.'
            : 'No Quest landmark found nearby. Choose one from the list.');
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
      },
      { enableHighAccuracy: false, maximumAge: 30000, timeout: 10000 },
    );
  };

  const handlePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setGpsMessage(isBosnian ? 'Odabrana datoteka nije fotografija.' : 'The selected file is not an image.');
      return;
    }
    setPhotoUrl(URL.createObjectURL(file));
    setGpsMessage(isBosnian
      ? 'Fotografija je spremna. Potvrdite najbližu lokaciju ili je izaberite ručno.'
      : 'Photo captured. Confirm the nearby landmark or choose one manually.');
    locateNearbyLandmark();
  };

  const playStoryAudio = () => {
    if (!selected) return;
    const src = selected.audioByLang?.[lang as 'bs' | 'en' | 'de'] || selected.audio;
    if (!src) return;
    const audio = new Audio(src);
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
              <button type="button" onClick={() => { setPhotoUrl(null); if (inputRef.current) inputRef.current.value = ''; }} className="absolute right-2 top-2 rounded-full bg-black/65 p-2 text-white" aria-label={isBosnian ? 'Ukloni fotografiju' : 'Remove photo'}>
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
          <button type="button" onClick={locateNearbyLandmark} disabled={locating} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60">
            {locating ? <span className="animate-spin">◌</span> : <LocateFixed size={16} />}
            {locating ? (isBosnian ? 'Tražim lokaciju…' : 'Finding location…') : (isBosnian ? 'Pronađi obližnju znamenitost' : 'Find nearby landmark')}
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
          ? 'Trenutna verzija koristi GPS i Tuzla Quest katalog za prijedlog lokacije. Fotografija ostaje na uređaju; nema slanja slike na server niti AI API poziva.'
          : 'This version uses GPS and the Tuzla Quest catalogue to suggest a landmark. The photo stays on your device; no image is uploaded and no AI API is called.'}
      </div>
    </section>
  );
};

export default QuestLandmarkCamera;
