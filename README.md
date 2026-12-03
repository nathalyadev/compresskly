# CompressKly

> Monorepo para compressão de vídeos MP4 e imagens: interface web em Next.js e API em ASP.NET Core com FFmpeg.

<!--
  CompressKly
  Video and image compression · Next.js · ASP.NET Core · FFmpeg.AutoGen
-->

<p align="left">
  <img src="https://img.shields.io/badge/STATUS-EM_DESENVOLVIMENTO-28545A?style=flat-square" alt="Status do projeto" />
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/.NET-10-512BD4?style=flat-square&logo=dotnet&logoColor=white" alt=".NET" />
</p>

<img width="1920" height="953" alt="Página inicial do CompressKly" src="https://github.com/user-attachments/assets/d1ad4651-9b6e-464d-a6a2-218761418eca" />

---

## Sobre o projeto

O **CompressKly** é uma aplicação full stack para reduzir o tamanho de vídeos MP4 e de imagens, com preview e download do resultado.

O repositório reúne o **front** (navegação, upload, progresso e download) e a **API** (validação, persistência de vídeos, compressão e integração com FFmpeg). O processamento roda localmente, sem depender de serviços de terceiros.

### Funcionalidades

- **Vídeos MP4** — upload, perfis `high`, `balanced` e `max`, progresso via polling e download
- **Imagens** — compressão e conversão síncrona para JPEG, PNG, WebP e AVIF, com qualidade de 1 a 100
- **Validação** de formato e tamanho no client e na API (vídeo até 500 MB; imagem até 25 MB e 40 megapixels)
- **Tema claro e escuro** em `/configuracoes`
- **Documentação OpenAPI** (Swagger) na API
- Monorepo com front e backend versionados juntos

Consulte os READMEs de cada parte do monorepo para rodar localmente: [front/README.md](front/README.md) e [api/README.md](api/README.md).

## Tecnologias

As principais tecnologias utilizadas neste projeto são:

- **Next.js 16** — App Router e UI do compressor
- **React 19** — componentes da interface
- **TypeScript** — tipagem no front e consistência com a API
- **Tailwind CSS 4** e **shadcn/ui** — estilização e componentes
- **next-themes** — tema claro e escuro
- **ASP.NET Core** (.NET 10) — API REST
- **Entity Framework Core** (SQLite) — metadados dos vídeos
- **FluentValidation** — validação de comandos na aplicação
- **FFmpeg.AutoGen** e binários **FFmpeg LGPL** — compressão de vídeo e imagem (`libopenh264`)

## Estrutura do projeto

```text
compresskly/
├── front/                 # Next.js — UI de vídeos, imagens e configurações
├── api/                   # ASP.NET Core — Clean Architecture + FFmpeg
│   ├── native/ffmpeg/     # Manifesto, script e binários LGPL (win-x64)
│   ├── src/
│   ├── tests/
│   └── storage/           # Arquivos original/ e compressed/ (vídeos)
├── LICENSE
└── README.md
```

Rotas do front:

| Rota | Uso |
|---|---|
| `/` | Página inicial |
| `/videos/compressao` | Compressão de MP4 |
| `/imagens/compressao` | Compressão e conversão de imagens |
| `/configuracoes` | Tema da interface |

Detalhes de cada pasta estão em [front/README.md](front/README.md) e [api/README.md](api/README.md).

## Pré-requisitos

Antes de começar, você precisa ter instalado:

- **Node.js** — compatível com Next.js 16
- **Yarn** — gerenciador de pacotes do front (`front/yarn.lock`)
- **.NET SDK 10+**
- **PowerShell 7+** — para baixar os binários FFmpeg
- **Git**

FFmpeg **não** precisa estar no PATH: a API carrega os binários LGPL empacotados com a aplicação.

## Instalação

**1. Clone o repositório**

```bash
git clone https://github.com/nathalyadev/compresskly.git
cd compresskly
```

**2. API — binários FFmpeg, restore e execução**

```powershell
cd api
pwsh ./native/ffmpeg/download-ffmpeg.ps1
dotnet restore
dotnet run --project src/CompressKly.Api
```

O script baixa apenas a URL pinada em `native/ffmpeg/VERSION.json` e rejeita o arquivo se o SHA-256 não conferir. Swagger: `http://localhost:5080/swagger`.

**3. Front — dependências e execução** (em outro terminal)

```bash
cd front
cp .env.example .env.local
yarn install
yarn dev
```

A interface estará em `http://localhost:3000`. `NEXT_PUBLIC_API_URL` aponta para a API (padrão `http://localhost:5080`). `NEXT_PUBLIC_MAX_FILE_SIZE_MB` limita o upload de vídeo no client (padrão `500`).

## Scripts e comandos úteis

| Onde | Comando | Descrição |
|---|---|---|
| `front/` | `yarn dev` | Ambiente de desenvolvimento do front. |
| `front/` | `yarn build` | Build de produção do front. |
| `front/` | `yarn start` | Sobe o front em produção (após o build). |
| `front/` | `yarn lint` | ESLint no front. |
| `api/` | `pwsh ./native/ffmpeg/download-ffmpeg.ps1` | Baixa os binários FFmpeg LGPL pinados. |
| `api/` | `dotnet run --project src/CompressKly.Api` | Sobe a API. |
| `api/` | `dotnet test` | Testes unitários e de integração. |

## Fluxo da aplicação

**Vídeo**

1. O front envia o MP4 para `POST /api/v1/videos/upload`
2. O front inicia `POST /api/v1/videos/{id}/compress` com `{ "quality": "balanced" }` (ou `high` / `max`)
3. O front consulta `GET /api/v1/videos/{id}/status` até a compressão concluir
4. Preview e download via `GET /api/v1/videos/{id}/download`

O original e o arquivo comprimido ficam em `api/storage/`; os metadados ficam no SQLite.

**Imagem**

1. O front envia o arquivo em `POST /api/v1/images/compress` (`multipart/form-data`) com `format` (`jpeg`, `png`, `webp` ou `avif`) e `quality` (1–100; padrão 80)
2. A API devolve o arquivo processado na mesma resposta, com os tamanhos em `X-Original-Size` e `X-Compressed-Size`

Entrada aceita no front: JPG, PNG, WebP, GIF, BMP, TIFF e AVIF.

## Decisões técnicas

- **Monorepo:** front e API no mesmo repositório, com README dedicado em cada pasta
- **Arquitetura da API:** camadas Api, Application, Core e Infrastructure; handlers por caso de uso
- **Vídeo assíncrono:** upload, job de compressão, polling de status e arquivos em disco
- **Imagem síncrona:** validação, compressão e retorno do binário na mesma requisição, sem persistir o arquivo
- **FFmpeg:** `FFmpeg.AutoGen` (MIT) carrega binários LGPL empacotados (`libopenh264` + AAC); versão fixada em `native/ffmpeg/VERSION.json`
- **CORS:** origens configuráveis para o front em desenvolvimento

## Aprendizados e próximos passos

- Separar UI e API permite evoluir compressão e storage sem acoplar o front
- Vídeo e imagem compartilham o FFmpeg, com fluxos diferentes: job persistido para vídeo e resposta imediata para imagem
- Possíveis evoluções: deploy documentado e filas para compressão de vídeo em escala

## Demonstração

- **Repositório:** [github.com/nathalyadev/compresskly](https://github.com/nathalyadev/compresskly)

## Licença e FFmpeg

O uso deste código é permitido desde que a autora original, **Nathálya**, seja creditada. Os termos completos estão em [LICENSE](LICENSE).

**FFmpeg** não é o código deste repositório. Os binários LGPL shared (build BtbN / FFmpeg-Builds, sem `libx264`/`libx265`) são baixados pelo script e empacotados com a API. **FFmpeg.AutoGen** entra via NuGet sob licença MIT. Quem redistribui esses binários deve cumprir a licença do FFmpeg.

## Autoria

Desenvolvido por **Nathálya Souza**.

- **Portfólio:** [nathalyadev.vercel.app](https://nathalyadev.vercel.app/)
- **GitHub:** [@nathalyadev](https://github.com/nathalyadev)
- **LinkedIn:** [nathalya-souza-dev](https://www.linkedin.com/in/nathalya-souza-dev/)

---

<p align="center">
  <sub>CompressKly · compressão de vídeo e imagem com Next.js e .NET</sub>
</p>
