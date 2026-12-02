#!/usr/bin/env python3
"""Radar ISGH na nuvem (02/12/2026, pedido do Marcos: "vamos monitorar pra pegarmos os pregões no futuro").

O ISGH compra por regulamento próprio e não publica no PNCP, então o radar PNCP nunca vê os
processos dele. Este script abre a página pública "Contratos e compras" do ISGH (filtro
Contratação de serviços), escolhe cada unidade de config/isgh.json no filtro da página, lê os
editais do ano e grava tudo na aba ISGH_Editais da Pipeline Licitações TRX.

- Cada edital vira uma linha (chave: unidade + título). Linha nunca é apagada.
- Mudança de situação (EDITAL, ADENDO, DECLARAÇÃO DE VENCEDOR...) atualiza a linha e guarda a anterior.
- Classe: "imagem" (laudo, radiologia, TC, RM, RX, mamografia...), "produto" (OPME, fornecimento,
  aquisição: é assunto da TRX Comércio, só fica registrado) ou "outro".
- Edital NOVO de classe imagem entra também na aba Licitacoes (Origem "Radar ISGH (GitHub)",
  Fase Mapeado, Responsavel Carla), aparece na Central e abre um aviso (issue) no repositório.
- A primeira rodada de cada unidade é a linha de base dela: registra o que já existe e não avisa.

A página monta a lista no navegador (JavaScript), por isso a leitura usa o Chromium do Playwright.
Variável de ambiente GOOGLE_SA_JSON: chave da conta de serviço (editora da planilha).
GH_TOKEN e GITHUB_REPOSITORY (opcionais): abrem a issue de aviso.
"""
import datetime as dt, json, os, re, sys, time, unicodedata, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sincronizar_licitacoes import SHEET_ID, TZ, trilha_de, col  # noqa: E402

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(BASE, "config", "isgh.json"), encoding="utf-8"))
ABA = "ISGH_Editais"
ABA_LICIT = "Licitacoes"
ORIGEM = "Radar ISGH (GitHub)"
H = ["Chave", "Unidade", "Publicacao", "Titulo", "Situacao", "Classe", "Visto em", "Situacao anterior",
     "Mudou em", "ID na Licitacoes"]
IMAGEM = ["telerradiolog", "teleradiolog", "telelaudo", "telediagnost", "laudo", "radiolog", "radiograf",
          "raio-x", "raio x", "raios x", " rx ", "tomograf", "ressonanc", "mamograf", "densitometr",
          "diagnostico por imagem", "exames de imagem", " pacs "]
PRODUTO = ["opme", "fornecimento de", "aquisicao", "compra de", "material", "insumo", "medicamento"]
LEIA_CARDS = """() => {
  const out = [];
  for (const s of document.querySelectorAll('span')) {
    const t = (s.textContent || '').trim();
    if (!/^PUBLICA/i.test(t)) continue;
    let card = s.parentElement;
    for (let i = 0; i < 4 && card && !/Situa/.test(card.textContent); i++) card = card.parentElement;
    if (!card) continue;
    const st = [...card.querySelectorAll('strong')].map(x => x.textContent.trim());
    out.push({pub: t.replace(/^PUBLICA\\S*\\s*-?\\s*/i, ''), titulo: st[0] || '', situacao: st[1] || ''});
  }
  return out;
}"""


def sem_acento(t):
    t = unicodedata.normalize("NFKD", str(t or "")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"\s+", " ", t)


def classe(titulo):
    txt = " " + sem_acento(titulo) + " "
    txt = txt.replace("laudo tecnico", "parecer tecnico")  # laudo de ar, água e microbiologia não é imagem
    if any(k in txt for k in IMAGEM):
        return "imagem"
    if any(k in txt for k in PRODUTO):
        return "produto"
    return "outro"


def chave(unidade, titulo):
    return unidade + "|" + re.sub(r"[^a-z0-9]+", " ", sem_acento(titulo)).strip()[:180]


def estavel(page, limite=25):
    """Espera a lista parar de mudar (a página troca a lista sem recarregar)."""
    ant, iguais = -1, 0
    for _ in range(limite):
        n = len(page.evaluate(LEIA_CARDS))
        iguais = iguais + 1 if n == ant else 0
        if iguais >= 3:
            return
        ant = n
        time.sleep(1)


def ler_unidade(browser, unidade):
    page = browser.new_page()
    try:
        page.goto(CFG["url"], wait_until="networkidle", timeout=90000)
        for nome in ("Rejeitar", "Recusar cookies"):  # banner de cookies: a opção mais restrita
            b = page.get_by_role("button", name=nome)
            if b.count() and b.first.is_visible():
                b.first.click()
                break
        campo = page.locator("input[id^='react-select-'][id$='-input']").first
        campo.focus()
        page.keyboard.press("ArrowDown")
        page.wait_for_selector("[id*='-option-']", timeout=20000)
        opcoes = page.locator("[id*='-option-']")
        alvo = None
        for i in range(opcoes.count()):
            t = opcoes.nth(i).inner_text().strip()
            if t == unidade or t.startswith(unidade + " -"):
                alvo = opcoes.nth(i)
                break
        if alvo is None:
            raise RuntimeError(f"unidade {unidade} não aparece no filtro da página")
        alvo.evaluate("e => e.click()")  # clique pelo DOM: o banner de cookies cobre a lista
        time.sleep(2)
        estavel(page)
        vistos, itens = set(), []
        for c in page.evaluate(LEIA_CARDS):  # a página desenha a lista duas vezes (layouts de tela)
            k = (c["pub"], c["titulo"], c["situacao"])
            if c["titulo"] and k not in vistos:
                vistos.add(k)
                itens.append(dict(c, unidade=unidade))
        return itens
    finally:
        page.close()


def abrir_issue(itens):
    tok, repo = os.environ.get("GH_TOKEN"), os.environ.get("GITHUB_REPOSITORY")
    if not tok or not repo:
        return
    linhas = [f"- **{i['unidade']}** · {i['titulo']} · situação {i['situacao']} · publicação {i['pub']}" for i in itens]
    corpo = ("O radar ISGH achou edital novo de imagem na página Contratos e compras do ISGH.\n\n"
             + "\n".join(linhas)
             + f"\n\nPágina: {CFG['url']}\n\nA linha já entrou na aba Licitacoes (Fase Mapeado, Carla). "
             "Lembrete: no ISGH o caminho é a contratação direta; preço, escopo e relação são do Marcos. "
             "Lance nunca abaixo de TC R$ 49, RM R$ 89, RX R$ 5 e mamografia R$ 23.")
    req = urllib.request.Request(f"https://api.github.com/repos/{repo}/issues", method="POST",
                                 data=json.dumps({"title": f"ISGH: {len(itens)} edital(is) novo(s) de imagem",
                                                  "body": corpo}).encode(),
                                 headers={"Authorization": f"Bearer {tok}", "Accept": "application/vnd.github+json"})
    try:
        urllib.request.urlopen(req, timeout=30).read()
    except Exception as e:
        print(f"::warning::Não abriu a issue de aviso: {e}")


def main():
    from google.oauth2 import service_account
    from googleapiclient.discovery import build
    from playwright.sync_api import sync_playwright

    achados, falhas, lidas = [], [], set()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for u in CFG["unidades"]:
            for tentativa in range(2):
                try:
                    itens = ler_unidade(browser, u)
                    print(f"  {u}: {len(itens)} editais na página")
                    achados += itens
                    lidas.add(u)
                    break
                except Exception as e:
                    if tentativa:
                        falhas.append(u)
                        print(f"::warning::ISGH {u}: {e}")
        browser.close()
    if not achados:
        print("Radar ISGH: nenhuma unidade foi lida.")
        sys.exit(1)

    cred = service_account.Credentials.from_service_account_info(
        json.loads(os.environ["GOOGLE_SA_JSON"]), scopes=["https://www.googleapis.com/auth/spreadsheets"])
    api = build("sheets", "v4", credentials=cred, cache_discovery=False).spreadsheets()
    agora = dt.datetime.now(TZ).strftime("%d/%m/%Y %H:%M")

    abas = [s["properties"]["title"] for s in api.get(spreadsheetId=SHEET_ID).execute()["sheets"]]
    if ABA not in abas:
        api.batchUpdate(spreadsheetId=SHEET_ID, body={"requests": [{"addSheet": {"properties": {
            "title": ABA, "gridProperties": {"frozenRowCount": 1}}}}]}).execute()
        api.values().update(spreadsheetId=SHEET_ID, range=f"{ABA}!A1", valueInputOption="RAW",
                            body={"values": [H]}).execute()
    vals = api.values().get(spreadsheetId=SHEET_ID, range=f"{ABA}!A1:{col(len(H))}").execute().get("values", [])
    linhas = {}
    for n, r in enumerate(vals[1:], start=2):
        r = r + [""] * (len(H) - len(r))
        if r[0]:
            linhas[r[0]] = (n, r)
    ultima = len(vals)
    # Unidade que ainda não tem nenhuma linha na aba: esta rodada é a linha de base dela e não avisa.
    ja = {r[1] for _, r in linhas.values()}
    base_un = {u for u in CFG["unidades"] if u not in ja}

    novas, mud, novas_img, vistas = [], [], [], set()
    for it in achados:
        k = chave(it["unidade"], it["titulo"])
        if k in vistas:  # mesmo título duas vezes na página: separa pela data de publicação
            k = k + "|" + it["pub"]
        vistas.add(k)
        if k in linhas:
            n, r = linhas[k]
            if it["situacao"] and it["situacao"] != r[4]:
                mud += [{"range": f"{ABA}!E{n}", "values": [[it["situacao"]]]},
                        {"range": f"{ABA}!H{n}", "values": [[r[4]]]},
                        {"range": f"{ABA}!I{n}", "values": [[agora]]}]
                print(f"  situação mudou: {it['unidade']} | {it['titulo'][:70]} | {r[4]} -> {it['situacao']}")
            continue
        c = classe(it["titulo"])
        rid = ""
        if c == "imagem" and it["unidade"] not in base_un:
            rid = "isgh-" + re.sub(r"[^a-z0-9]+", "-", sem_acento(it["unidade"] + " " + it["titulo"]))[:80].strip("-")
            novas_img.append(dict(it, rid=rid))
        novas.append([k, it["unidade"], it["pub"], it["titulo"], it["situacao"], c, agora, "", "", rid])
        print(f"  novo ({c}): {it['unidade']} | {it['pub']} | {it['titulo'][:90]}")

    for u in sorted(base_un & lidas):  # marca a linha de base, inclusive de unidade sem edital
        novas.append([f"_base|{u}", u, "", "(linha de base do radar)", "", "", agora, "", "", ""])
    if mud:
        api.values().batchUpdate(spreadsheetId=SHEET_ID, body={"valueInputOption": "RAW", "data": mud}).execute()
    if novas:  # linha explícita depois da última usada (o append pode inserir no meio)
        api.values().update(spreadsheetId=SHEET_ID, range=f"{ABA}!A{ultima + 1}", valueInputOption="RAW",
                            body={"values": novas}).execute()

    if novas_img:
        HL = [str(h).strip() for h in api.values().get(spreadsheetId=SHEET_ID, range=f"{ABA_LICIT}!1:1")
              .execute().get("values", [[]])[0]]
        ix = {h: i for i, h in enumerate(HL)}
        colid = col(ix["ID"] + 1)
        ids = api.values().get(spreadsheetId=SHEET_ID, range=f"{ABA_LICIT}!{colid}1:{colid}").execute().get("values", [])
        existentes = {str(r[0]).strip() for r in ids if r}
        tam = len(api.values().get(spreadsheetId=SHEET_ID, range=f"{ABA_LICIT}!A1:{col(len(HL))}")
                  .execute().get("values", []))
        lic = []
        for it in novas_img:
            if it["rid"] in existentes:
                continue
            reg = {"ID": it["rid"], "Fase": "Mapeado", "Responsavel": "Carla",
                   "Orgao": f"ISGH - {it['unidade']}", "Cidade": "", "UF": "CE",
                   "Modalidade": "Intenção de contratação ISGH (cotação, regulamento próprio)",
                   "Edital": it["titulo"], "Objeto": f"{it['titulo']} (situação {it['situacao']}, publicação {it['pub']})",
                   "Link PNCP": CFG["url"], "Origem": ORIGEM, "Atualizado em": agora, "Sincronizado em": agora}
            reg["Trilha"] = trilha_de(reg)
            lic.append([reg.get(h, "") for h in HL])
        if lic:
            api.values().update(spreadsheetId=SHEET_ID, range=f"{ABA_LICIT}!A{tam + 1}", valueInputOption="RAW",
                                body={"values": lic}).execute()
        abrir_issue(novas_img)

    print(f"Radar ISGH: {len(achados)} editais lidos em {len(CFG['unidades']) - len(falhas)} unidade(s), "
          f"{len(novas)} novos (linha de base sem aviso: {', '.join(sorted(base_un)) or 'nenhuma'}), {len(mud) // 3} com situação nova, "
          f"{len(novas_img)} de imagem.")
    if falhas:
        sys.exit(1)


if __name__ == "__main__":
    main()
