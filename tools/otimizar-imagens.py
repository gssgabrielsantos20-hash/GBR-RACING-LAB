#!/usr/bin/env python3
"""GBR Racing Lab — converte imagens novas para WebP antes de entrar no site (ADR 0030).

Uso:  python3 tools/otimizar-imagens.py caminho/da/imagem.png [tipo]
tipo: evento (até 1000 px de largura), boost (até 240 px), bau (até 240 px), carta (até 480 px).
Gera <nome>.webp ao lado do original e recusa resultado acima de 120 KB.
Depois: troque a referência no código e rode
  node tools/sincronizar-worker.mjs --write --add=<webp>:image/webp --remove=<png>
Ícones do PWA e a imagem og (prévia de link) devem continuar em PNG.
"""
import os
import sys

from PIL import Image

LIMITES = {"evento": 1000, "boost": 240, "bau": 240, "carta": 480}
TETO = 120 * 1024


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    origem = sys.argv[1]
    tipo = sys.argv[2] if len(sys.argv) > 2 else "evento"
    if tipo not in LIMITES:
        print("Tipo inválido. Use: " + ", ".join(LIMITES))
        return 2
    imagem = Image.open(origem)
    if imagem.mode not in ("RGB", "RGBA"):
        imagem = imagem.convert("RGBA")
    largura = LIMITES[tipo]
    imagem.thumbnail((largura, largura * 4), Image.LANCZOS)
    destino = os.path.splitext(origem)[0] + ".webp"
    imagem.save(destino, "WEBP", quality=82, method=6)
    tamanho = os.path.getsize(destino)
    print(f"{origem} ({os.path.getsize(origem)} B) -> {destino} ({tamanho} B, {imagem.size[0]}x{imagem.size[1]})")
    if tamanho > TETO:
        print(f"ERRO: {tamanho} B passa do teto de {TETO} B. Reduza a imagem antes de publicar.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
