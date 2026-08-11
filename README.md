# Mini Task Manager

Desafio técnico full stack — gestão de tarefas em equipe.

Estou entregando esse repositório e mais dois, nesse repositorio vocês irão perceber que o sistema está em um unico commit no estilo monolito, porem em:
Front: https://github.com/DevDaniAlves/mini-task-pacto-mais-front
Back: https://github.com/DevDaniAlves/minitask-pacto-mais

vocês poderão visualizar o histórico de commits, em resumo realizei dessa maneira devido a ideia de entregar o produto juntamente com um ambiente publicado para que vocês pudesse usufruir e analisar o projeto de ponta a ponta, para isso recomendo que visualizem esses links:

Backend: https://minitask-pacto-mais-production.up.railway.app/api/health
Frontend: https://mini-task-pacto-mais-front-production.up.railway.app/login
Numero de whatsapp para conversar com o bot: 65 9 9232-6088
Link wa.me bot: https://wa.me/556592326088

Um detalhe, para conseguir uma resposta adequada do whatsapp deve se criar um usuario com o numero de telefone que fará o teste a ativar 2fa na aba de perfil

Back em Java/Spring, front em React. Tem WhatsApp (Evolution) e um bot de comunicação e atendimento via whatsapp — o Kanban funciona sozinho sem isso.

## Sobre a Arquitetura

O sistema se baseia em 2 frentes, o front end em react e o bot do whatsapp, basicamente todo o fluxo de vida de uuma task pode ser manipulada pelas duas frentes, o backend está trabalhando com uma robusta estrutura de autenticação que contem: JWT, OTP/2FA, dessa maneira conseguimos maior rastreabilidade de cada etapa, ainda dentro da rastreabilidade no sistema, em cada etapa do sistema temos os dados salvos para uma auditoria futura, exemplo: Ao mover uma task para um novo status é criado um restgistro com hora, usuario que executou, em que status estava e para qual status foi com isso podemos ter cada passo da vida de uma task. Ainda dentro da arquitetura optei, por adcionar algumas constraints em relação a movimentação da task entre status, para evitar por exemplo que uma task pule de atribuida para finalizada, para que o usuario seja obrigado a movimentar etapa a etapa garantindo novamente a rastreabilidade.

## Subir com Docker

Precisa de Docker Desktop (ou Compose v2). Na primeira vez o build demora (Maven + npm).

```bash
cp .env.example .env
# vale trocar o APP_JWT_SECRET
docker compose up --build -d
```

Depois:

- app: http://localhost:3000  
- api: http://localhost:8080 (`/api/health` pra checar)  
- evolution: http://localhost:8081  
- n8n: http://localhost:5678  
- postgres no host: `5435` (user/senha `postgres`, bases `minitask` e `evolution`)  
- redis: `6379`

O front no container passa pelo Nginx e encaminha `/api` pro backend, então no browser você só usa a porta 3000.

Seed (se o DataSeeder rodou — olha o log do `minitask-backend`):

- `admin@demo.com` / `admin123`
- `func@demo.com` / `func123`

### Pastas

- `minitask-pacto-mais` → API  
- `minitask-pacto-mais-front` → React  
- `docs-estudo/whatsapp-n8n` → workflow de referência do bot  
- `docker/` → init do Postgres  

Imagem da Evolution: [evoapicloud/evolution-api](https://hub.docker.com/r/evoapicloud/evolution-api).

## Dev sem container da API/front

Sobe só infra:

```bash
docker compose up -d postgres redis
```

Backend:

```bash
cd minitask-pacto-mais
cp .env.example .env
# DB_URL apontando pra localhost:5435
./mvnw spring-boot:run
```

Front:

```bash
cd minitask-pacto-mais-front
echo VITE_API_URL=http://localhost:8080 > .env
npm i && npm run dev
```

Vite fica em http://localhost:5173.

## Por que executei mais do que foi pedido

Hoje o mercado está aquecido porem ao mesmo tempo saturado, devido a isso todo produto rentavél deve ter duas bases: A confiabilidade e a inovação, um sem o outro torna o produto obsoleto ou inviável, como por exemplo eu posso ter o sistema mais inovador, uma tecnologia ímpar que nenhum concorrente tem, mas se o meu login funcionar de maneira desagradável, ou minha aplicação ficar indisponivel constantemente todos os meus diferenciais caem por terra, pois a usabilidade se torna amarga, ademais ter um produto que por mais que tenha um funcionamento sólido, se esse produto não trás um diferencial tecnológico ele cai em um limbo perigoso: Se não há diferencial tecnico, minha unica capacidade de barganha é o preço, e em muitos cenarios isso quebra uma empresa, entrar e um mercado como o de tecnologia que a cada hora 10 projetos são lançados entrar em leilão de preço é um tiro no pé, pois sempre haverá alguem mais desesperado e com custos menores que você, então faz se necessario que sua barganha seja alem da estabilidade e um produto confiavél, seja um produto tecnologico inovador. Discorrido tudo que foi apresentado, optei por incrementar sobre o que foi pedido, o OTP/2FA como uma ferramenta de segurança, e a integração com o whatsapp como a ferramente de diferencial tecnológico, durante o processo de avaliação de vocês, provavelmente verão inumeros projetos parecidos, então trouxe esses detalhes como uma maneira de me destacar dentre os outros, e mostrar talvez algo que seja tão importante para um desenvolvedor quanto capacidade técnica: A visão de produto, e a capacidade de enxergar além do que foi pedido. 

## Por que ficou assim

API única. Auth, tasks, times, boards e integração WhatsApp no mesmo serviço. Para complementar e deixar um projeto robusto, busquei utilizar a api tambem como uma ponte de acesso não somente recebendo contatos do front como recebendo contato pelo whatsapp (Mais a frente explicarei como funciona a autenticação nesse caso). Separar em microsserviço de auth vs tasks no prazo do desafio só ia complicar deploy e debug — o código já está quebrado por package (`domain` / `service` / `web` / …).

Tarefa liga em **board**, board liga em **time**. Assim dá pra ter Kanban por quadro sem inventar outra entidade só pra cumprir o enunciado.

Status: Procurei dar um pouco de Profundidade aos status, colocando diversas etapas. Tem planejamento → atribuída → em progresso → review etc. Regra pedida no desafio (concluir só com responsável) está coberta; na prática vários status exigem assignee. Sem responsável a task nasce em planejamento; com responsável, em atribuída (e pode notificar no Zap).

Bot no **n8n**, não dentro do Spring. A API continua dona das regras; o fluxo conversacional eu mexia sem rebuildar jar. Custo óbvio: mais um container e credenciais (LLM, Redis, Evolution) pra configurar no n8n.

Compose all-in-one porque o avaliador não deveria precisar instalar metade da internet. Redis entra por causa da Evolution e da memória do agent.

## O que tem

Login JWT, convite de funcionário, troca de senha, 2FA com OTP/WhatsApp, times/boards/membros, CRUD de task, Kanban, filtros, paginação, admin pra Evolution. Bot de WhatsApp (lookup / mudar status / criar / avaliar) via workflow no n8n. Health check. Para o deploy que deixarei disponibilizado, utilizei a railway gosto como principalmente fonte de ambientes de baixo fluxo como homol/dev, já que ele é um sistema de baixissimo custo, que entrega uma ótima personalização e estabilidade.

## Sobre a Autenticação

No processo de desenvolvimento pensei em como poderia incrementar um processo que costuma ser padrão/monotono que no caso seria o jwt, para incrementar e trazer um fator novo utilizei do recurso de OTP/2FA, utilizei um gerador simples de codigo com uma criptografia para salvar em banco para dar segurança ao 2FA, alem disso adcionei uma camada de uma "Api Key" para ser utilizada no n8n e não permitir que consultas externas sejam realizada, para alem disso dentro do proprio n8n na conexão com a api alem de validar se a api key é valida ele valida também se o numero de telefone que enviou a mensagem tem permissão para: Visualizar, editar, criar ou avaliar uma task, se um numero não cadastrado(ou até mesmo não validado) tentar buscar uma task ou tentar criar uma nova task o mesmo não conseguirá.

## Sobre testes unitários

Desenvolvi alguns cenarios de teste em cima das regras de negocio principais que inseri nos projetos, como a proteção da movimentação entre os status das tasks para promover maior rastreabilidade e validação de prazos, verificar momento de movimentação da task de atribuida para em andamento depois posteriormente para aguardando review e posteriormente a validação de metricas como tempo de entrega tempo de iniciação das tasks para os funcionarios, tempo de resposta/avaliação para os admins



## O que não deu / deixei de lado
 Microsserviços “de verdade” ficaram como evolução possível, não como entregável.

## Bot WhatsApp (opcional)

Sem Zap o sistema já fecha o escopo principal. Se for testar o bot:

1. Abre o n8n, cria o usuário owner  
2. Importa `docs-estudo/whatsapp-n8n/minitask-whatsapp.workflow.json`  
3. Credenciais: LLM (usei DeepSeek), Redis em `redis:6379`, Evolution  
4. Ativa o workflow (path `minitask-whatsapp`)  
5. No admin do front, sobe a instância e lê o QR  
6. Telefone do user precisa estar cadastrado  

A API, ao criar instância, aponta webhook pra `http://n8n:5678/webhook/minitask-whatsapp` (rede interna do compose).

## Endpoints que mais importam

```
POST /api/auth/login
GET|POST|PUT|DELETE /api/tasks
PATCH /api/tasks/{id}/status
GET /api/tasks?status=&priority=&assigneeId=&page=&size=
/api/teams  /api/boards  /api/me  /api/users
/api/bot/**  /api/admin/whatsapp/**
```

## Se der ruim

```bash
docker compose logs -f backend
docker compose down
docker compose down -v   # zera volumes — cuidado
```
## Conclusão e Agradecimentos

Concluindo a ideia desse projeto foi principalmente pode apresentar o que vejo como mais importante e como a minha caracteristica mais marcante a visão de produto e a capacidade de abstração de desenvolvimento de ideais complexas em cima de instruções simples, entendo que esse tipo de pensamento e exeucução não é o ideal em todos os cenarios mas creio que para um projeto que o objetivo principal era apresentar minhas capacidates tecnicas creio que foi uma decisão acertada.

Para finalizar esse README e esse primeiro contato com o meu projeto, gostaria de agradecer a equipe de RH da Pacto Mais pela oportunidade de participar desse processo seletivo, com certeza adquiri bastante conhecimento durante o desenvolvimento desse desafio ja que propus para mim alguns desafios nesse processo, ademais aguardo ansiosamente o contato da equipe de seleção para que possa me aprofundar ainda mais no que pensei em cada etapa do desenvolvimento. 
