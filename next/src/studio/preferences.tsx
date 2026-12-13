import { Languages, Monitor, Moon, Sun } from 'lucide-react'
import { GlassMenu, GlassMenuContent, GlassMenuRadioGroup, GlassMenuRadioItem, GlassMenuTrigger } from '../glass/glass-menu'
import { languages, type Language, useCopy } from './strings'

export const themes = ['light', 'dark', 'system'] as const
export type ThemePreference = typeof themes[number]

export function Preferences({ theme, language, onThemeChange, onLanguageChange }: {
  theme: ThemePreference; language: Language
  onThemeChange: (theme: ThemePreference) => void; onLanguageChange: (language: Language) => void
}) {
  const copy = useCopy()
  const choices = [
    ['light', copy('浅色', 'Light'), Sun],
    ['dark', copy('深色', 'Dark'), Moon],
    ['system', copy('自动（跟随系统）', 'Automatic (follow system)'), Monitor],
  ] as const
  const ThemeIcon = choices.find(([mode]) => mode === theme)?.[2] ?? Monitor
  const themeLabel = copy('主题', 'Theme')
  const languageLabel = copy('语言', 'Language')

  return <div className="studio-toolbar">
    <GlassMenu persistentTrigger>
      <GlassMenuTrigger className="studio-preference-trigger" aria-label={themeLabel} title={themeLabel}><ThemeIcon size={17} aria-hidden="true" /></GlassMenuTrigger>
      <GlassMenuContent align="end">
        <GlassMenuRadioGroup value={theme} onValueChange={value => {
          if (themes.includes(value as ThemePreference)) onThemeChange(value as ThemePreference)
        }}>
          {choices.map(([value, label, Icon]) => <GlassMenuRadioItem key={value} value={value}>
            <Icon size={16} aria-hidden="true" />{label}
          </GlassMenuRadioItem>)}
        </GlassMenuRadioGroup>
      </GlassMenuContent>
    </GlassMenu>
    <GlassMenu persistentTrigger>
      <GlassMenuTrigger className="studio-preference-trigger" aria-label={languageLabel} title={languageLabel}><Languages size={17} aria-hidden="true" /></GlassMenuTrigger>
      <GlassMenuContent align="end">
        <GlassMenuRadioGroup value={language} onValueChange={value => {
          const locale = languages.find(item => item.value === value)
          if (locale) onLanguageChange(locale.value)
        }}>
          {languages.map(({ value, locale, label }) => <GlassMenuRadioItem key={value} value={value} lang={locale}>{label}</GlassMenuRadioItem>)}
        </GlassMenuRadioGroup>
      </GlassMenuContent>
    </GlassMenu>
  </div>
}
