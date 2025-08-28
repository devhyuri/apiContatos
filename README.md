# Contacts API

API REST para gerenciamento de **Contatos** com **Node.js + Express + TypeScript**, arquitetura em **camadas (SOLID)**, **MySQL (Docker)**, **TypeORM**, validação com **Zod**, **exclusão lógica (soft delete)** e integração com **HG Brasil Weather** ao exibir um contato (com sugestões baseadas no clima).

## Sumário
- [Arquitetura & Padrões](#arquitetura--padrões)
- [Stack Técnica](#stack-técnica)
- [Regras de Negócio](#regras-de-negócio)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Modelo de Dados](#modelo-de-dados)
- [Erros & Tolerância a Falhas](#erros--tolerância-a-falhas)
- [Como Rodar Localmente](#como-rodar-localmente)
- [Scripts NPM](#scripts-npm)
- [Documentação da API](#documentação-da-api)
- [Exemplos de Requisições](#exemplos-de-requisições)
- [Dicas / Troubleshooting](#dicas--troubleshooting)
- [Próximos Passos](#próximos-passos)

---

## Arquitetura & Padrões

**Camadas (SOLID)**  
- **domain/**: entidades e contratos puros (regras de negócio).  
- **application/**: casos de uso (orquestram regras, dependem de interfaces).  
- **infra/**: bancos, ORM, integrações externas (TypeORM, Weather API).  
- **presentation/**: HTTP (controllers/rotas, DTOs/validação).  
- **shared/**: utilitários (erros, middleware, validação).

**Padrões adotados**
- **Dependency Inversion**: casos de uso dependem de interfaces (`IContactRepository`), e não de implementações.
- **Repository Pattern**: `ContactRepository` implementa `IContactRepository` usando TypeORM.
- **DTO + Validation**: entradas validadas com **Zod** (inclusive regra de telefones únicos).
- **Error Handling consistente**: `AppError` + `errorHandler` padronizam respostas de erro.
- **Tolerância a falhas**: `WeatherService` com timeout, retries e fallback seguro.

---

## Stack Técnica
- **Node.js** + **Express** + **TypeScript** (ESM)
- **TypeORM** + **MySQL 8** (Docker)
- **Zod** (validação)
- **HG Brasil Weather** (integração)
- **ESLint + Prettier** (qualidade)
- **Swagger-UI** (docs) / Postman Collection

---

## Regras de Negócio

### Contato
- Atributos: `name`, `address`, `city`, `email`, `phones[]`.
- **Telefone**: 1..N por contato, **sem duplicatas** (comparação por número **normalizado**: somente dígitos).
- **Email válido** (validação e constraint de unicidade considerando soft delete).
- **Soft delete**: exclusão lógica (não listar em consultas).

### Listagem (GET /contacts)
- Paginação (`page`, `perPage`).
- Filtros: `q` (livre: nome/endereço/cidade/email/telefone), `name`, `address`, `email`, `phone`.
- **Nunca** incluir contatos soft-deletados.

### Exibir contato (GET /contacts/:id)
- Além do contato, a API consulta **HG Brasil Weather** pela `city`.
- Campo `climate`:
  - `{"status":"ok","temp_c", "condition","description","suggestion"}`
  - ou `{"status":"error","message"}` (fallback se falhar).
- **Sugestões**:
  - ≤ 18°: “Ofereça um chocolate quente ao seu contato...”
  - ≥ 30° e ensolarado: “Convide seu contato para ir à praia com esse calor!”
  - ≥ 30° e chuvoso/chuviscos: “Convide seu contato para tomar um sorvete”
  - 18°–30° & ensolarado: “Convide seu contato para fazer alguma atividade ao ar livre”
  - 18°–30° & chuvoso/chuviscos: “Convide seu contato para ver um filme”

---

## Estrutura de Pastas
```
src/
├─ app.ts
├─ server.ts
├─ shared/
│  ├─ errors/AppError.ts
│  └─ http/
│     ├─ validate.ts
│     └─ errorHandler.ts
├─ domain/
│  ├─ entities/Contact.ts
│  └─ repositories/IContactRepository.ts
├─ application/
│  └─ usecases/
│     ├─ CreateContactUseCase.ts
│     ├─ ListContactsUseCase.ts
│     ├─ GetContactUseCase.ts
│     ├─ UpdateContactUseCase.ts
│     └─ DeleteContactUseCase.ts
├─ infra/
│  ├─ db/typeorm/
│  │  ├─ data-source.ts
│  │  └─ entities/
│  │     ├─ ContactORM.ts
│  │     └─ PhoneNumberORM.ts
│  ├─ repositories/ContactRepository.ts
│  └─ services/WeatherService.ts
└─ presentation/
   ├─ dtos/ContactDTO.ts
   └─ routes/contact.routes.ts
```

---

## Modelo de Dados

**contacts**  
- `id` (uuid, PK)  
- `name` (varchar)  
- `address` (varchar)  
- `city` (varchar)  
- `email` (varchar, **unique entre registros não deletados**)  
- `createdAt`, `updatedAt`, `deletedAt` (soft delete)

**phones**  
- `id` (uuid, PK)  
- `number` (varchar, index)  
- `label` (varchar, opcional)  
- `primary` (boolean)  
- `contact_id` (FK → contacts)  
- **unique** `(contact_id, number)` (bloqueia telefone duplicado por contato)

---

## Erros & Tolerância a Falhas

**Formato padrão de erro**
```json
{
  "error": {
    "code": "VALIDATION_ERROR | NOT_FOUND | EMAIL_ALREADY_EXISTS | ...",
    "message": "Descrição do erro",
    "details": {}
  }
}
```

**Tolerância a falhas (clima)**
- Timeout, retries e fallback:
  - Se a HG Brasil falhar, a rota **ainda** retorna o contato com `climate: { "status":"error","message": "..." }`.

---

## Como Rodar Localmente

### 1) Requisitos
- Node.js 18+  
- Docker + Docker Compose  
- Porta **3306** livre (MySQL)

### 2) Variáveis de ambiente
Crie `.env` na raiz:
```
# App
PORT=3000
NODE_ENV=development

# DB
DB_HOST=localhost
DB_PORT=3306
DB_USER=app
DB_PASS=app
DB_NAME=contactsdb
DB_LOGGING=true
DB_SYNC=true  # dev: true; prod: false (usar migrações)

# Weather
HG_WEATHER_KEY=SEU_TOKEN_AQUI
```

### 3) Subir banco (Docker)
```bash
docker compose up -d
```
> Opcional: Adminer em `http://localhost:8080` (se incluso no `docker-compose.yml`).

### 4) Instalar dependências
```bash
npm install
```

### 5) Rodar em desenvolvimento
```bash
npm run dev
```
API em: `http://localhost:3000`

---

## Scripts NPM
```json
{
  "scripts": {
    "dev": "nodemon",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/server.js",
    "lint": "eslint . --ext .ts",
    "lint:fix": "eslint . --ext .ts --fix",
    "format": "prettier . --write"
  }
}
```

---

## Documentação da API

### Swagger (OpenAPI)
- Arquivo `openapi.yaml` na raiz.
- Servido em **`/docs`**:
  - `http://localhost:3000/docs`

> Para habilitar:  
> `npm i swagger-ui-express yaml @types/swagger-ui-express -D`  
> E no `app.ts`, carregue o YAML e monte `app.use("/docs", ...)`.

### Postman
- Importar `Contacts-API.postman_collection.json` (coleção com exemplos de chamadas).

---

## Exemplos de Requisições

**Criar contato**
```bash
curl -X POST http://localhost:3000/contacts \
  -H 'Content-Type: application/json' \
  -d '{
    "name":"Ana Clara",
    "address":"Rua X, 123",
    "city":"Vitória",
    "email":"ana@example.com",
    "phones":[
      {"number":"(27) 99999-0001", "primary":true},
      {"number":"(27) 3333-2222", "label":"casa"}
    ]
  }'
```

**Listar (filtros e paginação)**
```bash
curl "http://localhost:3000/contacts?q=ana&phone=9999&page=1&perPage=10"
```

**Obter por ID (com clima + sugestão)**
```bash
curl http://localhost:3000/contacts/<ID>
# "climate": { "status":"ok", "temp_c": 29, ... "suggestion":"..." }
# ou
# "climate": { "status":"error", "message":"..." }
```

**Atualizar**
```bash
curl -X PUT http://localhost:3000/contacts/<ID> \
  -H 'Content-Type: application/json' \
  -d '{ "name": "Ana C. (atualizada)" }'
```

**Excluir (soft delete)**
```bash
curl -X DELETE http://localhost:3000/contacts/<ID> -i
# 204 No Content
# não aparece mais na listagem
```

---

## Dicas / Troubleshooting

- **Decorators do TypeScript**  
  No `tsconfig.json`:
  ```json
  {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "useDefineForClassFields": false
  }
  ```
  E **importe** `reflect-metadata` cedo (em `server.ts`/`app.ts`/`data-source.ts`).

- **Imports internos**  
  Use **imports sem extensão**: `import { X } from "./caminho"` (não use `.js`).

- **DataSource não inicializado**  
  O repositório usa **lazy repo** (chama `initDb()` antes de operar). Não precisa inicializar manualmente.

- **Porta 3306 ocupada**  
  Pare outros MySQL/containers na porta, ou altere a porta do serviço no `docker-compose.yml`.

- **DB_SYNC em produção**  
  Em produção, **desligue** `DB_SYNC` e use **migrações** do TypeORM.

---

## Próximos Passos
- **Migrações TypeORM** (prod): gerar migrações, desligar `synchronize`.
- **Testes**: unitários (casos de uso) e integração (supertest) com mocks do Weather.
- **Observabilidade**: logs estruturados e métricas (p. ex. pino + prom-client).
- **Auth**: token/JWT, rate limit, CORS config conforme necessidade.
