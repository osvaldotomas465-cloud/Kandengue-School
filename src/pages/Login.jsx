import { useState } from 'react'
import { supabase, configurado } from '../lib/supabase.js'

export default function Login({ onEntrou }) {
  const [modo, setModo] = useState('entrar')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [aCarregar, setACarregar] = useState(false)

  if (!configurado) {
    return (
      <section className="block">
        <div className="container">
          <div className="notice">
            <h2 className="section-title">Ligação em falta</h2>
            <p>Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ficheiro .env. Veja o README.</p>
          </div>
        </div>
      </section>
    )
  }

  async function submeter(e) {
    e.preventDefault()
    setACarregar(true)
    setMensagem('')

    if (modo === 'entrar') {
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
      if (error) setMensagem(error.message)
      else onEntrou()
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password: senha,
        options: { data: { full_name: nome, phone: telefone } },
      })
      if (error) {
        setMensagem(error.message)
      } else {
        setMensagem('Conta criada. Se o Supabase pedir confirmação por email, confirme e depois entre.')
        setModo('entrar')
      }
    }
    setACarregar(false)
  }

  return (
    <section className="block">
      <div className="container">
        <h2 className="section-title">{modo === 'entrar' ? 'Entrar' : 'Criar conta'}</h2>
        <p className="section-sub">A senha deve ter pelo menos 6 caracteres.</p>
        <form className="exercicio" onSubmit={submeter}>
          {modo === 'criar' && (
            <>
              <input className="campo" placeholder="Nome completo" value={nome} onChange={(e) => setNome(e.target.value)} required />
              <input className="campo" placeholder="Telefone" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
            </>
          )}
          <input className="campo" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="campo" type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} minLength={6} required />
          <button className="btn btn-primary" type="submit" disabled={aCarregar}>
            {modo === 'entrar' ? 'Entrar' : 'Criar conta'}
          </button>
          <p className="placar">
            {modo === 'entrar' ? 'Ainda não tem conta?' : 'Já tem conta?'}{' '}
            <button type="button" className="link-btn" onClick={() => setModo(modo === 'entrar' ? 'criar' : 'entrar')}>
              {modo === 'entrar' ? 'Criar conta' : 'Entrar'}
            </button>
          </p>
          {mensagem && <p className="feedback aviso">{mensagem}</p>}
        </form>
      </div>
    </section>
  )
}
