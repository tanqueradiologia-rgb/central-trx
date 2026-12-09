#!/usr/bin/env python3
"""Auditoria do radar PNCP: compara o filtro atual (este ramo) com o da main contra o PNCP ao vivo.

Busca todos os termos, um por vez, e imprime:
- o que o filtro novo deixa de aceitar (sai) e o que passa a aceitar (entra), com órgão e objeto;
- o que só os termos novos trouxeram (falso negativo dos termos antigos).
Não grava nada na planilha. Uso: python scripts/auditar_radar.py /caminho/radar_antigo.py
"""
import importlib.util, os, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import radar_pncp as novo  # noqa: E402


def carregar(caminho):
    spec = importlib.util.spec_from_file_location("radar_antigo", caminho)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def linha(it):
    return (f"{it.get('numero_controle_pncp')} | {it.get('orgao_nome', '')[:45]} | {it.get('uf', '')} | "
            f"{it.get('modalidade_licitacao_nome', '')} | {(it.get('description') or '')[:160]}")


def main():
    antigo = carregar(sys.argv[1]) if len(sys.argv) > 1 else novo
    vistos, por_termo, falhas = {}, {}, []
    fila = list(novo.TERMOS)
    for volta in (1, 2, 3):  # o PNCP derruba conexões; os que falham voltam no fim
        falhas = []
        for t in fila:
            try:
                itens = novo.buscar(t)
            except Exception as e:
                falhas.append(t)
                print(f"::warning::falhou '{t}' (volta {volta}): {e}")
                continue
            por_termo[t] = len(itens)
            for it in itens:
                rid = str(it.get("numero_controle_pncp") or "").strip()
                if rid:
                    vistos.setdefault(rid, (it, set()))[1].add(t)
            time.sleep(2)
        if not falhas:
            break
        fila = falhas
        time.sleep(30)
    print("\n== Resultados por termo (abertos no PNCP) ==")
    for t, n in por_termo.items():
        print(f"  {n:4d}  {t}{'  (novo)' if t not in antigo.TERMOS else ''}")
    if falhas:
        print("  falharam:", ", ".join(falhas))
    sai, entra, so_novos, aceitos = [], [], [], 0
    for rid, (it, termos) in vistos.items():
        a, n = antigo.relevante(it), novo.relevante(it)
        aceitos += n
        if a and not n:
            sai.append(it)
        elif n and not a:
            entra.append(it)
        if n and not (termos & set(antigo.TERMOS)):
            so_novos.append(it)
    print(f"\n== {len(vistos)} editais vistos; filtro novo aceita {aceitos} ==")
    print(f"\n== SAI com o filtro novo ({len(sai)}) ==")
    for it in sai:
        print("  " + linha(it))
    print(f"\n== ENTRA com o filtro novo ({len(entra)}) ==")
    for it in entra:
        enc, mot = novo.encaixe_texto(it)
        print(f"  [{enc}] " + linha(it) + (f" || {mot}" if mot else ""))
    print(f"\n== Só os termos novos acharam ({len(so_novos)}) ==")
    for it in so_novos:
        enc, mot = novo.encaixe_texto(it)
        print(f"  [{enc}] " + linha(it))

    if hasattr(novo, "varrer"):
        # Varredura da API oficial sobre o dia de ontem, sem gravar nada.
        ontem = (novo.dt.datetime.now(novo.TZ).date() - novo.dt.timedelta(days=1)).strftime("%Y%m%d")
        achados = {}
        data, mi, pag, lidas = novo.varrer(ontem, 0, 1, int(os.environ.get("VARREDURA_S", "900")), achados)
        aceitos_busca = {rid for rid, (it, _) in vistos.items() if novo.relevante(it)}
        so_api = [it for rid, it in achados.items() if rid not in aceitos_busca]
        print(f"\n== Varredura da API oficial: {lidas} páginas de {ontem}, parou em {data} mod "
              f"{novo.MODALIDADES[mi]} pág {pag}; {len(achados)} relevantes, {len(so_api)} que a busca não achou ==")
        for it in so_api:
            enc, mot = novo.encaixe_texto(it)
            print(f"  [{enc}] " + linha(it))


if __name__ == "__main__":
    main()
