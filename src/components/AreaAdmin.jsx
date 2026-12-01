import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const PAPEIS = { teacher: 'Professor', guardian: 'Encarregado', student: 'Aluno' }

function gerarCodigo() {
  const parte = () => Math.random().toString(36).slice(2, 6).toUpperCase()
  return parte() + parte()
}

export default function AreaAdmin({ escolaId }) {
  const [turmas, setTurmas] = useState([])
  const [disciplinas, setDisciplinas] = useState([])
  const [alunos, setAlunos] = useState([])
  const [professores, setProfessores] = useState([])
  const [convites, setConvites] = useState([])
  const [aviso, setAviso] = useState({ texto: '', tipo: '' })

  const carregar = useCallback(async () => {
    const [t, d, a, m, c] = await Promise.all([
      supabase.from('classes').select('id, name, level, school_year').eq('school_id', escolaId).order('name'),
      supabase.from('subjects').select('id, name').eq('school_id', escolaId).order('name'),
      supabase.from('students').select('id, full_name, class_id').eq('school_id', escolaId).order('full_name'),
      supabase.from('school_members').select('user_id').eq('school_id', escolaId).eq('role', 'teacher'),
      supabase.from('invites').select('id, code, role, used_at').eq('school_id', escolaId).order('created_at', { ascending: false }),
    ])
    setTurmas(t.data ?? [])
    setDisciplinas(d.data ?? [])
    setAlunos(a.data ?? [])
    setConvites(c.data ?? [])
    const ids = (m.data ?? []).map((x) => x.user_id)
    if (ids.length > 0) {
      const { data } = await supabase.from('profiles').select('id, full_name').in('id', ids)
      setProfessores(data ?? [])
    } else {
      setProfessores([])
    }
  }, [escolaId])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function executar(pedido, sucesso) {
    const { error } = await pedido
    if (error) setAviso({ texto: error.message, tipo: 'errado' })
    else {
      setAviso({ texto: sucesso, tipo: 'certo' })
      carregar()
    }
  }

  async function criarTurma(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form))
    await executar(
      supabase.from('classes').insert({
        school_id: escolaId,
        name: f.nome,
        level: f.nivel || null,
        school_year: f.ano || null,
      }),
      'Turma criada.'
    )
    form.reset()
  }

  async function criarDisciplina(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form))
    await executar(
      supabase.from('subjects').insert({ school_id: escolaId, name: f.nome }),
      'Disciplina criada.'
    )
    form.reset()
  }

  async function criarAluno(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form))
    await executar(
      supabase.from('students').insert({
        school_id: escolaId,
        full_name: f.nome,
        birth_date: f.nascimento || null,
        class_id: f.turma || null,
      }),
      'Aluno registado.'
    )
    form.reset()
  }

  async function criarConvite(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form))
    if (f.tipo !== 'teacher' && !f.aluno) {
      setAviso({ texto: 'Escolha o aluno a que este convite se refere.', tipo: 'aviso' })
      return
    }
    const codigo = gerarCodigo()
    await executar(
      supabase.from('invites').insert({
        school_id: escolaId,
        role: f.tipo,
        student_id: f.tipo === 'teacher' ? null : f.aluno,
        code: codigo,
      }),
      `Código criado: ${codigo}. Envie-o à pessoa.`
    )
    form.reset()
  }

  async function atribuirProfessor(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form))
    await executar(
      supabase.from('teacher_assignments').insert({
        school_id: escolaId,
        teacher_id: f.professor,
        class_id: f.turma,
        subject_id: f.disciplina,
      }),
      'Professor atribuído à turma.'
    )
    form.reset()
  }

  const opcoesTurma = turmas.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)

  return (
    <div>
      {aviso.texto && <p className={`feedback ${aviso.tipo}`}>{aviso.texto}</p>}

      <h3 className="sub-titulo">Turmas</h3>
      <form className="form-linha" onSubmit={criarTurma}>
        <input className="campo" name="nome" placeholder="Nome (ex.: 5.ª A)" required />
        <input className="campo" name="nivel" placeholder="Nível (ex.: Primária)" />
        <input className="campo" name="ano" placeholder="Ano letivo (ex.: 2026/2027)" />
        <button className="btn btn-primary" type="submit">Criar turma</button>
      </form>
      <ul className="lista">
        {turmas.map((t) => (
          <li key={t.id}>{t.name}{t.level ? ` · ${t.level}` : ''}{t.school_year ? ` · ${t.school_year}` : ''}</li>
        ))}
      </ul>

      <h3 className="sub-titulo">Disciplinas</h3>
      <form className="form-linha" onSubmit={criarDisciplina}>
        <input className="campo" name="nome" placeholder="Nome (ex.: Matemática)" required />
        <button className="btn btn-primary" type="submit">Criar disciplina</button>
      </form>
      <div className="pills">
        {disciplinas.map((d) => <span key={d.id} className="pill">{d.name}</span>)}
      </div>

      <h3 className="sub-titulo">Alunos</h3>
      <form className="form-linha" onSubmit={criarAluno}>
        <input className="campo" name="nome" placeholder="Nome do aluno" required />
        <input className="campo" name="nascimento" type="date" />
        <select className="campo" name="turma" defaultValue="">
          <option value="">Sem turma</option>
          {opcoesTurma}
        </select>
        <button className="btn btn-primary" type="submit">Registar aluno</button>
      </form>
      <ul className="lista">
        {alunos.map((a) => (
          <li key={a.id}>
            {a.full_name}
            <select
              className="campo mini"
              value={a.class_id ?? ''}
              onChange={(e) =>
                executar(
                  supabase.from('students').update({ class_id: e.target.value || null }).eq('id', a.id),
                  'Turma do aluno atualizada.'
                )
              }
            >
              <option value="">Sem turma</option>
              {opcoesTurma}
            </select>
          </li>
        ))}
      </ul>

      <h3 className="sub-titulo">Professores</h3>
      {professores.length === 0 ? (
        <p className="section-sub">Ainda não há professores ligados. Gere um convite de professor abaixo.</p>
      ) : (
        <>
          <ul className="lista">
            {professores.map((p) => <li key={p.id}>{p.full_name}</li>)}
          </ul>
          <form className="form-linha" onSubmit={atribuirProfessor}>
            <select className="campo" name="professor" required defaultValue="">
              <option value="" disabled>Professor</option>
              {professores.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
            </select>
            <select className="campo" name="turma" required defaultValue="">
              <option value="" disabled>Turma</option>
              {opcoesTurma}
            </select>
            <select className="campo" name="disciplina" required defaultValue="">
              <option value="" disabled>Disciplina</option>
              {disciplinas.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <button className="btn btn-primary" type="submit">Atribuir</button>
          </form>
        </>
      )}

      <h3 className="sub-titulo">Convites</h3>
      <form className="form-linha" onSubmit={criarConvite}>
        <select className="campo" name="tipo" defaultValue="teacher">
          <option value="teacher">Professor</option>
          <option value="guardian">Encarregado</option>
          <option value="student">Aluno</option>
        </select>
        <select className="campo" name="aluno" defaultValue="">
          <option value="">Aluno (para encarregado ou aluno)</option>
          {alunos.map((a) => <option key={a.id} value={a.id}>{a.full_name}</option>)}
        </select>
        <button className="btn btn-primary" type="submit">Gerar código</button>
      </form>
      <ul className="lista">
        {convites.map((c) => (
          <li key={c.id}>{c.code} · {PAPEIS[c.role]} · {c.used_at ? 'já usado' : 'disponível'}</li>
        ))}
      </ul>
    </div>
  )
}
