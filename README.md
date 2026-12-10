# ContractFlow

O **ContractFlow** é um sistema web desenvolvido para prestadores de serviço organizarem sua carteira de clientes, emitirem contratos padronizados e acompanharem prazos de vencimento de forma simples e centralizada.

Toda a documentação técnica do projeto, incluindo diagramas de arquitetura, modelagem de dados, protótipos de interface, plano de testes, manual do usuário e relatório de utilização de IA, está disponível neste repositório e na pasta `docs/`.

---

## Links de Acesso

* **Aplicação Web (Frontend):** http://localhost:4200 *(substituir pela URL pública após o deploy)*
* **Documentação Interativa da API (Swagger UI):** http://localhost:8080/swagger-ui.html

---

## Contas Prontas para Avaliação

Ao iniciar o banco de dados, a migração automática do Flyway (`V3__seed_data.sql`) cria duas contas prontas para uso imediato:

| Perfil | E-mail de Acesso | Senha | Conteúdo Inicial |
| :--- | :--- | :--- | :--- |
| **Prestador Padrão** | `caio@contractflow.com` | `password` | 2 clientes ativos e 3 contratos em diferentes status (Assinado, Enviado e Rascunho) |
| **Administrador** | `admin@contractflow.com` | `password` | Conta administrativa limpa para testes gerais |

---

## Stack Tecnológica

* **Backend:** Java 21, Spring Boot 3.4 (Web, Data JPA, Security, Validation), JWT (JJWT) e Springdoc OpenAPI.
* **Banco de Dados:** MySQL 8.0 (InnoDB, `utf8mb4`) com migrações versionadas pelo Flyway (`V1`, `V2` e `V3`).
* **Frontend:** Angular 19 (componentes standalone e signals) e Tailwind CSS 3.4.
* **Infraestrutura:** Docker e Docker Compose com Nginx atuando como servidor estático e proxy reverso para `/api`.

---

## Instalação, Configuração e Execução

### Opção 1: Execução Completa via Docker (Recomendado)

1. Certifique-se de ter o **Docker** e o **Docker Compose** instalados.
2. Clone o repositório e acesse a pasta do projeto:
   ```bash
   git clone https://github.com/iscaio/Flow_Faculdade.git
   cd Flow_Faculdade
   ```
3. Suba todos os serviços (MySQL, Backend e Frontend):
   ```bash
   docker compose up --build
   ```
4. Acesse http://localhost:4200 no navegador.

### Opção 2: Execução Local em Modo Desenvolvimento

1. **Banco de Dados MySQL:**
   ```bash
   docker compose up -d mysql
   ```
2. **Backend (Java 21 + Maven):**
   ```bash
   cd backend
   mvn test
   mvn spring-boot:run
   ```
3. **Frontend (Angular 19):**
   ```bash
   cd frontend
   npm install
   npm start
   ```

---

## Variáveis de Ambiente

Os valores padrão já vêm configurados no `docker-compose.yml` e no `application.yml`, podendo ser sobrescritos em ambiente de produção:

| Variável | Descrição | Valor Padrão |
| :--- | :--- | :--- |
| `DB_URL` | String de conexão JDBC com o MySQL | `jdbc:mysql://localhost:3307/contractflow...` |
| `DB_USERNAME` | Usuário do banco de dados | `contractflow_user` |
| `DB_PASSWORD` | Senha do banco de dados | `contractflow_pass` |
| `JWT_SECRET` | Chave secreta Base64 para assinatura dos tokens JWT | Chave padrão configurada para dev |
| `CORS_ORIGINS` | Origens permitidas para requisições do frontend | `http://localhost:4200,http://localhost` |

---

## Manutenção e Operação

* **Visualizar logs em tempo real:**
  ```bash
  docker compose logs -f backend
  ```
* **Reiniciar os serviços sem perder dados:**
  ```bash
  docker compose restart
  ```
* **Resetar completamente o banco de dados (reaplicar migrations e seed):**
  ```bash
  docker compose down -v
  docker compose up --build
  ```
* **Realizar backup lógico do banco MySQL:**
  ```bash
  docker exec contractflow-mysql mysqldump -u contractflow_user -pcontractflow_pass contractflow > backup_contractflow.sql
  ```