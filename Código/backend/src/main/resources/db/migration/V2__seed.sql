-- CreditVision — Dados iniciais (seed)
-- Senhas: bcrypt hash de "Creditvision@2026"

INSERT INTO tb_usuario (id, nome, email, senha_hash, perfil, ativo) VALUES
('b1000000-0000-0000-0000-000000000001', 'Carlos Mendes',  'carlos.mendes@creditvision.com.br',
 '$2a$12$2hWA2JGjw9Y5j6yTJbE3R.S0UL3QwJpKe7JZeL3DMDMnVIPvMTnOm', 'ADMIN',    TRUE),
('b1000000-0000-0000-0000-000000000002', 'Ana Vaz',        'ana.vaz@creditvision.com.br',
 '$2a$12$2hWA2JGjw9Y5j6yTJbE3R.S0UL3QwJpKe7JZeL3DMDMnVIPvMTnOm', 'ANALISTA', TRUE),
('b1000000-0000-0000-0000-000000000003', 'Pedro Lima',     'pedro.lima@creditvision.com.br',
 '$2a$12$2hWA2JGjw9Y5j6yTJbE3R.S0UL3QwJpKe7JZeL3DMDMnVIPvMTnOm', 'CONSULTA', TRUE),
('b1000000-0000-0000-0000-000000000004', 'Marcos Bernardes','marcos.bernardes@creditvision.com.br',
 '$2a$12$2hWA2JGjw9Y5j6yTJbE3R.S0UL3QwJpKe7JZeL3DMDMnVIPvMTnOm', 'ANALISTA', FALSE);

-- Consultas de exemplo para histórico
INSERT INTO tb_consulta_score (protocolo, documento_hash, documento_mask, tipo_documento, score, faixa, recomendacao, from_cache, finalidade, usuario_id, created_at) VALUES
('PROT-DEMO-001', 'abc123hash', '529.***.***-25', 'CPF', 742, 'BOM',       'Risco baixo. Crédito recomendado.', FALSE, 'CONCESSAO_CREDITO', 'b1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '2 hours'),
('PROT-DEMO-002', 'def456hash', '111.***.***-98', 'CPF', 856, 'EXCELENTE', 'Crédito aprovado sem restrições.',  FALSE, 'CONCESSAO_CREDITO', 'b1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '4 hours'),
('PROT-DEMO-003', 'ghi789hash', '019.***.***-72', 'CPF', 512, 'REGULAR',   'Risco moderado. Solicite garantias.', FALSE, 'MONITORAMENTO',   'b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '1 day'),
('PROT-DEMO-004', 'jkl012hash', '987.***.***-00', 'CPF', 380, 'MUITO_RUIM','Crédito negado. Restrições significativas.', FALSE, 'ANALISE_RISCO', 'b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days');

-- Monitoramentos de exemplo
INSERT INTO tb_monitoramento (documento_hash, documento_mask, tipo_documento, threshold, email_alerta, status, ultimo_score, usuario_id) VALUES
('abc123hash', '529.***.***-25', 'CPF',  600, 'ana.vaz@creditvision.com.br',    'MONITORANDO', 742,  'b1000000-0000-0000-0000-000000000002'),
('ghi789hash', '019.***.***-72', 'CPF',  600, 'carlos.mendes@creditvision.com.br','EM_ALERTA', 512, 'b1000000-0000-0000-0000-000000000001');
