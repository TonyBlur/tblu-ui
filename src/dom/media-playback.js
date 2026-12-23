/** Format media time without allowing unknown duration to appear as NaN. */
export function formatMediaTime(value) {
  if (!Number.isFinite(value) || value < 0) return '--:--';
  const seconds = Math.floor(value), hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
    : `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Keep native media state and shared controls synchronized across source loads. */
export function bindMediaPlayback(player, { play, seek, volume, speed, time, mute, backward, forward, onPlayback, onError }) {
  const removers = [];
  let stopped = false;
  const listen = (target, type, handler) => {
    target.addEventListener(type, handler);
    removers.push(() => target.removeEventListener(type, handler));
  };
  const durationKnown = () => Number.isFinite(player.duration) && player.duration > 0;
  function transport() {
    if(backward)backward.disabled=seek.disabled||player.currentTime<=0;
    if(forward)forward.disabled=seek.disabled||player.currentTime>=player.duration;
    if(mute){mute.disabled=play.disabled;mute.setAttribute('aria-pressed',String(Boolean(player.muted)));}
  }
  function timeline() {
    const label = `${formatMediaTime(player.currentTime)} / ${formatMediaTime(player.duration)}`;
    time.textContent = label;
    seek.value = durationKnown() ? String(player.currentTime / player.duration * 100) : '0';
    seek.setAttribute('aria-valuetext', label);
    transport();
  }
  function preferences() {
    const rate = Number(speed.value);
    if (Number.isFinite(rate) && rate > 0) {
      // load() resets playbackRate to defaultPlaybackRate before metadata arrives.
      player.defaultPlaybackRate = rate;
      player.playbackRate = rate;
    }
    const level = Number(volume.value);
    if (Number.isFinite(level)) player.volume = Math.max(0, Math.min(1, level / 100));
  }
  listen(player, 'loadedmetadata', () => {
    preferences();
    play.disabled = false;
    seek.disabled = !durationKnown();
    timeline();
    onPlayback?.();
  });
  listen(player, 'durationchange', () => { seek.disabled = !durationKnown(); timeline(); });
  listen(player, 'timeupdate', timeline);
  listen(player, 'emptied', () => {
    play.disabled = seek.disabled = true;
    timeline();
    onPlayback?.();
  });
  for (const event of ['play', 'pause', 'ended']) listen(player, event, () => { timeline(); onPlayback?.(); });
  listen(player, 'error', () => {
    play.disabled = seek.disabled = true;
    transport();
    onPlayback?.();
    onError?.();
  });
  listen(seek, 'input', () => {
    if (!durationKnown()) return;
    player.currentTime = Math.max(0, Math.min(100, Number(seek.value) || 0)) / 100 * player.duration;
    timeline();
  });
  listen(volume, 'input', () => {preferences();if(Number(volume.value)>0)player.muted=false;transport();onPlayback?.();});
  listen(speed, 'change', preferences);
  listen(player,'volumechange',()=>{volume.value=String(Math.round(player.volume*100));transport();onPlayback?.();});
  if(mute)listen(mute,'click',()=>{if(mute.disabled)return;player.muted=!player.muted;transport();onPlayback?.();});
  for(const [control,delta] of [[backward,-10],[forward,10]])if(control)listen(control,'click',()=>{if(control.disabled||!durationKnown())return;player.currentTime=Math.min(player.duration,Math.max(0,player.currentTime+delta));timeline();});
  play.disabled = seek.disabled = true;
  preferences();
  timeline();
  return { destroy() { if (stopped) return; stopped = true; removers.forEach(remove => remove()); } };
}
