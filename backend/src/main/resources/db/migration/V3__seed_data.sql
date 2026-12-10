-- Migration V3: Dados iniciais para testes (Admin e Prestador Padrão)
-- Senha padrão para ambas as contas: password

INSERT INTO users (name, email, password_hash, active)
VALUES
    ('Administrador ContractFlow', 'admin@contractflow.com', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', TRUE),
    ('Caio Victor Prestador', 'caio@contractflow.com', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', TRUE);

-- Clientes iniciais vinculados ao usuário Caio Victor (id = 2)
INSERT INTO clients (user_id, name, document_type, document, email, phone, address, active)
VALUES
    (2, 'Studio Lume Ltda', 'CNPJ', '11222333000181', 'contato@studiolume.com.br', '(83) 99999-1111', 'Av. Epitácio Pessoa, 1200, Campina Grande - PB', TRUE),
    (2, 'Ana Beatriz Souza', 'CPF', '52998224725', 'ana.souza@email.com', '(83) 98888-2222', 'Rua Maciel Pinheiro, 340, Campina Grande - PB', TRUE);

-- Contratos iniciais de exemplo para visualização imediata no Painel
INSERT INTO contracts (code, user_id, client_id, template_code, title, service_description, amount, start_date, end_date, payment_terms, status, signed_at)
VALUES
    ('CTR-2026-0001', 2, 1, 'PRESTACAO_SERVICO', 'Desenvolvimento de Site Institucional', 'Criação de portal institucional responsivo com painel administrativo.', 4800.00, '2026-11-01', '2026-12-28', '50% na assinatura e 50% na entrega final', 'ASSINADO', '2026-11-02 10:30:00'),
    ('CTR-2026-0002', 2, 2, 'CONSULTORIA_MENSAL', 'Consultoria em Arquitetura de Software', 'Acompanhamento técnico semanal e revisão de código.', 2500.00, '2026-12-01', '2027-02-28', 'Pagamento mensal todo dia 10', 'ENVIADO', NULL),
    ('CTR-2026-0003', 2, 1, 'DESENVOLVIMENTO_PROJETO', 'Manutenção Evolutiva Fase 2', 'Implementação de novos módulos e integração de APIs.', 3200.00, '2026-12-10', '2027-03-10', 'Parcela única na conclusão', 'RASCUNHO', NULL);