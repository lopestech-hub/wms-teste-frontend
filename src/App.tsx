import { useState } from 'react'
import { LoginScreen } from './components/LoginScreen'
import { AppLayout, type Pagina } from './components/AppLayout'
import { PaginaUsuarios } from './components/PaginaUsuarios'
import { PaginaConferencia } from './components/PaginaConferencia'
import { getToken, type Usuario } from './services/api'

function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    if (!getToken()) return null
    const salvo = localStorage.getItem('wms_admin_user')
    return salvo ? (JSON.parse(salvo) as Usuario) : { cod_usuario: 0, nome: 'Admin', login: '' }
  })
  const [pagina, setPagina] = useState<Pagina>('usuarios')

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
    <AppLayout admin={usuario} paginaAtiva={pagina} onNavegar={setPagina} onLogout={handleLogout}>
      {pagina === 'usuarios' ? <PaginaUsuarios /> : <PaginaConferencia />}
    </AppLayout>
  )
}

export default App
