import { useEffect, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Painel from './pages/Painel.jsx'
import { supabase } from './lib/supabase.js'

export default function App() {
  const [sessao, setSessao] = useState(null)
  const [vista, setVista] = useState('home')

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSessao(data.session))
    const { data: ouvinte } = supabase.auth.onAuthStateChange((_evento, nova) => setSessao(nova))
    return () => ouvinte.subscription.unsubscribe()
  }, [])

  async function sair() {
    if (supabase) await supabase.auth.signOut()
    setVista('home')
  }

  function conteudo() {
    if (vista === 'entrar') return <Login onEntrou={() => setVista('painel')} />
    if (vista === 'painel') {
      return sessao ? <Painel utilizador={sessao.user} /> : <Login onEntrou={() => setVista('painel')} />
    }
    return <Home onEntrar={() => setVista('entrar')} />
  }

  return (
    <>
      <Navbar sessao={sessao} onIr={setVista} onSair={sair} />
      <main>{conteudo()}</main>
    </>
  )
}
