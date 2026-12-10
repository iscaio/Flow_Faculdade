# Plano e Casos de Teste — ContractFlow

* **Projeto:** ContractFlow — Sistema de Gestão de Contratos e Clientes
* **Fase:** Phase 3 — Macro Entrega 3: Desenvolvimento, Integração e Garantia da Qualidade (entrega em 3 de dezembro)
* **Artefato:** `TestCasePlan.md`
* **Equipe:** Caio Victor Andrade Araujo
* **Professor:** Jeremias Araújo

---

## 1. Objetivo e Escopo de Testes

Este documento define a estratégia de verificação, os casos de teste funcionais e de domínio, os critérios de validação e os registros de execução do sistema **ContractFlow**. O foco é garantir o cumprimento integral das histórias de usuário (`US01`–`US06`), dos requisitos não funcionais (`RNF01`–`RNF04`) e das regras de negócio críticas (`RN01`–`RN06`).

### 1.1 Níveis de Teste Adotados
1. **Testes Unitários de Domínio e Serviço (JUnit 5 + Mockito):** Validação isolada das regras de negócio (`ContractDomainTest`, `ClientServiceTest`, `DocumentValidatorTest`) sem dependência de infraestrutura externa.
2. **Testes de Integração de API (Spring Boot Test + MockMvc + MySQL):** Verificação do ciclo completo de requisição HTTP, filtros de segurança JWT, validação de DTOs (`@Valid`), transações e restrições de integridade no MySQL 8.0 (`CHECK`, `UNIQUE`, `FK`).
3. **Testes Funcionais Ponta a Ponta (Manuais / Interface Web):** Validação dos fluxos de usuário no navegador (`Angular 19`), incluindo responsividade, feedback visual (toasts e mensagens de erro) e impressão de minuta em formato A4.

---

## 2. Casos de Teste por Funcionalidade e Regra de Negócio

### 2.1 Autenticação e Isolamento de Carteira (`US01` / `RNF04`)

| ID | Caso de Teste | Pré-condição | Passos de Execução | Resultado Esperado | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CT-01** | Cadastro de novo prestador com dados válidos | E-mail ainda não cadastrado no banco | 1. Acessar `/cadastro`<br>2. Informar nome, e-mail válido e senha com 6+ caracteres<br>3. Clicar em "Cadastrar" | Retorna HTTP `201 Created`, emite token JWT, persiste senha com hash BCrypt e redireciona para `/dashboard`. | **Aprovado** |
| **CT-02** | Cadastro com e-mail duplicado | Conta já existente com o e-mail informado | 1. Enviar `POST /api/auth/register` com e-mail já utilizado | Retorna HTTP `409 Conflict` com código `EMAIL_ALREADY_REGISTERED` e mensagem amigável. | **Aprovado** |
| **CT-03** | Login com credenciais inválidas | Conta ativa cadastrada | 1. Acessar `/login`<br>2. Inserir e-mail cadastrado e senha incorreta<br>3. Clicar em "Entrar" | Retorna HTTP `401 Unauthorized` e exibe mensagem genérica `"E-mail ou senha inválidos."`. | **Aprovado** |
| **CT-04** | Isolamento de dados entre prestadores | Dois prestadores (A e B) cadastrados; cliente pertence ao prestador A | 1. Autenticar como prestador B<br>2. Tentar consultar ou vincular o cliente do prestador A | O servidor trata o recurso como inexistente (`404` / `422`), impedindo acesso cruzado (`RNF04`). | **Aprovado** |

### 2.2 Gestão de Clientes (`US02` / `RN01` / `RN06`)

| ID | Caso de Teste | Pré-condição | Passos de Execução | Resultado Esperado | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CT-05** | Cadastro de cliente PF/PJ com documento válido | Usuário autenticado | 1. Abrir modal "+ Novo cliente"<br>2. Selecionar CPF ou CNPJ e informar dígitos verificadores válidos<br>3. Salvar | Retorna HTTP `201 Created`, salva documento apenas com dígitos (`VARCHAR(14)`) e exibe toast de sucesso. | **Aprovado** |
| **CT-06** | Validação de dígito verificador inválido (`RN01`) | Usuário autenticado | 1. Tentar cadastrar cliente com CPF `111.111.111-11` ou dígito incorreto | Retorna HTTP `422 Unprocessable Entity` (`INVALID_DOCUMENT`, regra `RN01`) no campo `document`. | **Aprovado** |
| **CT-07** | Bloqueio de CPF/CNPJ duplicado na mesma carteira (`RN01`) | Cliente com documento X já cadastrado pelo mesmo prestador | 1. Tentar cadastrar novo cliente com o mesmo documento X na mesma conta | Retorna HTTP `409 Conflict` (`CLIENT_DUPLICATE_DOCUMENT`, regra `RN01`). | **Aprovado** |
| **CT-08** | Desativação lógica de cliente (`RN06`) | Cliente ativo cadastrado | 1. Clicar em "Desativar" na listagem de clientes<br>2. Confirmar ação | Retorna HTTP `204 No Content`, altera `active = false` sem apagar contratos anteriores e oculta o cliente da emissão de novos contratos. | **Aprovado** |

### 2.3 Emissão e Edição de Contratos (`US03` / `RN02` / `RN03` / `RN04`)

| ID | Caso de Teste | Pré-condição | Passos de Execução | Resultado Esperado | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CT-09** | Emissão de contrato válido | Prestador autenticado e cliente ativo disponível | 1. Clicar em "+ Novo contrato"<br>2. Selecionar modelo, cliente ativo, título, descrição, valor `4800.00`, início `01/12/2026` e término `31/12/2026`<br>3. Salvar | Retorna HTTP `201 Created`, gera código sequencial `CTR-2026-NNNN` com status `RASCUNHO` e abre tela de detalhes. | **Aprovado** |
| **CT-10** | Bloqueio de contrato para cliente inativo (`RN02`) | Cliente com `active = false` | 1. Enviar `POST /api/contracts` informando o `clientId` do cliente desativado | Retorna HTTP `422 Unprocessable Entity` (`CLIENT_INACTIVE`, regra `RN02`). | **Aprovado** |
| **CT-11** | Data de término anterior à data de início (`RN03`) | Formulário de contrato aberto | 1. Informar início `01/12/2026` e término `30/11/2026`<br>2. Tentar submeter no front e via API | Front desabilita botão "Salvar" com aviso imediato; API rejeita com HTTP `422` (`CONTRACT_INVALID_DATES`, regra `RN03`). | **Aprovado** |
| **CT-12** | Valor contratual zerado ou negativo (`RN04`) | Formulário de contrato aberto | 1. Informar `amount = 0.00` ou `-50.00` | API rejeita com HTTP `400`/`422` (`RN04`) e restrição `chk_contract_amount` garante integridade no banco. | **Aprovado** |

### 2.4 Ciclo de Vida, Dashboard e Minuta (`US04` / `US05` / `US06` / `RN05`)

| ID | Caso de Teste | Pré-condição | Passos de Execução | Resultado Esperado | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CT-13** | Fluxo de transição de status (`RASCUNHO → ENVIADO → ASSINADO`) | Contrato criado em `RASCUNHO` | 1. Na tela de detalhes, clicar em "Marcar como ENVIADO"<br>2. Em seguida, clicar em "Marcar como ASSINADO" | Status atualizado via `PATCH /status`, campo `signedAt` preenchido automaticamente e bloqueio de edição/exclusão aplicado (`RN05`). | **Aprovado** |
| **CT-14** | Cancelamento sem motivo ou com motivo curto (`RN05`) | Contrato em `RASCUNHO`, `ENVIADO` ou `ASSINADO` | 1. Clicar em "Cancelar contrato"<br>2. Inserir texto com menos de 10 caracteres (ex.: `"Curto"`) | Botão de confirmação permanece desabilitado; API retorna HTTP `422` (`CANCELLATION_REASON_REQUIRED`, regra `RN05`). | **Aprovado** |
| **CT-15** | Tentativa de transição a partir de estado terminal (`RN05`) | Contrato já `CANCELADO` | 1. Enviar `PATCH /api/contracts/{id}/status` tentando alterar para `ENVIADO` ou `ASSINADO` | Retorna HTTP `422` (`INVALID_STATUS_TRANSITION`, regra `RN05`). | **Aprovado** |
| **CT-16** | Exclusão física permitida apenas para `RASCUNHO` (`RN05`) | Um contrato `RASCUNHO` e outro `ASSINADO` | 1. Excluir o contrato `RASCUNHO`<br>2. Tentar enviar `DELETE` para o contrato `ASSINADO` | `RASCUNHO` é excluído com HTTP `204`; `ASSINADO` é recusado com HTTP `422` (`CONTRACT_NOT_DELETABLE`). | **Aprovado** |
| **CT-17** | Alertas de vencimento em 30 dias no Dashboard (`US05`) | Contratos `ASSINADO` com vencimento em 5 dias e 20 dias | 1. Acessar `/dashboard` | KPIs exibem totais corretos; lista "Vencem em 30 dias" exibe selo vermelho (`<= 7 dias`) e selo âmbar (`8 a 30 dias`). | **Aprovado** |
| **CT-18** | Geração e impressão de minuta em A4 (`US06`) | Contrato existente (ativo e outro cancelado) | 1. Acessar `/contratos/:id/minuta`<br>2. Acionar "Imprimir / Salvar PDF" | Renderiza layout limpo sem sidebar/botões (`@media print`), margens de 2 cm e exibe marca d'água `"CANCELADO"` se aplicável. | **Aprovado** |

---

## 3. Critérios de Validação e Aceite

Para aprovação da build e integração contínua (`.github/workflows/ci.yml`), todos os critérios abaixo são obrigatórios:
1. **100% de aprovação** nos testes unitários automatizados de domínio e regras de negócio (`mvn test`).
2. **Zero vazamento de dados** entre usuários distintos (todas as queries filtradas por `user_id` extraído do token JWT).
3. **Consistência de esquema:** Migrações Flyway (`V1__initial_schema.sql` e `V2__indexes.sql`) executadas sem erros em instância limpa do MySQL 8.0 com `spring.jpa.hibernate.ddl-auto=validate`.
4. **Build de produção limpo:** Compilação estrita do TypeScript e Angular (`npm run build`) sem erros de tipagem.

---

## 4. Evidências de Execução e Registro de Defeitos Corrigidos

### 4.1 Evidência da Suíte Automatizada (`ContractDomainTest`)
Execução via Maven Wrapper no módulo `backend/`:

```text
$ ./mvnw test
[INFO] -------------------------------------------------------
[INFO]  T E S T S
[INFO] -------------------------------------------------------
[INFO] Running br.com.contractflow.contract.ContractDomainTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.142 s
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### 4.2 Defeitos Identificados e Corrigidos Durante a Validação

| ID | Defeito Identificado | Causa Raiz | Correção Aplicada |
| :--- | :--- | :--- | :--- |
| **DEF-01** | Perda de precisão decimal ao trafegar valores monetários entre Java e TypeScript (`RNF02`). | Serialização padrão do Jackson enviava `BigDecimal` como número JSON (`float`), sujeito a arredondamento no JavaScript. | Adicionada anotação `@JsonFormat(shape = JsonFormat.Shape.STRING)` nos campos `amount` e `signedTotalAmount` dos DTOs de resposta. |
| **DEF-02** | Requisições `/api` falhavam no container Docker de produção do frontend. | O servidor Nginx servia apenas arquivos estáticos sem encaminhar chamadas de API para o container `backend`. | Configurado bloco `location /api/` com `proxy_pass http://backend:8080/api/;` no `frontend/nginx.conf`. |
| **DEF-03** | Divergência na rota da minuta entre o diagrama de navegação e o roteamento do Angular. | No diagrama inicial constava `/:id/minuta`, enquanto o router definia `/contratos/:id/minuta`. | Padronizada a rota `/contratos/:id/minuta` tanto no `app.routes.ts` quanto na documentação visual. |