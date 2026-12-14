import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Ellipse, Rectangle
fig, ax = plt.subplots(figsize=(15.5, 9.6), dpi=200)
ax.set_xlim(0, 15.5); ax.set_ylim(-0.3, 9.4); ax.axis("off")
blue = "#1F4E79"
ax.add_patch(Rectangle((2.9, -0.1), 9.7, 9.35, fill=False, ec=blue, lw=1.6))
ax.text(7.75, 8.9, "Sistema Vitta", ha="center", va="center", fontsize=15, fontweight="bold", color=blue)
def actor(x, y, name):
    ax.add_patch(plt.Circle((x, y + 0.75), 0.22, fill=False, lw=1.8, ec="black"))
    ax.plot([x, x], [y + 0.53, y - 0.1], c="black", lw=1.8)
    ax.plot([x - 0.4, x + 0.4], [y + 0.3, y + 0.3], c="black", lw=1.8)
    ax.plot([x, x - 0.35], [y - 0.1, y - 0.6], c="black", lw=1.8)
    ax.plot([x, x + 0.35], [y - 0.1, y - 0.6], c="black", lw=1.8)
    ax.text(x, y - 0.85, name, ha="center", va="top", fontsize=14, fontweight="bold")
    return (x, y + 0.25)
P = actor(1.3, 4.15, "Paciente")
M = actor(14.2, 4.15, "Médico")
W, H = 2.9, 0.62
def uc(x, y, t):
    ax.add_patch(Ellipse((x, y), W, H, fill=True, fc="white", ec=blue, lw=1.4, zorder=3))
    ax.text(x, y, t, ha="center", va="center", fontsize=9.5, zorder=4)
    return (x, y)
L, C, R = 4.6, 8.0, 11.0
u = {}
pac = [("Registrar glicose", 8.0), ("Registrar refeição", 7.3), ("Consultar histórico", 6.6),
       ("Visualizar gráficos\ne HbA1c estimada", 5.9), ("Receber notificações", 5.2), ("Vincular-se a médico\n(opcional)", 4.5)]
for t, y in pac: u[t] = uc(L, y, t)
u["alerta"] = uc(C, 8.0, "Receber alerta de glicemia\nfora dos limites")
shared = [("Cadastrar-se e\nautenticar-se", 3.0), ("Gerenciar perfil", 2.2), ("Exportar relatório\nem PDF", 1.4), ("Conversar pelo chat", 0.6)]
for t, y in shared: u[t] = uc(C, y, t)
med = [("Gerar código de convite", 6.8), ("Acompanhar pacientes no\npainel (indicadores de risco)", 6.0), ("Registrar anotação clínica", 5.2)]
for t, y in med: u[t] = uc(R, y, t)
def line(a, b, ex):
    ax.plot([a[0], b[0] + ex], [a[1], b[1]], c="black", lw=0.9, zorder=1)
for t, _ in pac: line(P, u[t], -W/2)
for t, _ in shared: line(P, u[t], -W/2); line(M, u[t], W/2)
for t, _ in med: line(M, u[t], W/2)
a = u["alerta"]; g = u["Registrar glicose"]
ax.annotate("", xy=(g[0] + W/2, g[1]), xytext=(a[0] - W/2, a[1]),
            arrowprops=dict(arrowstyle="->", ls="--", lw=1.1, color="black"), zorder=2)
ax.text((g[0] + a[0]) / 2, 8.15, "«extend»", ha="center", fontsize=9.5, style="italic")
plt.savefig("Figura2_casos_de_uso.png", bbox_inches="tight", facecolor="white")
