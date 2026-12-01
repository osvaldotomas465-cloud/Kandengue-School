import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import AreaAluno from '../components/AreaAluno.jsx'
import AreaAdmin from '../components/AreaAdmin.jsx'
import AreaProfessor from '../components/AreaProfessor.jsx'
import AreaEncarregado from '../components/AreaEncarregado.jsx'

const NOMES_PAPEL = {
  admin: 'Administração',
  teacher: 'Professor',
  guardian: 'Encarregado de educação',
}

function Bloco({ children }) {
  return (
    <section className="block">
      <div className="container">{children}</div>
    </section>
  )
}

export default function Painel({ utilizador }) {
  const [vinculos, setVinculos] = useState([])
  const [aluno, setAluno] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro('')
    const [membros, alunoRes] = await Promise.all([
      supabase
        .from('school_members')
        .select('role, validated, school_id, schools(name)')
        .eq('user_id', utilizador.id),
      supabase
        .from('students')
        .select('id, full_name, school_id')
        .eq('user_id', utilizador.id)
        .maybeSingle(),
    ])
    if (membros.error) setErro(membros.error.message)
    else if (alunoRes.error) setErro(alunoRes.error.message)
    setVinculos(membros.data ?? [])
    setAluno(alunoRes.data ?? null)
    setCarregando(false)
  }, [utilizador.id])

  useEffect(() => {
    supabase
      .from('profiles')
      .upsert({
        id: utilizador.id,
        full_name: utilizador.user_metadata?.full_name || 'Utilizador',
        phone: utilizador.user_metadata?.phone || null,
      })
      .then(({ error }) => {
        if (error) console.error(error.message)
      })
    carregar()
  }, [utilizador.id, carregar])

  if (carregando) {
    return <Bloco><p className="section-sub">A carregar...</p></Bloco>
  }

  if (erro) {
    return <Bloco><p className="feedback errado">{erro}</p></Bloco>
  }

  if (aluno) {
    return (
      <Bloco>
        <h2 className="section-title">Área do aluno</h2>
        <AreaAluno aluno={aluno} />
      </Bloco>
    )
  }

  if (vinculos.length === 0) {
    return (
      <Bloco>
        <EntrarComCodigo onLigado={carregar} />
        <CriarEscola utilizador={utilizador} onCriada={carregar} />
      </Bloco>
    )
  }

  return (
    <Bloco>
      {vinculos.map((v) => (
        <div key={`${v.school_id}-${v.role}`} className="painel-bloco">
          <h2 className="section-title">{v.schools?.name}</h2>
          <p className="section-sub">
            {NOMES_PAPEL[v.role]}
            {!v.validated && ' · a aguardar validação'}
          </p>
          {v.validated && <AreaDoPapel papel={v.role} escolaId={v.school_id} utilizador={utilizador} />}
        </div>
      ))}
    </Bloco>
  )
}

function AreaDoPapel({ papel, escolaId, utilizador }) {
  if (papel === 'admin') return <AreaAdmin escolaId={escolaId} />
  if (papel === 'teacher') return <AreaProfessor escolaId={escolaId} userId={utilizador.id} />
  if (papel === 'guardian') return <AreaEncarregado />
  return null
}

function EntrarComCodigo({ onLigado }) {
  const [codigo, setCodigo] = useState('')
  const [erro, setErro] = useState('')
  const [aCarregar, setACarregar] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    setErro('')
    setACarregar(true)
    const { error } = await supabase.rpc('claim_invite', { p_code: codigo.trim().toUpperCase() })
    setACarregar(false)
    if (error) setErro(error.message)
    else onLigado()
  }

  return (
    <form className="exercicio" onSubmit={entrar}>
      <h2 className="section-title">Tem um código de convite?</h2>
      <p className="section-sub">Peça à escola o código para o seu perfil (professor, encarregado ou aluno).</p>
      <input className="campo" placeholder="Código" value={codigo} onChange={(e) => setCodigo(e.target.value)} required />
      <div className="resposta-linha">
        <button className="btn btn-primary" type="submit" disabled={aCarregar}>Entrar com código</button>
      </div>
      {erro && <p className="feedback errado">{erro}</p>}
    </form>
  )
}

function CriarEscola({ utilizador, onCriada }) {
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')

  async function criar(e) {
    e.preventDefault()
    setErro('')
    const id = crypto.randomUUID()
    const { error: erroEscola } = await supabase.from('schools').insert({ id, name: nome.trim() })
    if (erroEscola) return setErro(erroEscola.message)

    const { error: erroMembro } = await supabase
      .from('school_members')
      .insert({ school_id: id, user_id: utilizador.id, role: 'admin', validated: true })
    if (erroMembro) return setErro(erroMembro.message)

    onCriada()
  }

  return (
    <form className="exercicio" onSubmit={criar}>
      <h2 className="section-title">Registar a sua escola</h2>
      <p className="section-sub">Crie a escola para a administrar. Quem for o primeiro a criar fica como administrador.</p>
      <input className="campo" placeholder="Nome da escola" value={nome} onChange={(e) => setNome(e.target.value)} required />
      <div className="resposta-linha">
        <button className="btn btn-primary" type="submit">Criar escola</button>
      </div>
      {erro && <p className="feedback errado">{erro}</p>}
    </form>
  )
}
