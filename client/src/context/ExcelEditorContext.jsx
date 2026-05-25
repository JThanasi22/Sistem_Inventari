import { createContext, useContext, useMemo, useState } from 'react'

const ExcelEditorContext = createContext(null)

export function ExcelEditorProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false)

  const value = useMemo(() => ({ isOpen, setIsOpen }), [isOpen])

  return (
    <ExcelEditorContext.Provider value={value}>
      {children}
    </ExcelEditorContext.Provider>
  )
}

export function useExcelEditor() {
  const context = useContext(ExcelEditorContext)
  if (!context) {
    throw new Error('useExcelEditor must be used within ExcelEditorProvider')
  }
  return context
}
