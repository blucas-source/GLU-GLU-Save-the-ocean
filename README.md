# GLU-GLU: Save the Ocean

Jogo 2D em HTML5 Canvas onde um mergulhador ligado a um barco por um tubo recolhe lixo do fundo do mar.

## Como jogar

- Setas ou **WASD** para mover o mergulhador.
- Toca em um lixo para o apanhar.
- Leva o lixo ao topo (zona do barco) para entregar.
- Evita tocar em animais e caranguejos para não perder vidas.

## Regras

- 4 níveis.
- 5 vidas.
- 4 lixos por nível (escolhidos de: roupa velha, latas, pneu, caixa, bicicleta velha).
- Animais por nível:
  - Nível 1: alforrecas.
  - Nível 2: alforrecas + tartarugas.
  - Nível 3: alforrecas + tartarugas + peixe.
  - Nível 4: alforrecas + tartarugas + peixe + polvo.
- Caranguejos aparecem em todos os níveis no fundo do mar.

## Executar localmente

```bash
python3 -m http.server 4173
```

Depois abrir `http://localhost:4173`.

## Fundo personalizado

Para usar a imagem enviada do fundo do mar, guarda o ficheiro em:

`assets/background.png`

Se este ficheiro não existir, o jogo usa um fundo gradiente automático.
