import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function AreaProfessor({ escolaId, userId }) {
  const [atribuicoes, setAtribuicoes] = useState([])
  const [alunos, setAlunos] = useState([])
  const [aviso, setAviso] = useState({ texto: '', tipo: '' })
  const hoje = new Date().toISOString().slice(0, 10)

  useEffect(() => {
    supabase
      .from('teacher_assignments')
      .select('class_id, subject_id, classes(name), subjects(name)')
      .eq('teacher_id', userId)
      .then(({ data }) => setAtribuicoes(data ?? []))

    supabase
      .from('students')
      .select('id, full_name, class_id')
      .eq('school_id', escolaId)
      .order('full_name')
      .then(({ data }) => setAlunos(data ?? []))
  }, [escolaId, userId])

  const turmasIds = [...new Set(atribuicoes.map((a) => a.class_id))]
  const alunosDoProfessor = alunos.filter((a) => turmasIds.includes(a.class_id))
  const disciplinas = [...new Map(atribuicoes.map((a) => [a.subject_id, a.subjects?.name]))]
    .map(([id, nome]) => ({ id, nome }))

  async function lancarNota(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form))
    const { error } = await supabase.from('grades').insert({
      school_id: escolaId,
      student_id: f.aluno,
      subject_id: f.disciplina,
      term: f.periodo,
      value: Number(f.nota),
      recorded_by: userId,
    })
    if (error) setAviso({ texto: error.message, tipo: 'errado' })
    else {
      setAviso({ texto: 'Nota registada.', tipo: 'certo' })
      form.reset()
    }
  }

  async function registarPresenca(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form))
    const { error } = await supabase.from('attendance').insert({
      school_id: escolaId,
      student_id: f.aluno,
      attendance_date: f.data,
      status: f.estado,
      recorded_by: userId,
    })
    if (error) {
      setAviso({
        texto: error.code === '23505' ? 'Já existe um registo deste aluno nesta data.' : error.message,
        tipo: 'errado',
      })
    } else {
      setAviso({ texto: 'Presença registada.', tipo: 'certo' })
      form.reset()
    }
  }

  if (atribuicoes.length === 0) {
    return (
      <p className="section-sub">
        Ainda não tem turmas atribuídas. A administração da escola faz essa atribuição.
      </p>
    )
  }

  return (
    <div>
      {aviso.texto && <p className={`feedback ${aviso.tipo}`}>{aviso.texto}</p>}

      <h3 className="sub-titulo">Minhas turmas</h3>
      <ul className="lista">
        {atribuicoes.map((a, i) => (
          <li key={i}>{a.classes?.name} · {a.subjects?.name}</li>
        ))}
      </ul>

      <h3 className="sub-titulo">Registar nota</h3>
      <form className="form-linha" onSubmit={lancarNota}>
        <select className="campo" name="aluno" required defaultValue="">
          <option value="" disabled>Aluno</option>
          {alunosDoProfessor.map((a) => <option key={a.id} value={a.id}>{a.full_name}</option>)}
        </select>
        <select className="campo" name="disciplina" required defaultValue="">
          <option value="" disabled>Disciplina</option>
          {disciplinas.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
        </select>
        <input className="campo" name="periodo" defaultValue="1.º trimestre" required />
        <input className="campo" name="nota" type="number" min="0" max="20" step="0.5" placeholder="Nota (0 a 20)" required />
        <button className="btn btn-primary" type="submit">Guardar nota</button>
      </form>

      <h3 className="sub-titulo">Registar presença</h3>
      <form className="form-linha" onSubmit={registarPresenca}>
        <select className="campo" name="aluno" required defaultValue="">
          <option value="" disabled>Aluno</option>
          {alunosDoProfessor.map((a) => <option key={a.id} value={a.id}>{a.full_name}</option>)}
        </select>
        <input className="campo" name="data" type="date" defaultValue={hoje} required />
        <select className="campo" name="estado" defaultValue="presente">
          <option value="presente">Presente</option>
          <option value="falta">Falta</option>
          <option value="atraso">Atraso</option>
        </select>
        <button className="btn btn-primary" type="submit">Guardar presença</button>
      </form>
    </div>
  )
}
