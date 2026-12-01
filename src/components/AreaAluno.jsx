import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import Academia from './Academia.jsx'

export default function AreaAluno({ aluno }) {
  const [disciplinas, setDisciplinas] = useState([])
  const [notas, setNotas] = useState([])

  useEffect(() => {
    supabase
      .from('subjects')
      .select('id, name')
      .eq('school_id', aluno.school_id)
      .order('name')
      .then(({ data }) => setDisciplinas(data ?? []))

    supabase
      .from('grades')
      .select('term, value, subjects(name)')
      .eq('student_id', aluno.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setNotas(data ?? []))
  }, [aluno.id, aluno.school_id])

  return (
    <>
      <p className="section-sub">{aluno.full_name}</p>

      <h3 className="sub-titulo">Minhas notas</h3>
      {notas.length === 0 ? (
        <p className="section-sub">Ainda não tem notas registadas.</p>
      ) : (
        <ul className="lista">
          {notas.map((n, i) => (
            <li key={i}>{n.subjects?.name} · {n.term} · {n.value}/20</li>
          ))}
        </ul>
      )}

      <h3 className="sub-titulo">Disciplinas</h3>
      <div className="pills">
        {disciplinas.map((d) => (
          <span key={d.id} className="pill">{d.name}</span>
        ))}
      </div>

      <h3 className="sub-titulo">Academia de Matemática</h3>
      <Academia />
    </>
  )
}
