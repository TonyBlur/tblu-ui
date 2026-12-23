import { createRoot } from 'react-dom/client'
import { ViewSwitch, type CollectionView } from '../collection'

export type ViewSwitchOptions = {
  value: CollectionView
  labels: [string, string, string]
  motionDisabled?: boolean
  onChange: (value: CollectionView) => void
}

/** Keep this host mounted across collection layouts so the glass indicator can travel. */
export function mountCollectionViewSwitch(host: HTMLElement, initial: ViewSwitchOptions) {
  const root = createRoot(host)
  const update = ({ value, labels, onChange, motionDisabled }: ViewSwitchOptions) => {
    root.render(<ViewSwitch motionDisabled={motionDisabled} value={value} labels={labels} onChange={onChange} />)
  }
  update(initial)
  return { update, destroy: () => root.unmount() }
}
