# KANDENGUE SCHOOL: Fase 2

Registo e entrada com Supabase, criação de escola, lista de alunos por escola e a Academia de Matemática dentro da área do aluno.

## 1. Configurar o Supabase (uma vez)

1. Crie um projeto gratuito em supabase.com.
2. Em SQL Editor, cole o conteúdo de `kandengue-school-schema.sql` e clique em Run.
3. Em Authentication > Providers, confirme que o Email está ativo. Para testes, pode desativar "Confirm email".
4. Em Settings > API, copie o Project URL e a chave anon public.

## 2. Configurar o projeto

Copie `.env.example` para `.env` e preencha:

    VITE_SUPABASE_URL=https://o-seu-projeto.supabase.co
    VITE_SUPABASE_ANON_KEY=a-sua-chave-anon-public

Nunca coloque a chave service_role no projeto.

## 3. Executar

    npm install
    npm run dev

Para publicar, ligue o repositório à Vercel ou à Netlify e defina as mesmas duas variáveis em Settings > Environment Variables.

## Estado desta versão

- Funciona: registo, entrada, criação de escola pelo primeiro administrador, registo de alunos pelo administrador, lista de alunos respeitando as regras de acesso, e a Academia de Matemática para o aluno ligado à sua conta.
- Ainda falta: ligar contas de alunos e encarregados aos registos, pedidos de associação de encarregados, turmas, disciplinas, notas, presenças, materiais, horários, notificações, propinas, recibos, IA educativa e a administração central.
