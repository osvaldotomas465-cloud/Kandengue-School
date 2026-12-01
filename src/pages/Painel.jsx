import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import Academia from '../components/Academia.jsx'

const NOMES_PAPEL = {
  admin: 'Administração',
  teacher: 'Professor',
  guardian: 'Encarregado de educação',
}

export default function Painel({ utilizador }) {
  const [vinculos, setVinculos] = useState([])
  const [alunoLigado, setAlunoLigado] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro('')
    const [membros, aluno] = await Promise.all([
      supabase.from('school_members').select('role, validated, school_id, schools(name)').eq('user_id', utilizador.id),
      supabase.from('students').select('id, full_name, school_id').eq('user_id', utilizador.id).maybeSingle(),
    ])
    if (membros.error) setErro(membros.error.message)
    else if (aluno.error) setErro(aluno.error.message)
    setVinculos(membros.data ?? [])
    setAlunoLigado(aluno.data ?? null)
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
  }, [utilizador.id, utilizador.user_metadata, carregar])

  if (carregando) {
    return (
      <section className="block"><div className="container"><p className="section-sub">A carregar...</p></div></section>
    )
  }

  if (erro) {
    return (
      <section className="block"><div className="container"><p className="feedback errado">{erro}</p></div></section>
    )
  }

  if (alunoLigado) {
    return (
      <section className="block">
        <div className="container">
          <h2 className="section-title">Área do aluno</h2>
          <p className="section-sub">{alunoLigado.full_name}</p>
          <Academia />
        </div>
      </section>
    )
  }

  if (vinculos.length === 0) {
    return (
      <section className="block">
        <div className="container">
          <CriarEscola utilizador={utilizador} onCriada={carregar} />
        </div>
      </section>
    )
  }

  return (
    <section className="block">
      <div className="container">
        <h2 className="section-title">Painel</h2>
        {vinculos.map((v) => (
          <div key={`${v.school_id}-${v.role}`} className="painel-bloco">
            <h3>{v.schools?.name}</h3>
            <p className="section-sub">
              {NOMES_PAPEL[v.role]}
              {!v.validated && ' · a aguardar validação pela escola'}
            </p>
            {v.validated && <AreaEscola escolaId={v.school_id} papel={v.role} />}
          </div>
        ))}
      </div>
    </section>
  )
}

function CriarEscola({ utilizador, onCriada }) {
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')

  async function criar(e) {
    e.preventDefault()
    setErro('')
    const id = crypto.randomUUID()
    const { error: erroEscola } = await supabase
      .from('schools')
      .insert({ id, name: nome.trim() })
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
      <p className="section-sub">Ainda não está ligado a nenhuma escola. Crie a escola para administrá-la.</p>
      <input className="campo" placeholder="Nome da escola" value={nome} onChange={(e) => setNome(e.target.value)} required />
      <div className="resposta-linha">
        <button className="btn btn-primary" type="submit">Criar escola</button>
      </div>
      {erro && <p className="feedback errado">{erro}</p>}
    </form>
  )
}

function AreaEscola({ escolaId, papel }) {
  const [alunos, setAlunos] = useState([])
  const [nome, setNome] = useState('')
  const [dataNascimento, setDataNascimento] = useState('')
  const [mensagem, setMensagem] = useState('')

  const carregarAlunos = useCallback(async () => {
    const { data, error } = await supabase
      .from('students')
      .select('id, full_name, birth_date')
      .eq('school_id', escolaId)
      .order('full_name')
    if (error) setMensagem(error.message)
    else setAlunos(data ?? [])
  }, [escolaId])

  useEffect(() => {
    carregarAlunos()
  }, [carregarAlunos])

  async function adicionarAluno(e) {
    e.preventDefault()
    const { error } = await supabase.from('students').insert({
      school_id: escolaId,
      full_name: nome.trim(),
      birth_date: dataNascimento || null,
    })
    if (error) {
      setMensagem(error.message)
    } else {
      setNome('')
      setDataNascimento('')
      setMensagem('')
      carregarAlunos()
    }
  }

  return (
    <div>
      {papel === 'admin' && (
        <form className="form-linha" onSubmit={adicionarAluno}>
          <input className="campo" placeholder="Nome do aluno" value={nome} onChange={(e) => setNome(e.target.value)} required />
          <input className="campo" type="date" value={dataNascimento} onChange={(e) => setDataNascimento(e.target.value)} />
          <button className="btn btn-primary" type="submit">Registar aluno</button>
        </form>
      )}
      <h4>Alunos</h4>
      {alunos.length === 0 ? (
        <p className="section-sub">Ainda não há alunos visíveis para si.</p>
      ) : (
        <ul className="lista">
          {alunos.map((a) => (
            <li key={a.id}>{a.full_name}{a.birth_date ? ` · ${a.birth_date}` : ''}</li>
          ))}
        </ul>
      )}
      {mensagem && <p className="feedback errado">{mensagem}</p>}
      <p className="nota-educativa">
        Turmas, notas, presenças e propinas serão ligadas nas fases seguintes.
      </p>
    </div>
  )
}
