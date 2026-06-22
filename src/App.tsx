import { useState } from 'react'
import { LoginScreen } from './components/LoginScreen'
import { AppLayout } from './components/AppLayout'
import { PaginaUsuarios } from './components/PaginaUsuarios'
import { getToken, type Usuario } from './services/api'

function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    if (!getToken()) return null
    const salvo = localStorage.getItem('wms_admin_user')
    return salvo ? (JSON.parse(salvo) as Usuario) : { cod_usuario: 0, nome: 'Admin', login: '' }
  })

  function handleLogin(u: Usuario) {
    localStorage.setItem('wms_admin_user', JSON.stringify(u))
    setUsuario(u)
  }

  function handleLogout() {
    localStorage.removeItem('wms_admin_user')
    setUsuario(null)
  }

  if (!usuario) return <LoginScreen onLogin={handleLogin} />

  return (
    <AppLayout admin={usuario} onLogout={handleLogout}>
      <PaginaUsuarios />
    </AppLayout>
  )
}

export default App
