import json, statistics as st
ev = {e: json.load(open(f'/root/eval_{e}/resultado.json')) for e in 'abc'}
sev = {}
for e,d in ev.items():
    for r in d['rodadas']:
        for p in r['problemas']: sev[p['id']] = (p['gravidade'], p['heuristica'])
# U: (descrição curta, heurística, autor P, autor grav, ids inicial, ids final, situação final)
U = [
 ('U1','"Esqueci minha senha" sem ação; sem recuperação de acesso','H3','P2',3,['A-I1','B-I1','C-I1'],[],'corrigido'),
 ('U2','Cadastro: senhas divergentes só detectadas ao finalizar a etapa 2, com dados apagados','H5','',None,['A-I2','B-I13','C-I2'],['A-F1','B-F11','C-F1'],'persiste'),
 ('U3','Campos apagados após erro (nova glicose sem contexto, código de vínculo inválido)','H9','',None,['C-I3'],['C-F2'],'persiste'),
 ('U4','Regras dos campos não informadas antes (senha mínima, faixa de glicose)','H5','',None,['A-I3','C-I4','C-I19'],['A-F2','C-F3','C-F16'],'persiste'),
 ('U5','Botões de ação e barra de navegação só com ícones, sem rótulo','H6','P6',2,['A-I4','B-I2','C-I5'],['A-F3','B-F1','C-F4'],'persiste'),
 ('U6','Sem confirmação após salvar (glicose, refeição, perfil, limites)','H1','P9',1,['A-I5','B-I9','C-I14'],['A-F4','B-F7','C-F11'],'parcial'),
 ('U7','Sugestão de refeição após medição em jejum','H2','P3',2,['A-I6','C-I13'],[],'corrigido'),
 ('U8','Registros sem edição nem exclusão','H3','P1',3,['A-I7','B-I10','C-I12'],['A-F17','B-F8','C-F10'],'parcial'),
 ('U9','Card de HbA1c: mensagem e cor de sucesso para HbA1c baixa com hipoglicemias','H2','P7+P8',1,['A-I8','B-I7','C-I8'],['A-F5','B-F5','C-F6'],'parcial'),
 ('U10','Gráfico: escala fixa, sem faixa-alvo, sem unidade e sem legenda','H1','P4',2,['A-I9','B-I5','C-I10'],['A-F6','B-F3','C-F8'],'parcial'),
 ('U11','Rótulos do eixo Y cortados','H8','P10',1,['A-I10','B-I4'],[],'corrigido'),
 ('U12','Barra de navegação flutuante cobre conteúdo','H8','',None,['A-I11','B-I3','C-I6'],['A-F7','B-F2','C-F5'],'persiste'),
 ('U13','Abas do perfil abaixo do formulário, aba ativa esmaecida, limites escondidos','H4','',None,['A-I12','B-I14','C-I20'],['A-F8','B-F12','C-F17'],'persiste'),
 ('U14','"Revogar vínculo" (ação destrutiva) em botão verde','H4','',None,['A-I13','B-I15','C-I21'],['A-F9','B-F13','C-F18'],'persiste'),
 ('U15','Chat só pelo Perfil; sem indicador de mensagens novas','H7','P5',2,['A-I14','B-I17','C-I23'],['B-F15','C-F20'],'parcial'),
 ('U16','Nova refeição: horário vazio sem "Agora", rótulo ambíguo, carboidratos obrigatório','H4','',None,['A-I15','B-I12','B-I11','C-I17'],['A-F10','B-F10','B-F9','C-F14'],'persiste'),
 ('U17','Falta ajuda para termos (contextos, carboidratos, HbA1c, limites)','H10','P11',1,['B-I24','C-I18'],['B-F24','C-F15'],'parcial'),
 ('U18','Convenções fora do padrão brasileiro e textos em inglês (ponto decimal, "Login", "Close", arquivo do PDF)','H4','',None,['A-I16','B-I25','C-I9'],['A-F11','B-F22','C-F7'],'persiste'),
 ('U19','Tratamento duplicado "Dr(a). Dra."','H8','',None,['B-I16','C-I22'],['B-F14','C-F19'],'persiste'),
 ('U20','Relatório: sem "3 meses", sem datas do período, sem resumo','H7','',None,['A-I17','B-I18','C-I24'],['A-F12','B-F16','C-F21'],'persiste'),
 ('U21','Painel do médico: cards sem última medição, sem ordenação por risco nem busca','H7','',None,['A-I18','B-I19','C-I25'],['A-F13','B-F17','C-F22'],'persiste'),
 ('U22','Código de convite sem copiar/compartilhar e sem validade','H7','',None,['A-I19','B-I22','C-I26'],['A-F14','B-F20','C-F23'],'persiste'),
 ('U23','Só histórico recente (~10 itens), sem histórico completo nem filtros','H7','',None,['A-I20','B-I20','C-I27'],['A-F15','B-F18','C-F24'],'persiste'),
 ('U24','Anotações clínicas sem edição nem exclusão','H3','',None,['A-I21','B-I21'],['A-F16','B-F19'],'persiste'),
 ('U25','Contraste insuficiente de textos e botões','H8','',None,['A-I22','B-I23','C-I7'],[],'corrigido'),
 ('U26','Gráfico vazio sem mensagem para conta nova','H1','',None,['A-I23','B-I6','C-I11'],['A-F18','B-F4','C-F9'],'persiste'),
 ('U27','Sem alerta ao registrar valor fora dos limites; notificações sem hipo/hiper','H1','',None,['B-I8','C-I15','C-I28'],['B-F6','C-F12','C-F25'],'persiste'),
 ('U28','Hipo e hiperglicemia com a mesma cor, sem legenda','H4','',None,['B-I28','C-I16'],['B-F25','C-F13'],'persiste'),
 ('U29','Alvos de toque pequenos','H5','',None,['B-I27'],['B-F21'],'persiste'),
 ('U30','Tipografia diferente nos modais','H4','',None,['B-I26'],['B-F23'],'persiste'),
 ('U31','Redefinir senha: campos apagados após erro (tela nova)','H9','',None,[],['A-F19','B-F26'],'novo'),
 ('U32','Gráfico "Dia": eixo de tempo categórico e linha suavizada entre medições','H2','',None,[],['C-F26'],'novo'),
 ('U33','Chat aberto pela barra mostra "← Perfil" como origem','H4','',None,[],['C-F27'],'novo'),
]
def cons(ids):
    # gravidade por avaliador = maior entre os ids dele; consolidada = média entre avaliadores, arredondada
    per = {}
    for i in ids:
        per[i[0]] = max(per.get(i[0],0), sev[i][0])
    if not per: return None, per
    return round(st.mean(per.values())+1e-9), per
# checagem: todos os ids usados
used = set(i for u in U for i in u[5]+u[6])
missing = [k for k in sev if k not in used]
print('ids não mapeados:', missing)
rows=[]
for u in U:
    gi, pi = cons(u[5]); gf, pf = cons(u[6])
    rows.append(dict(id=u[0],desc=u[1],heur=u[2],autor=u[3],gautor=u[4],gi=gi,pi=pi,gf=gf,pf=pf,sit=u[7]))
json.dump(rows, open('/home/claude/sprint2/consolidado.json','w'), ensure_ascii=False, indent=1)
for r in rows:
    print(r['id'], r['heur'], 'autor', r['autor'] or '-', r['gautor'], '| ini', r['gi'], ''.join(f"{k}{v}" for k,v in r['pi'].items()), '| fin', r['gf'], ''.join(f"{k}{v}" for k,v in r['pf'].items()), '|', r['sit'])
from collections import Counter
for v,key in (('inicial','gi'),('final','gf')):
    c = Counter(r[key] for r in rows if r[key] is not None)
    print(v, 'total', sum(c.values()), dict(sorted(c.items())))
