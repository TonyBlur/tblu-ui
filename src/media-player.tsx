import { useCallback, useContext, useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react'
import { Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react'
import { RangeSlider } from './glass/controls/RangeSlider'
import { GlassButtonGroup, GlassButtonGroupItem } from './glass/glass-button-group'
import { GlassSurfaceContext } from './glass/glass-layer'
import { GlassMenu, GlassMenuContent, GlassMenuRadioGroup, GlassMenuRadioItem, GlassMenuTrigger } from './glass/glass-menu'
import { GlassButton } from './glass/glass-button'
import { liquidBlur, liquidTint } from './glass/liquid-material'

type Labels = { play: string; pause: string; mute: string; unmute: string; seek: string; fullscreen: string; exitFullscreen?: string; unavailable: string; backward?: string; forward?: string; volume?: string; speed?: string }
const defaults = { play: 'Play', pause: 'Pause', mute: 'Mute', unmute: 'Unmute', seek: 'Playback position', fullscreen: 'Fullscreen', unavailable: 'Media unavailable' }
const format = (n: number) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`

export function MediaPlayer({ src, title, kind = 'audio', poster, captions, labels = defaults }: {
  src: string; title: string; kind?: 'audio' | 'video'; poster?: string; captions?: { src: string; language: string; label: string }; labels?: Labels
}) {
  const ref = useRef<HTMLMediaElement | null>(null)
  const player = useRef<HTMLElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [paused, setPaused] = useState(true)
  const [muted, setMuted] = useState(false)
  const [duration, setDuration] = useState(0)
  const [current, setCurrent] = useState(0)
  const [failed, setFailed] = useState(false)
  const [volume, setVolume] = useState(100)
  const [speed, setSpeed] = useState('1')
  const seek = (position: number) => {
    const media = ref.current
    if (!media || !Number.isFinite(media.duration)) return
    media.currentTime = Math.max(0, Math.min(media.duration, position))
    setCurrent(media.currentTime)
  }
  const syncDuration = useCallback((media: HTMLMediaElement) => {
    setDuration(Number.isFinite(media.duration) ? media.duration : 0)
  }, [])
  const bindMedia = useCallback((media: HTMLMediaElement | null) => {
    ref.current = media
    if (media) syncDuration(media)
  }, [syncDuration])
  const parentProfile = useContext(GlassSurfaceContext)
  const videoProfile = useMemo(
    () => ({
      ...parentProfile,
      backdrop: '.tblu-player',
      tint: Math.min(parentProfile.tint ?? liquidTint, 0.24),
      blur: Math.min(parentProfile.blur ?? liquidBlur, 3),
      optics: {
        ...parentProfile.optics,
        dark: {
          ...parentProfile.optics?.dark,
          tintColor: '#000000',
          borderColor: '#ffffff',
          borderAlpha: 0.24,
        },
      },
    }),
    [parentProfile],
  )
  const refreshVideoGlass = useCallback(() => {
    const root = player.current
    if (!root || kind !== 'video') return
    for (const host of root.querySelectorAll('[data-glass-host]')) {
      host.dispatchEvent(new Event('glass-backdrop'))
    }
  }, [kind])
  useEffect(() => {
    const sync = () => {
      setFullscreen(document.fullscreenElement === player.current)
      refreshVideoGlass()
      requestAnimationFrame(refreshVideoGlass)
    }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [refreshVideoGlass])
  const mediaProps = {
    src, preload: kind === 'video' ? ('auto' as const) : ('metadata' as const),
    onLoadedMetadata: (event: SyntheticEvent<HTMLMediaElement>) => { syncDuration(event.currentTarget); setFailed(false); refreshVideoGlass() },
    onLoadedData: refreshVideoGlass,
    onCanPlay: refreshVideoGlass,
    onSeeked: refreshVideoGlass,
    onDurationChange: (event: SyntheticEvent<HTMLMediaElement>) => syncDuration(event.currentTarget),
    onEmptied: () => { setDuration(0); setCurrent(0); setPaused(true); setFailed(false) },
    onTimeUpdate: (event: SyntheticEvent<HTMLMediaElement>) => setCurrent(event.currentTarget.currentTime),
    onPlay: () => { setPaused(false); refreshVideoGlass() },
    onPause: () => { setPaused(true); refreshVideoGlass() },
    onEnded: () => { setPaused(true); refreshVideoGlass() },
    onVolumeChange: (event: SyntheticEvent<HTMLMediaElement>) => {
      setMuted(event.currentTarget.muted)
      setVolume(Math.round(event.currentTarget.volume * 100))
    },
    onRateChange: (event: SyntheticEvent<HTMLMediaElement>) => setSpeed(String(event.currentTarget.playbackRate)),
    onError: () => setFailed(true),
  }
  useEffect(() => {
    if (kind !== 'video' || paused || failed || parentProfile.refraction === false) return
    let raf = 0
    let last = 0
    const tick = (now: number) => {
      if (!document.hidden && now - last >= 33) {
        last = now
        refreshVideoGlass()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [kind, paused, failed, parentProfile.refraction, refreshVideoGlass])
  const [idle, setIdle] = useState(false)
  const [rates, setRates] = useState(false)
  const timer = useRef(0)
  const reveal = useCallback(() => {
    clearTimeout(timer.current)
    setIdle(false)
    if (kind === 'video' && !paused && !failed && !rates) timer.current = window.setTimeout(() => setIdle(true), 2500)
  }, [kind, paused, failed, rates])
  useEffect(() => {
    reveal()
    return () => clearTimeout(timer.current)
  }, [reveal, fullscreen])
  const toggle = () => {
    const media = ref.current
    if (!media) return
    if (media.paused) void media.play().catch(error => { if (error.name !== 'AbortError') setFailed(true) })
    else media.pause()
  }
  const expand = () => {
    const action = fullscreen ? document.exitFullscreen() : player.current?.requestFullscreen?.()
    void action?.catch(() => setFullscreen(document.fullscreenElement === player.current))
  }
  return <section ref={player} className="tblu-player" aria-label={title} data-kind={kind} data-idle={idle || undefined}
    onPointerMove={reveal} onPointerDown={reveal} onFocus={reveal} onKeyDown={reveal}>
    {kind === 'video' ? <video ref={bindMedia} {...mediaProps} poster={poster} playsInline
      onClick={() => { if (!failed) toggle() }} onDoubleClick={expand}>
      {captions && <track kind="captions" src={captions.src} srcLang={captions.language} label={captions.label} default />}
    </video> : <audio ref={bindMedia} {...mediaProps} />}
    <div className="tblu-player__body" onPointerMove={event => {
      if (event.buttons) { event.stopPropagation(); clearTimeout(timer.current) }
    }} onPointerUp={reveal} onPointerCancel={reveal}>
      {kind === 'audio' && <strong>{title}</strong>}
      {failed ? <p role="status">{labels.unavailable}</p> : (
        <GlassSurfaceContext.Provider value={kind === 'video' ? videoProfile : parentProfile}>
          <RangeSlider label={labels.seek} size="sm" min={0} max={duration || 1} step={.01} keyboardStep={1}
            value={current} showLabel={false} showValue={false} formatValue={format} disabled={!duration} onChange={seek} />
          <div className="tblu-player__controls">
            <GlassButtonGroup aria-label={title} size="sm" material="clear" tint={kind === 'video' ? undefined : liquidTint}>
            <GlassButtonGroupItem aria-label={paused ? labels.play : labels.pause} onClick={toggle}>{paused ? <Play size={17} /> : <Pause size={17} />}</GlassButtonGroupItem>
            <GlassButtonGroupItem aria-label={labels.backward ?? 'Back 10 seconds'} disabled={!duration} onClick={() => seek(current - 10)}><RotateCcw size={17} /></GlassButtonGroupItem>
            <GlassButtonGroupItem aria-label={labels.forward ?? 'Forward 10 seconds'} disabled={!duration} onClick={() => seek(current + 10)}><RotateCw size={17} /></GlassButtonGroupItem>
          </GlassButtonGroup>
          <div className="tblu-player__volume">
            <GlassButton size="sm" aria-label={muted ? labels.unmute : labels.mute} onClick={() => {
              if (ref.current) ref.current.muted = !ref.current.muted
            }}>{muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</GlassButton>
            <div className="tblu-player__volume-track"><RangeSlider label={labels.volume ?? 'Volume'} size="xs" value={muted ? 0 : volume} showValue={false} showLabel={false}
            min={0} max={100} step={1} onChange={level => {
              const media = ref.current
              if (!media) return
              media.volume = level / 100
              media.muted = false
            }} /></div>
          </div>
          <span className="tblu-player__time">{format(current)} / {format(duration)}</span>
          <div className="tblu-player__speed">
            <GlassMenu persistentTrigger open={rates} onOpenChange={setRates}>
              <GlassMenuTrigger aria-label={labels.speed ?? 'Playback speed'}>{speed}×</GlassMenuTrigger>
              <GlassMenuContent side="top" align="end" className="tblu-player__rates" data-player-kind={kind}>
                <GlassMenuRadioGroup value={speed} onValueChange={next => {
                  if (ref.current) ref.current.playbackRate = Number(next)
                  setSpeed(next)
                  setRates(false)
                }}>
                  {[.5, .75, 1, 1.25, 1.5, 2].map(rate =>
                    <GlassMenuRadioItem key={rate} value={String(rate)}>{rate}×</GlassMenuRadioItem>)}
                </GlassMenuRadioGroup>
              </GlassMenuContent>
            </GlassMenu>
          </div>
          {kind === 'video' && typeof document !== 'undefined' && document.fullscreenEnabled && <GlassButton size="sm"
            aria-label={fullscreen ? labels.exitFullscreen ?? 'Exit fullscreen' : labels.fullscreen} onClick={expand}>
            {fullscreen ? <Minimize size={17} /> : <Maximize size={17} />}</GlassButton>}
          </div>
        </GlassSurfaceContext.Provider>
      )}
    </div>
  </section>
}
