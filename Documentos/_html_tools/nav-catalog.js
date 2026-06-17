'use strict';

/** Catálogo de documentos do Índice Geral — usado no portal HTML e na Engenharia Reversa */
module.exports = {
  groups: [
    {
      label: 'ÉPICO / FEATURES',
      items: [
        { file: 'EPIC_01_CreditVision_Consulta_Score_v1.0.html', label: 'Épico 01 — Consulta Score', icon: '🗺️' },
        { file: 'FEATURE_CV-F01_Consulta_Score_API.html', label: 'F01 · Consulta Score API', icon: '⚡' },
        { file: 'FEATURE_CV-F02_Painel_Analitico.html', label: 'F02 · Painel Analítico', icon: '⚡' },
        { file: 'FEATURE_CV-F03_Alertas_Monitoramento.html', label: 'F03 · Alertas', icon: '⚡' },
      ],
    },
    {
      label: 'USER STORY BACKEND',
      items: [
        { file: 'US_Backend_CV-F01-US-BE-01_Consulta_Score.html', label: 'BE01 · Consulta Score', icon: '⚙️' },
        { file: 'US_Backend_CV-F01-US-BE-02_Autenticacao.html', label: 'BE02 · Autenticação', icon: '⚙️' },
        { file: 'US_Backend_CV-F02-US-BE-01_Historico_Consultas.html', label: 'BE03 · Histórico', icon: '⚙️' },
        { file: 'US_Backend_CV-F02-US-BE-02_Gestao_Perfis.html', label: 'BE04 · Gestão Perfis', icon: '⚙️' },
        { file: 'US_Backend_CV-F03-US-BE-01_Monitoramentos_Job.html', label: 'BE05 · Monitoramento', icon: '⚙️' },
      ],
    },
    {
      label: 'USER STORY FRONTEND',
      items: [
        { file: 'US_Frontend_CV-F01-US-FE-01_Formulario_Consulta.html', label: 'FE01 · Formulário', icon: '🖥️' },
        { file: 'US_Frontend_CV-F01-US-FE-02_Exibicao_Resultado.html', label: 'FE02 · Resultado', icon: '🖥️' },
        { file: 'US_Frontend_CV-F02-US-FE-01_Login_Autenticacao.html', label: 'FE03 · Login', icon: '🖥️' },
        { file: 'US_Frontend_CV-F02-US-FE-02_Painel_Score.html', label: 'FE04 · Painel Score', icon: '🖥️' },
        { file: 'US_Frontend_CV-F02-US-FE-03_Historico_Filtros.html', label: 'FE05 · Histórico', icon: '🖥️' },
        { file: 'US_Frontend_CV-F03-US-FE-01_Gestao_Monitoramentos.html', label: 'FE06 · Monitoramentos', icon: '🖥️' },
      ],
    },
    {
      label: 'QUALIDADE & DADOS',
      items: [
        { file: 'DATAFORGE_CreditVision_Massa_SQL.html', label: 'DataForge · SQL', icon: '🗄️' },
        { file: 'GHERKIN_CreditVision_Cenarios_BDD.html', label: 'Gherkin · BDD', icon: '🧪' },
        { file: 'EVIDENCIAS_TESTES_CreditVision.html', label: 'Evidências de Testes', icon: '📸' },
      ],
    },
    {
      label: 'REFERÊNCIA VISUAL',
      items: [
        { file: 'index.html', hash: 'visualizador-dependencias', label: 'Visualizador de Dependências', icon: '🔗' },
      ],
    },
  ],
};
