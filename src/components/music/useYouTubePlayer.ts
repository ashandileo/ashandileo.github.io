import { useEffect, useRef, useState } from 'react';

// The slice of the YouTube IFrame Player API the music player uses.
type YTPlayer = {
  playVideo(): void; pauseVideo(): void; seekTo(s: number, allowSeekAhead: boolean): void;
  cueVideoById(id: string): void; loadVideoById(id: string): void;
  getCurrentTime(): number; getDuration(): number; destroy(): void;
};
type YTNamespace = { Player: new (el: HTMLElement, opts: object) => YTPlayer; PlayerState: Record<string, number> };
declare global { interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void } }

let apiPromise: Promise<YTNamespace> | null = null;
function loadApi(): Promise<YTNamespace> {
  apiPromise ??= new Promise(resolve => {
    if (window.YT?.Player) return resolve(window.YT);
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { previous?.(); resolve(window.YT!); };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.append(script);
  });
  return apiPromise;
}

export type PlayerStatus = 'loading' | 'paused' | 'playing' | 'error';

/**
 * Mounts one YouTube player into `host` and exposes its state. The time is read every
 * animation frame while playing, which is what keeps the lyrics in sync.
 */
export function useYouTubePlayer(host: React.RefObject<HTMLDivElement | null>, videoId: string | null, onEnded: () => void) {
  const player = useRef<YTPlayer | null>(null);
  const ready = useRef(false);
  const wantPlay = useRef(false);
  const endedRef = useRef(onEnded);
  endedRef.current = onEnded;
  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!host.current || !videoId) return;
    let cancelled = false;
    const mount = document.createElement('div');
    host.current.append(mount);
    loadApi().then(YT => {
      if (cancelled) return;
      player.current = new YT.Player(mount, {
        videoId,
        width: '100%', height: '100%',
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 0, disablekb: 1, iv_load_policy: 3 },
        events: {
          onReady: () => { ready.current = true; setStatus('paused'); },
          onError: () => setStatus('error'),
          onStateChange: (e: { data: number }) => {
            const S = YT.PlayerState;
            if (e.data === S.PLAYING) { setStatus('playing'); setDuration(player.current!.getDuration()); }
            else if (e.data === S.PAUSED) setStatus('paused');
            else if (e.data === S.ENDED) endedRef.current();
          },
        },
      });
    });
    return () => { cancelled = true; player.current?.destroy(); player.current = null; ready.current = false; mount.remove(); };
    // The player is created once; track changes go through cue/load below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [host, videoId === null]);

  // Switch tracks without rebuilding the iframe.
  const loadedId = useRef(videoId);
  useEffect(() => {
    if (!videoId || !ready.current || loadedId.current === videoId) return;
    loadedId.current = videoId;
    setTime(0);
    if (wantPlay.current) player.current?.loadVideoById(videoId);
    else player.current?.cueVideoById(videoId);
  }, [videoId]);

  useEffect(() => {
    if (status !== 'playing') return;
    let frame = 0;
    const tick = () => { if (player.current) setTime(player.current.getCurrentTime()); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status]);

  return {
    status, time, duration,
    play() { wantPlay.current = true; player.current?.playVideo(); },
    pause() { wantPlay.current = false; player.current?.pauseVideo(); },
    seek(s: number) { setTime(s); player.current?.seekTo(s, true); },
  };
}
