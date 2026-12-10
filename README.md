# ContractFlow

O **ContractFlow** é um sistema web desenvolvido para prestadores de serviço organizarem sua carteira de clientes, emitirem contratos padronizados e acompanharem prazos de vencimento de forma simples e centralizada.

Toda a documentação técnica do projeto, incluindo os diagramas de arquitetura, modelagem de dados, protótipos de interface, plano de testes e registro de utilização da Inteligência Artificial, está organizada na pasta `docs/`.

## Contas Prontas para Uso

Ao iniciar o banco de dados, a migração automática do Flyway (`V3__seed_data.sql`) cria duas contas prontas para você testar o sistema imediatamente sem precisar cadastrar tudo do zero:

| Perfil | E-mail de Acesso | Senha | O que já vem cadastrado |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@contractflow.com` | `password` | Conta administrativa limpa para testes gerais |
| **Prestador Padrão** | `caio@contractflow.com` | `password` | 2 clientes ativos e 3 contratos em diferentes status (Assinado, Enviado e Rascunho) |

Caso prefira criar uma nova conta isolada, basta clicar em **Criar conta** na tela inicial de login.

## Guia Rápido de Uso

1. **Acesso ao Sistema:** Entre com uma das contas acima na tela de login (`http://localhost:4200`).
2. **Painel (Dashboard):** Logo após entrar, visualize o total financeiro de contratos assinados, a contagem por situação e os alertas de contratos que vencem nos próximos 30 dias.
3. **Clientes:** No menu **Clientes**, cadastre novos contratantes informando CPF ou CNPJ válido. Caso um cliente não faça mais parte da carteira, utilize a opção **Desativar** para preservá-lo no histórico sem apagar seus contratos antigos.
4. **Contratos:** No menu **Contratos**, clique em **+ Novo contrato**, escolha um cliente ativo, preencha o valor, a descrição do serviço e as datas de início e término. O sistema gera automaticamente o código anual no formato `CTR-2026-0001`.
5. **Ciclo de Vida:** Abra os detalhes de um contrato para avançar seu status de **Rascunho** para **Enviado** e depois para **Assinado**. Caso precise encerrar antes do prazo, clique em **Cancelar contrato** e informe uma justificativa com pelo menos 10 caracteres.
6. **Impressão da Minuta:** Na tela de detalhes do contrato, clique em **Gerar minuta A4** e depois em **Imprimir / Salvar PDF** para gerar o documento formatado pelo próprio navegador.

## Como Executar na Máquina

O passo a passo detalhado com os comandos para subir o Docker, o banco MySQL, o backend em Java 21 e o frontend em Angular 19 está disponível no arquivo `LEIA_ME.md` na raiz do projeto.