import { useEffect, useState } from 'react'
import { FileField } from '../fields'
import { MediaPlayer } from '../media-player'
import { Sample } from './sample'
import { useCopy } from './strings'
import audio from './media/sample.wav'
import video from './media/sample.webm'

export default function Media() {
  const copy = useCopy()
  const [file, setFile] = useState<File>()
  const [localUrl, setLocalUrl] = useState<string>()
  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setLocalUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  const labels = {
    play: copy('播放', 'Play'), pause: copy('暂停', 'Pause'), mute: copy('静音', 'Mute'),
    unmute: copy('取消静音', 'Unmute'), seek: copy('播放位置', 'Playback position'),
    fullscreen: copy('全屏', 'Fullscreen'), exitFullscreen: copy('退出全屏', 'Exit fullscreen'), unavailable: copy('无法播放此媒体', 'Media unavailable'),
    backward: copy('后退 10 秒', 'Back 10 seconds'), forward: copy('前进 10 秒', 'Forward 10 seconds'),
    volume: copy('音量', 'Volume'), speed: copy('播放速度', 'Playback speed'),
  }
  return <div className="studio-examples">
    <Sample id="playback" title={copy('音频', 'Audio')}><MediaPlayer src={audio} title={copy('合成音色', 'Synthesized tone')} labels={labels} /></Sample>
    <Sample title={copy('视频', 'Video')}><MediaPlayer kind="video" src={video} title={copy('彩色波纹', 'Color pattern')} labels={labels} /></Sample>
    <Sample title={copy('本地文件播放', 'Local media playback')}>
      <FileField label={copy('选择音频或视频', 'Choose audio or video')} empty={copy('尚未选择文件', 'No file selected')}
        accept="audio/*,video/*" onChange={files => setFile(files[0])} />
      {file && localUrl && <MediaPlayer key={localUrl} kind={file.type.startsWith('audio/') ? 'audio' : 'video'} src={localUrl} title={file.name} labels={labels} />}
    </Sample>
  </div>
}
