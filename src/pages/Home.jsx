const audience = [
  'Creches',
  'Escolas primárias',
  'Escolas secundárias',
  'Diretores escolares',
  'Professores',
  'Alunos',
  'Pais e encarregados de educação',
]

const areas = [
  { id: 'pais', title: 'Pais e encarregados', text: 'Acompanhem notas, presenças, horários, trabalhos de casa, comunicados e a situação das propinas dos filhos.' },
  { id: 'professores', title: 'Professores', text: 'Registem notas e presenças, publiquem trabalhos de casa e materiais, e informem alterações de aulas.' },
  { id: 'alunos', title: 'Alunos', text: 'Uma escola digital com matemática, português, inglês, ciências e outras disciplinas, por classe e nível.' },
  { id: 'administracao', title: 'Administração', text: 'Painel próprio de cada escola para cadastrar pessoas, criar turmas, organizar horários e gerir propinas.' },
]

const saude = [
  ['Beber água', 'A água ajuda o corpo a funcionar bem durante o dia, sobretudo nas aulas e nas brincadeiras.'],
  ['Pequeno-almoço', 'Começar o dia com uma refeição tranquila ajuda a estar atento na escola.'],
  ['Alimentação equilibrada', 'Comer um pouco de cada grupo de alimentos dá energia e ajuda a crescer.'],
  ['Frutas e vegetais', 'Frutas e vegetais todos os dias trazem vitaminas e fibras para o corpo.'],
  ['Higiene pessoal', 'Lavar as mãos antes de comer e depois de ir à casa de banho evita doenças.'],
  ['Escovar os dentes', 'Escovar os dentes de manhã e à noite protege a boca e os dentes.'],
  ['Sono', 'Dormir as horas recomendadas para a idade ajuda a memória, a concentração e o humor.'],
  ['Exercício físico', 'Brincar e mexer-se todos os dias faz bem ao coração, aos músculos e à concentração.'],
]

export default function Home({ onEntrar }) {
  const year = new Date().getFullYear()

  return (
    <>
      <section id="inicio" className="hero">
        <div className="container">
          <span className="badge">Fase 2 · Em construção</span>
          <h1>A escola mais próxima das famílias.</h1>
          <p>
            Aproximar escolas, professores, alunos e encarregados de educação através da tecnologia,
            tornando a gestão escolar mais eficiente, transparente e acessível.
          </p>
          <a className="btn btn-primary" href="#pais">Conhecer as áreas</a>
          <button className="btn btn-outline" onClick={onEntrar}>Entrar</button>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <h2 className="section-title">Para toda a comunidade escolar</h2>
          <p className="section-sub">Cada escola tem a sua própria conta e os seus próprios dados.</p>
          <div className="pills">
            {audience.map((item) => (
              <span key={item} className="pill">{item}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <h2 className="section-title">Quatro áreas, uma só plataforma</h2>
          <p className="section-sub">Pensada para telemóveis, computadores e tablets.</p>
          <div className="grid">
            {areas.map((area) => (
              <article key={area.id} id={area.id} className="card">
                <h3>{area.title}</h3>
                <p>{area.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="saude" className="block">
        <div className="container">
          <h2 className="section-title">Crescer Saudável</h2>
          <p className="section-sub">Hábitos simples para as crianças, adequados a cada idade.</p>
          <div className="grid">
            {saude.map(([titulo, texto]) => (
              <article key={titulo} className="card">
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </article>
            ))}
          </div>
          <p className="nota-educativa">Estes conteúdos são educativos e não substituem orientação médica.</p>
        </div>
      </section>

      <footer className="footer">
        © {year} KANDENGUE SCHOOL · Luanda, Angola
      </footer>
    </>
  )
}
