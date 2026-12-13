import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindMediaPlayback,formatMediaTime} from '../next/src/dom/media-playback.js';

function fixture() {
  const player=Object.assign(new EventTarget(),{currentTime:0,duration:NaN,paused:true,playbackRate:1,defaultPlaybackRate:1,volume:1});
  const control=value=>Object.assign(new EventTarget(),{value,disabled:false,attributes:new Map(),setAttribute(name,value){this.attributes.set(name,value);}});
  const play=control(),seek=control('0'),volume=control('100'),speed=control('1'),mute=control(),backward=control(),forward=control(),time={};
  let updates=0,errors=0;
  const api=bindMediaPlayback(player,{play,seek,volume,speed,mute,backward,forward,time,onPlayback:()=>updates++,onError:()=>errors++});
  const fire=(target,type)=>target.dispatchEvent(new Event(type));
  return {player,play,seek,volume,speed,mute,backward,forward,time,api,fire,get updates(){return updates;},get errors(){return errors;}};
}

test('media preferences survive source reload and metadata resets',()=>{
  const f=fixture();
  f.speed.value='2';f.fire(f.speed,'change');
  f.volume.value='35';f.fire(f.volume,'input');
  assert.equal(f.player.defaultPlaybackRate,2);
  f.player.playbackRate=1;f.player.volume=1;
  f.fire(f.player,'emptied');assert.equal(f.play.disabled,true);
  f.player.duration=8;f.fire(f.player,'loadedmetadata');
  assert.equal(f.player.playbackRate,2);
  assert.equal(f.player.volume,.35);
  assert.equal(f.play.disabled,false);assert.equal(f.seek.disabled,false);
  assert.equal(f.time.textContent,'0:00 / 0:08');
  f.api.destroy();
});

test('media seek and elapsed time follow playback, while invalid durations cannot be sought',()=>{
  const f=fixture();
  assert.equal(f.time.textContent,'0:00 / --:--');
  f.player.duration=80;f.fire(f.player,'loadedmetadata');
  f.player.currentTime=20;f.fire(f.player,'timeupdate');
  assert.equal(f.seek.value,'25');assert.equal(f.seek.attributes.get('aria-valuetext'),'0:20 / 1:20');
  f.seek.value='50';f.fire(f.seek,'input');
  assert.equal(f.player.currentTime,40);assert.equal(f.time.textContent,'0:40 / 1:20');
  f.player.duration=Infinity;f.fire(f.player,'durationchange');
  assert.equal(f.seek.disabled,true);
  f.seek.value='80';f.fire(f.seek,'input');assert.equal(f.player.currentTime,40);
  f.fire(f.player,'error');assert.equal(f.play.disabled,true);assert.equal(f.errors,1);
  const before=f.updates;f.api.destroy();f.api.destroy();
  f.fire(f.player,'play');assert.equal(f.updates,before);
});

test('media time formatting handles hours and missing metadata',()=>{
  assert.equal(formatMediaTime(3661.9),'1:01:01');
  assert.equal(formatMediaTime(0),'0:00');
  for(const value of [NaN,Infinity,-1])assert.equal(formatMediaTime(value),'--:--');
});
test('media skip controls clamp to duration and muting preserves the chosen volume',()=>{
  const f=fixture();assert.equal(f.forward.disabled,true);assert.equal(f.mute.disabled,true);
  f.player.duration=15;f.fire(f.player,'loadedmetadata');assert.equal(f.backward.disabled,true);
  f.fire(f.forward,'click');assert.equal(f.player.currentTime,10);f.fire(f.forward,'click');assert.equal(f.player.currentTime,15);assert.equal(f.forward.disabled,true);
  f.fire(f.backward,'click');assert.equal(f.player.currentTime,5);f.fire(f.backward,'click');assert.equal(f.player.currentTime,0);
  f.volume.value='35';f.fire(f.volume,'input');f.fire(f.mute,'click');assert.equal(f.player.muted,true);assert.equal(f.player.volume,.35);assert.equal(f.mute.attributes.get('aria-pressed'),'true');
  f.volume.value='20';f.fire(f.volume,'input');assert.equal(f.player.muted,false);assert.equal(f.player.volume,.2);
  f.player.volume=.7;f.fire(f.player,'volumechange');assert.equal(f.volume.value,'70');
  f.fire(f.player,'emptied');assert.equal(f.forward.disabled,true);f.api.destroy();
});
