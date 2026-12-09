# Empacotamento e releases

As builds saem de `scripts/build-dist.sh` (Linux e Windows, assinadas) e os pacotes de
`scripts/package.sh`, os mesmos scripts no seu computador e no CI.

## Como sai uma release

Os testes (`tests.yml`: clippy e `cargo test` nativos no Linux e no Windows) rodam
em todo push fora da `main`; um push novo na mesma branch cancela o teste anterior.

A release roda quando um PR é mergeado na `main` (`.github/workflows/release.yml`):

1. **tests** e **version** começam juntos. O `version` roda o commitizen, que calcula a versão
   pelos commits e cria localmente o commit do bump (`Cargo.toml`, `Cargo.lock`,
   `CHANGELOG.md`) e a tag. Os dois vão num git bundle para os outros jobs, sem push ainda.
   Também fixa o `PMOG_RELEASE` (número do auto-update, `AAAAMMDDHHMM` em UTC).
2. **linux**: `build-dist.sh` com a chave do secret `PMOG_RELEASE_KEY` gera `pmog-linux` e
   `pmog-windows.exe` com os `.sig`; depois `.deb`, `.rpm`, `.src.rpm` do COPR e PKGBUILD do AUR.
3. **msi**: no runner Windows, empacota o mesmo `.exe` assinado com o WiX 3.
4. **release**: só com os testes e o linux verdes. Dá push do commit do bump e da tag na `main`,
   gera `SHA256SUMS`, cria a release e dispara o `macos.yml`. O MSI pode falhar sem travar a
   release; o job linux é obrigatório porque o auto-update baixa as builds dele.
5. **aur** e **copr**: só rodam com as variáveis ligadas (abaixo).

O macOS sai depois, no `.github/workflows/macos.yml`, para a fila de runner Mac do GitHub não
segurar a release nem a próxima:

1. **build**: binário universal (Apple Silicon + Intel) no runner do Mac, sem a chave.
2. **sign**: assina o `pmog-macos` no Linux com o assinador da release, monta o `.tar.gz` e a
   fórmula do Homebrew e anexa tudo à release, refazendo as linhas do Mac no `SHA256SUMS`.
3. **homebrew**: só com a variável ligada.

Se falhar, "Re-run failed jobs" no run do `macos.yml` (ou rodar o workflow à mão com a tag, o
`PMOG_RELEASE` e o id do run da release). Até lá, o Mac só não vê a atualização.

Os nomes `pmog-linux`, `pmog-windows.exe`, `pmog-macos` e os `.sig` não levam versão: é o que o
auto-update procura na release.

## Build local

| Comando | Gera (em `dist/`) | Precisa de |
|---|---|---|
| `scripts/build-dist.sh` | `pmog-linux`, `pmog-windows.exe` e `.sig` | chave em `~/.config/pmog-release`, musl e mingw |
| `scripts/package.sh deb` | `.deb` | `cargo install cargo-deb` |
| `scripts/package.sh rpm` | `.rpm` e `.src.rpm` (o que vai para o COPR) | `rpm-build` |
| `scripts/package.sh aur` | `dist/aur/PKGBUILD` | |
| `scripts/package.sh msi` | `.msi` | WiX 3 (só Windows) |
| `scripts/package.sh macos` | `pmog-macos` universal | **só num Mac** |
| `scripts/package.sh brew` | `.tar.gz` do macOS e `dist/brew/pmog.rb` | `pmog-macos` |

## Firewall

Os pacotes não mexem no firewall: o jogo mostra quando algo bloqueia a comunicação e o próprio
usuário libera.

| Onde | O que o pacote traz |
|---|---|
| Linux | serviço `pmog` do firewalld (`/usr/lib/firewalld/services/pmog.xml`) e perfil do ufw (`/etc/ufw/applications.d/pmog`), com UDP 47777, TCP 47790-47799 (jogo) e 47800-47809 (celular). Não ficam ativos sozinhos: `sudo firewall-cmd --permanent --add-service=pmog` ou `sudo ufw allow pmog` |
| Windows | MSI para a máquina em `Program Files\pmog`, `PATH` do sistema e atalho no menu Iniciar; o Windows pergunta sobre o firewall na primeira vez |
| macOS | nada: o firewall do macOS pergunta na primeira vez |

Todos os pacotes levam o `.sig` ao lado do executável (`/usr/bin/pmog.sig`, `pmog.exe.sig`,
`pmog.sig` no Homebrew): é o que deixa uma instalação por pacote servir update na LAN.

## Atualização

Os dois caminhos convivem: o gerenciador de pacotes (quando o canal estiver ligado) e o
auto-update do próprio jogo (LAN ou GitHub, sempre com `.sig`). Instalado por pacote, o
executável fica numa pasta do sistema e o auto-update pede a senha (pkexec ou UAC) para trocar.

## Canais (configuração única)

Nada disso está configurado ainda; cada canal fica desligado até a variável virar `true`
(*Settings > Secrets and variables > Actions*).

| Canal | Para o jogador | O que configurar |
|---|---|---|
| **GitHub Releases** | baixar `.rpm` / `.deb` / `.msi` / `.tar.gz` / binário | nada (o secret `PMOG_RELEASE_KEY` já existe) |
| **AUR** (`pmog-bin`) | `yay -S pmog-bin` | Conta no AUR com chave SSH; secret `AUR_SSH_PRIVATE_KEY`, variável `PUBLISH_AUR=true`. |
| **COPR** (dnf) | `sudo dnf copr enable <dono>/pmog && sudo dnf install pmog` | Projeto no copr.fedorainfracloud.org; o conteúdo de *API* vai no secret `COPR_CONFIG`; variáveis `COPR_PROJECT=<dono>/pmog` e `PUBLISH_COPR=true`. |
| **Homebrew** | `brew install Parsec-Inc/tap/pmog` | Repo público `Parsec-Inc/homebrew-tap`; secret `HOMEBREW_TAP_TOKEN` (PAT com escrita nele); variável `PUBLISH_BREW=true`. |

AUR, COPR e Homebrew usam o binário da release (não compilam de novo), então ficam na mesma
versão da release do GitHub.

## O que não foi testado

- `.deb`, `.rpm` e o pacote do AUR foram instalados e removidos em containers (Debian, Fedora,
  Arch); o serviço do firewalld passou no `firewall-offline-cmd`.
- O MSI, o build do macOS e a fórmula do Homebrew só rodam no CI; o primeiro release é o primeiro teste.
