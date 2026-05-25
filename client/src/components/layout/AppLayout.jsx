import { Outlet } from 'react-router-dom'
import { useExcelEditor } from '../../context/ExcelEditorContext'
import PageTransition from '../ui/PageTransition'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const { isOpen: excelEditorOpen } = useExcelEditor()

  return (
    <div className="bg-background text-on-surface min-h-screen">
      {!excelEditorOpen && <Sidebar />}
      <div className={excelEditorOpen ? 'app-main app-main--fullscreen' : 'app-main'}>
        <PageTransition>
          <Outlet />
        </PageTransition>
      </div>
    </div>
  )
}
