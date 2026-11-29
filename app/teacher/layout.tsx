import {Sidebar} from '@/components/Sidebar';export default function Layout({children}:{children:React.ReactNode}){return <div className="min-h-screen flex"><Sidebar teacher/>{children}</div>}
