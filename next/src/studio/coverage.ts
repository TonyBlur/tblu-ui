
// Each ID points to its public demo route and section. Shared examples keep one URL.
const studioSections = [
  ['settings', 'materials', '1'],
  ['navigation', 'foundation', '2,3,4,5,8,9,17,18'],
  ['navigation', 'glass-card', '6,7'],
  ['actions', 'buttons', '11,12,13,14'],
  ['collections', 'grid', '62,64'],
  ['navigation', 'path', '22'],
  ['forms', 'validation', '26,27,28'],
  ['forms', 'input', '29,33'],
  ['forms', 'quantity', '31'],
  ['forms', 'password', '32'],
  ['forms', 'frequency', '39'],
  ['forms', 'structured', '44,45'],
  ['forms', 'select', '34'],
  ['forms', 'tags', '35,37'],
  ['forms', 'binary', '38,40'],
  ['forms', 'slider', '41'],
  ['forms', 'color', '42,43'],
  ['temporal', 'schedule', '49,50,51,52'],
  ['collections', 'records', '59,61,65,66,69,70'],
  ['feedback', 'popups', '73,74,76,79'],
  ['navigation', 'accordion', '77'],
  ['feedback', 'progress', '81'],
  ['forms', 'file', '30,86'],
  ['media', 'playback', '93'],
  ['workflow', 'timeline', '95,97'],
  ['workflow', 'messages', '100,101,102,104'],
] as const

// Secondary sections render inline in their family.
export const detailSections = [
  ['navigation','splitter','10'],
  ['actions','split-actions','15,16'],
  ['actions','command-menu','19,20,21'],
  ['navigation','pages','23,24'],
  ['actions','commands','25'],
  ['forms','autocomplete','36'],
  ['forms','hierarchy','46,47,48'],
  ['temporal','periods','53,54,55,56'],
  ['temporal','countdown','57'],
  ['temporal','calendar','58'],
  ['collections','properties','60,63,67,68'],
  ['feedback','help','71,72'],
  ['feedback','confirm','75'],
  ['feedback','inbox','78,80'],
  ['feedback','recovery','82,83,84'],
  ['feedback','tour','85'],
  ['media','queue','87,88'],
  ['collections','explorer','89'],
  ['media','gallery','90,91,92,94'],
  ['workflow','wizard','96'],
  ['workflow','history','98'],
  ['workflow','board','99'],
  ['workflow','discussion','103'],
  ['content','metrics','105,107,108'],
  ['content','chart','106'],
  ['content','snippet','109'],
  ['content','markdown','110'],
  ['content','editor','111'],
  ['content','json','112'],
] as const
export type Detail = typeof detailSections[number][1]

export const nativeRoutes = new Map<string, string>()
for (const [page, section, ids] of [...studioSections, ...detailSections]) {
  for (const id of ids.split(',')) {
    if (nativeRoutes.has(id)) throw new Error(`Component ${id} has more than one demo route`)
    nativeRoutes.set(id, `#/${page}/${section}`)
  }
}
