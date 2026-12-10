# Guia de Inicialização do ContractFlow

Este guia mostra passo a passo como ligar o sistema completo na sua máquina de forma simples. Toda a documentação técnica e os diagramas do sistema estão organizados na pasta `docs/`.

## Opção 1: Subir tudo com o Docker (Recomendado)

Com o Docker instalado e aberto no seu computador, você não precisa instalar Java, Node ou MySQL manualmente. O Docker cria o banco de dados, compila o backend e sobe a tela do frontend automaticamente.

1. Abra o terminal na pasta principal do projeto (onde está o arquivo `docker-compose.yml`).

2. Execute o comando abaixo:

```
docker compose up --build

```

3. Aguarde alguns minutos na primeira execução enquanto as imagens são baixadas e compiladas.

4. Quando o terminal estabilizar, abra o navegador nos endereços abaixo:

* **Sistema Web (Frontend):** http://localhost:4200

* **Documentação da API (Swagger):** http://localhost:8080/swagger-ui.html

Para desligar o sistema depois de usar, pressione `Ctrl + C` no terminal e rode:

```
docker compose down

```

## Opção 2: Rodar em modo desenvolvimento (Banco no Docker, Back e Front locais)

Caso queira alterar o código e testar rapidamente:

1. **Ligue apenas o banco de dados MySQL:**

```
docker compose up -d mysql

```

2. **Ligue o Backend (Java 21 + Maven):**
   Em um terminal, entre na pasta `backend` e inicie a aplicação:

```
cd backend
mvn spring-boot:run

```

3. **Ligue o Frontend (Angular 19):**
   Em outro terminal, entre na pasta `frontend`, instale os pacotes e inicie o servidor:

```
cd frontend
npm install
npm start

```

4. Acesse http://localhost:4200 no navegador, entre com uma das contas prontas descritas no `README.md` ou crie sua conta na tela inicial.