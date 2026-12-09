## 0.11.1 (2026-12-09)

### Fix

- fall back to next audio player when the current one dies with a full pipe
- sfx delay

## 0.11.0 (2026-12-09)

### Feat

- added complete sfx

### Fix

- proper sound confif

## 0.10.0 (2026-12-09)

### Feat

- added ost on each screen

### Fix

- crossfade
- sound crossfade and fade-out

## 0.9.0 (2026-11-23)

### Feat

- inventário por aba na tecla I e painel escondível com O
- duelo em grupo de até 5 jogadores
- **avatar**: reação do rosto decidida pelo servidor e compra de parte sem envio duplo
- **avatar**: avatar em pixel art com loja de partes, humores e perfis

### Fix

- restaura o que o merge da main perdeu do inventário
- notificação no Windows não esconde mais a janela do jogo
- não tenta mogar quem está em duelo nem mostra o passivo como prêmio

### Refactor

- **dlc**: DLCs plugáveis com trait Dlc, Cadeia como primeira DLC

## 0.8.0 (2026-11-19)

### Feat

- inventário com os itens comprados embaixo do feed

### Fix

- frase da batalha de digitação sem palavras repetidas

## 0.7.0 (2026-11-18)

### Feat

- aura loss and ego added

### Fix

- chance mostrada com os status de luta e ajustes de balanceamento

## 0.6.0 (2026-11-18)

### Feat

- servidor anunciado em todas as redes e conexão por endereço

## 0.5.0 (2026-11-18)

### Feat

- encarece a Aura Infinita e reduz o passivo do Cetro da Aura

### Fix

- reabre o jogo depois de atualizar no Linux

## 0.4.0 (2026-11-18)

### Feat

- rebalanceamento dos itens e itens de counter

### Fix

- fixed sprite frame

## 0.3.0 (2026-11-17)

### Feat

- aviso de firewall bloqueando o jogo

## 0.2.0 (2026-11-17)

### Feat

- suporte a macOS e atualização com permissão de administrador
- atualização pelas releases do GitHub
- vários mundos salvos, hospedados ao mesmo tempo
- crítico, streak com recompensa e progressão mais difícil
- layouts que cabem em qualquer tela de celular
- celular acessa a própria sessão do PMOG, com senha e um por vez
- cliente de celular pelo navegador servido pelo próprio servidor
- new duel visual effects
- added complete consumables animations
- added event animations
- itens exclusivos dos ranks novos e README com 6 screenshots novas
- 7 ranks novos, tela de ranks (P) e 66 conquistas com progresso e secretas
- minigames sorteados por padrão, escolha opcional no seletor de aposta
- added aseprite-based sprite animations
- **shop**: 18 new items in six shop tabs
- **duel**: draft six rounds from 18 minigames
- **ui**: make active buffs stand out
- **shop**: confirmation card and purchase result
- chance de mog no alvo e mog falho explicado com números
- servidor só aceita jogadores na mesma build
- PMOG, jogo de mog na rede local

### Fix

- **build**: musl-gcc no build musl quando existir (gcc do Ubuntu liga _FORTIFY_SOURCE)
- **shop**: real brainrot names and the capoeira proibida meme
