import { lazy, Suspense } from 'react'
import { Skeleton, Spinner } from '..'
import { Sample } from './sample'
import type { Detail } from './coverage'
import { useCopy } from './strings'

const Controls = lazy(() => import('./detail-controls'))
const Panels = lazy(() => import('./detail-panels'))
const Data = lazy(() => import('./detail-data'))
const Tools = lazy(() => import('./detail-tools'))
const Editors = lazy(() => import('./detail-editors'))

type Props = { section: Detail }
function Example(props: Props) {
  const {section} = props
  switch (section) {
    case 'split-actions': case 'command-menu': case 'commands': case 'splitter':
    case 'pages': case 'autocomplete': case 'hierarchy': case 'periods':
      return <Controls section={section} />
    case 'help': case 'confirm': case 'inbox': case 'recovery': case 'tour':
    case 'wizard': case 'history': case 'discussion':
      return <Panels section={section} />
    case 'properties': case 'gallery': case 'metrics': case 'snippet': case 'markdown':
      return <Data section={section} />
    case 'explorer': case 'queue': case 'countdown': case 'board':
      return <Tools section={section} />
    case 'calendar': case 'chart': case 'editor': case 'json':
      return <Editors section={section} />
    default: {
      const unreachable: never = section
      throw new Error('Missing component ' + unreachable)
    }
  }
}
export default function DetailPage({title,...props}:Props & {title:string}) {
  const copy=useCopy()
  return <Sample id={props.section} title={title} wide={['calendar','board','explorer','hierarchy','properties','editor','json','chart'].includes(props.section)}>
    <div className="studio-detail studio-stack">
      <Suspense fallback={
        <div className="studio-stack" role="status" aria-busy="true">
          <div className="studio-row"><Spinner size="sm" decorative /><span>{copy('正在载入…','Loading…')}</span></div>
          <Skeleton lines={2} />
        </div>
      }>
        <Example {...props}/>
      </Suspense>
    </div>
  </Sample>
}
