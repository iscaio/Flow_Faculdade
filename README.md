# ContractFlow

O **ContractFlow** é um sistema web criado para prestadores de serviço organizarem seus clientes, emitirem contratos padronizados e acompanharem prazos de vencimento em um só lugar.

## O que o sistema faz

* **Autenticação e Carteira Isolada:** Cada prestador cria sua conta e enxerga apenas os seus próprios clientes e contratos.
* **Gestão de Clientes:** Cadastro de pessoas físicas (CPF) e jurídicas (CNPJ) com validação de documento, prevenção de duplicidade e opção de desativar sem apagar contratos antigos.
* **Ciclo de Vida de Contratos:** Criação de contratos a partir de modelos, geração automática de código anual (`CTR-2026-0001`), envio, assinatura e cancelamento com motivo obrigatório.
* **Painel de Controle (Dashboard):** Resumo financeiro dos contratos assinados, contagem por situação e alerta automático para contratos que vencem nos próximos 30 dias.
* **Impressão de Minuta:** Geração de documento formatado em folha A4 pronto para imprimir ou salvar em PDF pelo navegador.

## Organização das Pastas

* `backend/`: API REST construída em Java 21 com Spring Boot 3.4, segurança via token JWT e versionamento de banco com Flyway.
* `frontend/`: Interface web responsiva construída em Angular 19 e estilizada com Tailwind CSS.
* `docs/`: Pasta onde ficam guardados todos os documentos do projeto (arquitetura, diagramas, modelo de dados, protótipos e registros de entrega).
* `docker-compose.yml`: Arquivo que conecta e inicia o banco MySQL 8.0, o servidor backend e o servidor web Nginx do frontend.
* `LEIA_ME.md`: Passo a passo prático com os comandos para rodar o projeto na sua máquina.
* `TestCasePlan.md`: Plano de testes e cenários validados no sistema.
* `Registro_de_Utilizacao_da_IA.pdf`: Relatório com os prompts utilizados e revisões feitas durante o desenvolvimento.