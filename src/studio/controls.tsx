import { useContext, useEffect, useRef, useState } from 'react'
import { ChevronDown, FilePlus2, Download, Send, Search, Settings2 } from 'lucide-react'
import {
  Checkbox, GlassActionButton, GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator,
  GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuTrigger, GlassDropdownMenuSeparator,
  GlassInput, GlassTextarea, GlassSelect, GlassTabs, GlassSlideToConfirm, RangeInterval, RangeSlider, Switch, type Interval,
} from '..'
import { CheckboxShapeContext, useCopy } from './strings'
import { FormExamples } from './form-examples'
import { Sample } from './sample'
import { Schedule } from './schedule'
import { MultiSelect, TagField } from '../selection'
import { FileField, ColorField, Rating } from '../fields'

export function Actions() {
  const copy = useCopy()
  const [status, setStatus] = useState('')
  const [published, setPublished] = useState(0)
  const [syncing, setSyncing] = useState(false)
  const syncTimer = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(syncTimer.current), [])
  return <div className="studio-examples">
    <Sample id="buttons" title={copy('按钮与组合按钮', 'Buttons and groups')}>
      <div className="studio-row">
        <GlassButton icon={<FilePlus2 size={17} />} onClick={() => setStatus(copy('已创建新草稿', 'Draft created'))}>{copy('新建', 'New')}</GlassButton>
        <GlassButton loading={syncing} loadingLabel={copy('同步中', 'Syncing')} onClick={() => {
          setSyncing(true)
          window.clearTimeout(syncTimer.current)
          syncTimer.current = window.setTimeout(() => { setSyncing(false); setStatus(copy('工作区已同步', 'Workspace synced')) }, 900)
        }}>{copy('同步', 'Sync')}</GlassButton>
        <GlassButton size="md" disabled>{copy('不可用', 'Disabled')}</GlassButton>
        <GlassButton asChild><a href="#/catalog">{copy('组件目录', 'Components')}</a></GlassButton>
        <GlassButtonGroup material="clear" aria-label={copy('草稿操作', 'Draft actions')}>
          <GlassButtonGroupItem aria-label={copy('导出', 'Export')} onClick={() => setStatus(copy('已导出草稿', 'Draft exported'))}><Download size={17} /></GlassButtonGroupItem>
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem aria-label={copy('提交', 'Submit')} onClick={() => setStatus(copy('已提交草稿', 'Draft submitted'))}><Send size={17} /></GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>
      <output className="studio-output" aria-live="polite">{status}</output>
    </Sample>
    <Sample title={copy('单层液态菜单', 'Liquid action menu')}>
      <div className="studio-row">
        <GlassDropdownMenu>
          <GlassDropdownMenuTrigger>{copy('操作', 'Actions')} <ChevronDown size={16} /></GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent>
            <GlassDropdownMenuItem onClick={() => setStatus(copy('已复制草稿', 'Draft duplicated'))}>{copy('复制草稿', 'Duplicate draft')}</GlassDropdownMenuItem>
            <GlassDropdownMenuItem onClick={() => setStatus(copy('已归档草稿', 'Draft archived'))}>{copy('归档草稿', 'Archive draft')}</GlassDropdownMenuItem>
            <GlassDropdownMenuSeparator />
            <GlassDropdownMenuItem disabled>{copy('发布', 'Publish')}</GlassDropdownMenuItem>
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
        <GlassDropdownMenu over="center">
          <GlassDropdownMenuTrigger><Settings2 size={16} />{copy('导出格式', 'Export format')}</GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent>
            {['JSON', 'CSV', 'Markdown'].map(format => <GlassDropdownMenuItem key={format} onClick={() => setStatus(copy('已选择 ', 'Selected ') + format)}>{format}</GlassDropdownMenuItem>)}
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
      </div>
    </Sample>
    <Sample title={copy('异步操作', 'Asynchronous action')}>
      <GlassActionButton onAction={() => new Promise<void>(resolve => window.setTimeout(resolve, 350))}
        pendingLabel={copy('保存中', 'Saving')} successLabel={copy('已保存', 'Saved')} resetAfter={2600}>{copy('保存草稿', 'Save draft')}</GlassActionButton>
    </Sample>
    <Sample title={copy('发布完成动效', 'Publish with a completion wave')}>
      <GlassActionButton material="tinted" className="studio-primary-action text-white"
        pendingLabel={copy('发布中', 'Publishing')} successLabel={copy('已发布', 'Published')}
        errorLabel={copy('发布失败，重试', 'Publish failed. Try again.')}
        onAction={() => new Promise<void>(resolve => window.setTimeout(resolve, 420))}
        sweep={{ from: 'center', colors: ['#274cac', '#206ee9', '#459cff', '#a3d5ff'], tune: { look: 'wave' },
          change: () => {
            setStatus(copy('预览已发布', 'Preview published'))
            setPublished(count => count + 1)
          } }}
        resetAfter={2600}>{copy('发布预览', 'Publish preview')}</GlassActionButton>
      {published > 0 && <p key={published} className="studio-completion" role="status">{copy('预览已发布', 'Preview published')}</p>}
    </Sample>
    <Sample wide title={copy('滑动确认', 'Slide to confirm')}>
      <GlassSlideToConfirm pendingLabel={copy('确认中', 'Confirming')} successLabel={copy('已完成', 'Complete')}
        onConfirm={async () => {
          await new Promise<void>(resolve => window.setTimeout(resolve, 450))
          setStatus(copy('已确认', 'Confirmed'))
        }} resetAfter={2800}>{copy('滑动完成', 'Slide to finish')}</GlassSlideToConfirm>
    </Sample>
  </div>
}

export function Forms() {
  const copy = useCopy()
  const [enabled, setEnabled] = useState(false)
  const [selected, setSelected] = useState(false)
  const { shape, change } = useContext(CheckboxShapeContext)
  const [intensity, setIntensity] = useState(42)
  const [range, setRange] = useState<Interval>([20, 75])
  const [formatted, setFormatted] = useState('')
  const [color, setColor] = useState('#3291ff')
  const [rating, setRating] = useState(3)
  const [choices, setChoices] = useState<string[]>(['design'])
  const [tags, setTags] = useState([copy('工作区', 'Workspace')])
  return <div className="studio-examples">
    <Sample id="input" title={copy('文本输入与搜索', 'Text input and search')}>
      <form className="studio-stack" onSubmit={event => {
        event.preventDefault()
        setFormatted(String(new FormData(event.currentTarget).get('query') ?? ''))
      }}>
        <GlassInput name="query" type="search" aria-label={copy('搜索', 'Search')} clearLabel={copy('清除搜索', 'Clear search')}
          start={<Search size={16} />} placeholder={copy('搜索标题或关键字', 'Search by title or keyword')} />
        <GlassInput name="email" type="email" clearLabel={copy('清除邮箱', 'Clear email')}
          aria-label={copy('电子邮件', 'Email')} placeholder="email@example.com" />
        <GlassButton type="submit" size="sm">{copy('提交', 'Submit')}</GlassButton>
        {formatted && <output className="studio-output">{formatted}</output>}
      </form>
    </Sample>
    <Sample id="select" title={copy('下拉选择', 'Select')}>
      <GlassSelect label={copy('访问权限', 'Access')} name="access" defaultValue="editor" options={[
        { value: 'viewer', label: copy('只读', 'Viewer') }, { value: 'editor', label: copy('可编辑', 'Editor') },
        { value: 'owner', label: copy('所有者', 'Owner'), disabled: true },
      ]} />
    </Sample>
    <Sample id="binary" title={copy('开关与复选框', 'Switch and checkbox')}>
      <div className="studio-stack studio-control-stack">
        <Switch label={copy('开启通知', 'Enable notifications')} description={copy('拖动开关观察玻璃的形变与回弹。', 'Drag the switch to see the lens form and settle.')}
          checked={enabled} onChange={setEnabled} />
        <Checkbox label={copy('保留草稿', 'Keep a draft')} checked={selected} onChange={setSelected} shape={shape} />
        <GlassTabs aria-label={copy('复选框形状', 'Checkbox shape')} value={shape} onValueChange={change}
          options={[{ value: 'rounded', label: copy('圆角矩形', 'Rounded rectangle') }, { value: 'circle', label: copy('圆形', 'Circle') }]} />
      </div>
    </Sample>
    <Sample id="file" title={copy('文件与长文本', 'File and long text')}>
      <div className="studio-stack">
        <FileField label={copy('选择文件', 'Choose file')} empty={copy('尚未选择文件', 'No file selected')} />
        <GlassTextarea className="studio-textarea" aria-label={copy('备注', 'Notes')} placeholder={copy('输入备注', 'Add a note')} />
      </div>
    </Sample>
    <Sample id="tags" title={copy('多选和标签', 'Multiple selection and tags')}>
      <MultiSelect label={copy('选择团队', 'Choose teams')} value={choices} onChange={setChoices} options={[
        { value: 'design', label: copy('设计', 'Design') },
        { value: 'qa', label: copy('测试', 'Quality') },
        { value: 'platform', label: copy('平台', 'Platform') },
      ]} />
      <TagField label={copy('标签', 'Tags')} values={tags} onChange={setTags}
        placeholder={copy('输入标签并按回车', 'Type a tag and press Enter')} removeLabel={tag => copy('移除 ', 'Remove ') + tag} />
    </Sample>
    <Sample id="color" title={copy('颜色和评分', 'Color and rating')}>
      <div className="studio-row">
        <ColorField value={color} onChange={setColor} label={copy('强调色', 'Accent color')} hexLabel={copy('十六进制颜色', 'Hex color')}
          labels={{ clear: copy('清除颜色值','Clear color'), format: copy('颜色格式', 'Color format'), hue: copy('色相', 'Hue'), saturation: copy('饱和度', 'Saturation'), brightness: copy('明度', 'Brightness') }} />
        <Rating value={rating} onChange={setRating} label={copy('评分', 'Rating')} labels={n => copy(`${n} 星`, `${n} stars`)} />
      </div>
    </Sample>
    <Sample title={copy('单值滑杆', 'Single slider')}>
      <RangeSlider value={intensity} onChange={setIntensity} label={copy('强度', 'Intensity')} startIcon="volume" />
    </Sample>
    <Sample id="slider" title={copy('双端区间滑杆', 'Range slider')}>
      <RangeInterval label={copy('价格区间', 'Price range')} value={range} onChange={setRange} step={5}
        thumbLabels={[copy('最低价格', 'Minimum price'), copy('最高价格', 'Maximum price')]} formatValue={n => String(n)} />
      <p className="studio-note">{copy('拖动任意端点调整范围，也可以拖动中段整体移动。松手后吸附到最近的刻度。', 'Drag either endpoint or move the entire band. Release to snap to the nearest step.')}</p>
    </Sample>
    <FormExamples />
  </div>
}

export function Temporal() {
  return <div className="studio-examples"><Schedule /></div>
}
