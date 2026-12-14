# Modelagem do Sistema Vitta

Diagramas usados no TCC (seção 3.3), gerados a partir do código deste repositório:

| Arquivo | Diagrama | Fonte |
|---|---|---|
| `er.png` | Modelo entidade-relacionamento (tabelas reais do `prisma/schema.prisma`) | `er.mmd` (Mermaid) |
| `seq.png` | Sequência: registrar glicose e indicador de risco no painel do médico | `seq.mmd` (Mermaid) |
| `atividades.png` | Atividades: vínculo paciente–médico por código de convite | `atividades.dot` (Graphviz) |
| `implantacao.png` | Implantação | `implantacao.dot` (Graphviz) |

Regerar: `mmdc -i er.mmd -o er.png -c cfg.json -s 3 -b white` e `dot -Tpng atividades.dot -o atividades.png`.
