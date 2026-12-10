"""Gera os papéis de parede do Veritas (interior de igreja com o vitral de cada tema), em public/fundos/.
Uso: python3 ferramentas/fundos/gerar_fundos.py"""
import pathlib, re, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from igreja import cena  # noqa
from simbolos import USO, medalhao  # noqa

AVISO = "<!-- © 2026 GD-root. Todos os direitos reservados. Veritas in Caritate · 72675fb4 -->"

def assinado(svg):
    """Põe o aviso de direitos logo depois da abertura do <svg>."""
    return svg if AVISO in svg else re.sub(r"(<svg[^>]*>)", lambda m: m.group(1) + AVISO, svg, count=1)

SAIDA = AQUI.parent.parent / "public" / "fundos"
TEMAS = ["veritas", "defesa", "reforma", "valores", "libertacao"]

def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    for t in TEMAS:
        for modo in ("escuro", "claro"):
            svg = cena(modo, t, .6, uid=f"{t[:3]}{modo[0]}")
            (SAIDA / f"{t}-{modo}.svg").write_text(assinado(svg), encoding="utf-8")
    (SAIDA / "simbolos").mkdir(exist_ok=True)
    for nome, simb in USO.items():
        (SAIDA / "simbolos" / f"{nome}.svg").write_text(assinado(medalhao(simb)), encoding="utf-8")
    print("ok:", len(TEMAS) * 2, "fundos e", len(USO), "símbolos em", SAIDA)

if __name__ == "__main__":
    main()
