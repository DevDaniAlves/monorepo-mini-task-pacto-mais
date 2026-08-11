# Frontend — Mini Task

React + TypeScript + Vite + MUI.

## Rodar

```bash
npm install
echo VITE_API_URL=http://localhost:8080 > .env
npm run dev
```

Abre em http://localhost:5173. A API precisa estar no ar (local ou Docker).

No Docker do monorepo o front sobe na porta 3000 com Nginx proxyando `/api`.

## Telas

- `/login` — login (e 2FA se estiver ativo)
- `/set-password` — primeiro acesso / convite (código + nova senha)
- `/` — Kanban
- `/profile` — Meu perfil
- `/admin` — só ADMIN

## Visão do ADMIN

Entra em tudo que o funcionário entra, mais o menu **Admin**.

No Admin:

- **Times** — criar time, board, adicionar membro
- **Funcionários** — convidar (e-mail + WhatsApp), ver lista, editar/remover telefone (remover telefone desliga 2FA), reenviar convite se a senha ainda estiver pendente
- **WhatsApp** — criar/conectar instância Evolution e ler QR

No Kanban o admin escolhe o time, cria tarefa pra qualquer um do board, pode cancelar e, se a task estiver em review, avalia (nota + aprovado/rejeitado).

## Visão do FUNCIONÁRIO

Menu: Kanban + Perfil. Sem Admin.

No Kanban vê sobretudo as tasks dele (o back já filtra). Arrasta status nas colunas permitidas, abre detalhe, comenta. Não cria time/board e não avalia task.

No Perfil: troca senha e liga/desliga 2FA (OTP no WhatsApp).
