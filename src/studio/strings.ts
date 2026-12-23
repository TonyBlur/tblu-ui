import { createContext, useContext } from 'react'

export const languages = [
  { value: 'en', locale: 'en', label: 'English' },
  { value: 'zh', locale: 'zh-CN', label: '简体中文' },
] as const
export type Language = typeof languages[number]['value']
export type Copy = (zh: string, en: string) => string
export const CopyContext = createContext<Copy>((_zh, en) => en)
export const useCopy = () => useContext(CopyContext)
export type CheckboxShape = 'rounded' | 'circle'
export const CheckboxShapeContext = createContext<{ shape: CheckboxShape; change: (shape: CheckboxShape) => void }>({ shape: 'rounded', change: () => {} })
