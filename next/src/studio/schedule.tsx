import { useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { DataTable } from '../collection'
import { DatePicker, TimePicker } from '../date-time'
import { GlassButton } from '../glass/glass-button'
import { GlassInput } from '../glass/glass-input'
import { Sample } from './sample'
import { useCopy } from './strings'

export function Schedule() {
  const copy = useCopy()
  const locale = copy('zh-CN', 'en')
  const [start, setStart] = useState('2026-12-07')
  const [end, setEnd] = useState('2026-12-09')
  const [time, setTime] = useState('09:32')
  const [title, setTitle] = useState('')
  const sequence = useRef(1)
  const [events, setEvents] = useState([{ id: 1, title: copy('设计评审', 'Design review'), start, end, time }])
  return <Sample id="schedule" title={copy('排期', 'Schedule')} wide>
    <form className="studio-stack" onSubmit={event => {
      event.preventDefault()
      if (!title.trim()) return
      setEvents(items => [...items, { id: ++sequence.current, title: title.trim(), start, end, time }])
      setTitle('')
    }}>
      <div className="studio-row">
        <span className="studio-note">{copy('开始', 'Start')}</span>
        <DatePicker value={start} locale={locale} onChange={date => { setStart(date); if (date > end) setEnd(date) }} />
        <span className="studio-note">{copy('结束', 'End')}</span>
        <DatePicker value={end} locale={locale} onChange={date => { setEnd(date); if (date < start) setStart(date) }} />
        <span className="studio-note">{copy('时间', 'Time')}</span>
        <TimePicker value={time} onChange={setTime} locale={locale} />
      </div>
      <div className="studio-row">
        <GlassInput aria-label={copy('事件名称', 'Event name')} value={title} onValueChange={setTitle} required
          placeholder={copy('事件名称', 'Event name')} clearLabel={copy('清除名称', 'Clear event name')} />
        <GlassButton type="submit" icon={<CalendarDays size={16} />} disabled={!title.trim()}>{copy('添加事件', 'Add event')}</GlassButton>
      </div>
      <DataTable label={copy('排期事件', 'Scheduled events')} rows={events} rowKey={event => String(event.id)} columns={[
        { id: 'name', label: copy('事件', 'Event'), cell: event => event.title },
        { id: 'start', label: copy('开始日期', 'Start date'), cell: event => event.start },
        { id: 'end', label: copy('结束日期', 'End date'), cell: event => event.end },
        { id: 'time', label: copy('时间', 'Time'), cell: event => event.time },
        { id: 'remove', label: copy('操作', 'Action'), cell: event => <GlassButton size="sm" onClick={() => setEvents(items => items.filter(item => item.id !== event.id))}>
          {copy('移除', 'Remove')}
        </GlassButton> },
      ]} />
    </form>
  </Sample>
}
