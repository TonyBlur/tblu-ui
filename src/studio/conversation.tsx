import { useEffect, useId, useRef, useState } from 'react'
import { MessageSquare, Send, Trash2, X } from 'lucide-react'
import { Avatar, EmptyState, FileField, Kbd } from '..'
import { Checkbox } from '../glass/controls/Checkbox'
import { GlassButton } from '../glass/glass-button'
import { GlassCard } from '../glass/glass-card'
import { GlassTextarea } from '../glass/glass-input'
import { showToast } from '../dom/feedback.js'
import { Sample } from './sample'
import { useCopy } from './strings'

type Attachment = { id: number; file: File; url?: string }
type Message = { id: number; text: string; time: number; files: readonly Attachment[]; reply?: boolean }

export function Conversation() {
  const copy = useCopy()
  const inputId = useId()
  const [available, setAvailable] = useState(true)
  const [follow, setFollow] = useState(true)
  const [draft, setDraft] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const feed = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const nextId = useRef(0)
  const urls = useRef(new Set<string>())
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
  const own = copy('你', 'You')
  const status = available ? copy('在线', 'Available') : copy('离开', 'Away')
  const timestamp = new Intl.DateTimeFormat(copy('zh-CN', 'en'), { hour: '2-digit', minute: '2-digit' })
  const cleanupReplies = () => {
    timers.current.forEach(timer => clearTimeout(timer))
    timers.current.clear()
  }
  useEffect(() => () => {
    cleanupReplies()
    urls.current.forEach(url => URL.revokeObjectURL(url))
  }, [])
  useEffect(() => {
    if (follow && feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [messages, follow])
  useEffect(() => {
    const visible = new Set([...attachments, ...messages.flatMap(message => message.files)].map(file => file.url))
    for (const url of urls.current) {
      if (visible.has(url)) continue
      URL.revokeObjectURL(url)
      urls.current.delete(url)
    }
  }, [attachments, messages])
  const notify = (message: string) => showToast({ message, closeLabel: copy('关闭', 'Close') })
  const addFiles = (files: readonly File[]) => {
    if (files.length + attachments.length > 4 || files.some(file => file.size > 5 * 1024 * 1024)) {
      notify(copy('最多可添加 4 个附件，单个附件不得超过 5 MB。', 'Choose up to four attachments, each at most 5 MB.'))
      return
    }
    const added = files.map(file => {
      const url = /^(image\/(png|jpeg|gif|webp))$/.test(file.type) ? URL.createObjectURL(file) : undefined
      if (url) urls.current.add(url)
      return { id: ++nextId.current, file, url }
    })
    setAttachments(previous => [...previous, ...added])
  }
  const clearDraft = () => {
    setDraft('')
    setAttachments([])
    input.current?.focus()
  }
  const append = (message: Omit<Message, 'id' | 'time'>) => {
    const entry = { ...message, id: ++nextId.current, time: Date.now() }
    setMessages(previous => [...previous.slice(-49), entry])
  }
  const send = () => {
    const text = draft.trim()
    if (!text && !attachments.length) return
    append({ text, files: attachments })
    clearDraft()
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      append({ text: '', files: [], reply: true })
    }, 650)
    timers.current.add(timer)
  }

  return <Sample id="messages" title={copy('对话与消息输入', 'Conversation and composer')} wide>
    <p>{copy('消息和附件保留在当前页面。发送后会收到一条示例回复。', 'Messages and attachments stay on this page. The demo replies after sending.')}</p>
    <div className="studio-row studio-conversation__people" aria-label={copy('示例协作者', 'Example collaborators')} role="group">
      {[{ name: own, status, available }, { name: 'Ari', status: copy('在线', 'Available'), available: true },
        { name: 'Ben', status: copy('离开', 'Away'), available: false }].map(person => (
        <Avatar key={person.name} name={person.name} size="md" status={person.available ? 'online' : 'away'} statusLabel={person.status} />
      ))}
    </div>
    <Checkbox label={copy('显示为在线', 'Show me as available')} checked={available} onChange={setAvailable} />
    <GlassCard className="studio-conversation__feed">
      <div ref={feed} className="studio-conversation__log" role="log" tabIndex={0} aria-label={copy('本地对话', 'Local conversation')}>
        {!messages.length && <EmptyState compact icon={<MessageSquare size={18} />} title={copy('暂无消息', 'No messages yet')} description={copy('可以输入消息或添加附件，发送后将收到本地模拟回复。', 'Write a message or attach a file to see a simulated local reply.')} />}
        {messages.map(message => <article key={message.id} className="studio-conversation__message" data-reply={message.reply || undefined}>
          <header><strong>{message.reply ? copy('示例助手', 'Demo assistant') : own}</strong><time dateTime={new Date(message.time).toISOString()}>{timestamp.format(message.time)}</time></header>
          {message.reply ? <p>{copy('已收到你的消息。这是一条本地模拟回复。', 'Message received. This reply was simulated locally.')}</p> : message.text && <p>{message.text}</p>}
          {message.files.length > 0 && <ul>{message.files.map(item => <li key={item.id}><AttachmentPreview item={item} /></li>)}</ul>}
        </article>)}
      </div>
    </GlassCard>
    <Checkbox label={copy('跟随新消息', 'Follow new messages')} checked={follow} onChange={setFollow} />
    <form className="studio-stack studio-conversation__form" onSubmit={event => { event.preventDefault(); send() }}>
      <label htmlFor={inputId}>{copy('消息', 'Message')}</label>
      <GlassTextarea ref={input} id={inputId} rows={3} maxLength={2000} value={draft}
        onChange={event => setDraft(event.currentTarget.value)}
        placeholder={copy('输入消息。Ctrl/⌘ + Enter 发送，Enter 换行。', 'Write a message. Ctrl/⌘ + Enter sends. Enter starts a new line.')}
        onKeyDown={event => {
          if (event.key !== 'Enter' || (!event.ctrlKey && !event.metaKey) || event.nativeEvent.isComposing || event.keyCode === 229) return
          event.preventDefault()
          event.currentTarget.form?.requestSubmit()
        }} />
      <p className="studio-note studio-row"><Kbd>Ctrl/⌘</Kbd>+<Kbd>Enter</Kbd> {copy('发送 · 最多 4 个附件，每个不超过 5 MB。', 'to send · Up to four attachments, each at most 5 MB.')}</p>
      <FileField label={copy('选择文件', 'Choose files')} empty={copy('未选择文件', 'No files selected')} multiple showSelection={false} onChange={addFiles} />
      {attachments.length > 0 && <ul className="studio-stack studio-conversation__files">{attachments.map(item => <li key={item.id}>
        <AttachmentPreview item={item} />
        <GlassButton size="sm" aria-label={copy('移除附件', 'Remove attachment') + ' · ' + item.file.name}
          onClick={() => setAttachments(previous => previous.filter(file => file.id !== item.id))}><X size={16} /></GlassButton>
      </li>)}</ul>}
      <div className="studio-row">
        <GlassButton size="sm" type="submit" disabled={!draft.trim() && !attachments.length} icon={<Send size={15} />}>{copy('发送', 'Send')}</GlassButton>
        <GlassButton size="sm" disabled={!draft && !attachments.length} onClick={clearDraft}>{copy('清除草稿', 'Clear draft')}</GlassButton>
        <GlassButton size="sm" disabled={!messages.length} icon={<Trash2 size={15} />} onClick={() => {
          cleanupReplies()
          setMessages([])
          notify(copy('已清除本地对话', 'Local conversation cleared'))
        }}>{copy('清除对话', 'Clear conversation')}</GlassButton>
      </div>
    </form>
  </Sample>
}

function AttachmentPreview({ item }: { item: Attachment }) {
  return <span className="studio-conversation__attachment">
    {item.url && <img src={item.url} alt="" />}
    <span>{item.file.name} · {Math.ceil(item.file.size / 1024)} KB</span>
  </span>
}
