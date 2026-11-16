# CompressKly API

> API ASP.NET Core para upload, compressão assíncrona e download de vídeos MP4 com FFmpeg.AutoGen.

<!--
  CompressKly API
  ASP.NET Core · Clean Architecture · FFmpeg.AutoGen · EF Core
-->

<p align="left">
  <img src="https://img.shields.io/badge/STATUS-EM_DESENVOLVIMENTO-28545A?style=flat-square" alt="Status do projeto" />
  <img src="https://img.shields.io/badge/.NET-10-512BD4?style=flat-square&logo=dotnet&logoColor=white" alt=".NET" />
  <img src="https://img.shields.io/badge/ASP.NET_Core-API-512BD4?style=flat-square&logo=dotnet&logoColor=white" alt="ASP.NET Core" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
</p>

---

## Sobre o projeto

A **CompressKly API** é o backend do monorepo CompressKly. Expõe endpoints REST para receber MP4, enfileirar compressão com perfis de qualidade, informar progresso e servir o arquivo comprimido.

### Licenças e FFmpeg

| Camada | Licença | Detalhe |
|---|---|---|
| **FFmpeg.AutoGen** | MIT | Bindings .NET no NuGet |
| **Binários FFmpeg** | LGPL | Build `lgpl-shared` (BtbN / FFmpeg-Builds), **sem** libx264/libx265 |
| **Distribuição** | Empacotados em `ffmpeg/win-x64` na saída da aplicação | |
| **Versão** | Fixada em `native/ffmpeg/VERSION.json` | Atualização periódica via script |
| **Validação** | API nativa (AutoGen) | Antes de comprimir |

Encoder de vídeo: `libopenh264` (compatível com LGPL). O uso do código exige crédito à autora original — veja [LICENSE](../LICENSE).

### Funcionalidades

- **Upload** — `POST /api/v1/videos/upload`
- **Compressão** — `POST /api/v1/videos/{id}/compress` (`high`, `balanced`, `max`)
- **Status** — `GET /api/v1/videos/{id}/status` (progresso e estado)
- **Download** — `GET /api/v1/videos/{id}/download`
- **Imagens** — `POST /api/v1/images/compress` (JPEG, PNG, WebP, AVIF)
- **Swagger** — documentação OpenAPI e respostas de erro padronizadas
- **Testes** — unitários e de integração

## Preview

Documentação interativa após subir a API: [http://localhost:5080/swagger](http://localhost:5080/swagger)

## Tecnologias

As principais tecnologias utilizadas neste projeto são:

- **ASP.NET Core** (.NET 10) — hosts, controllers e middlewares
- **Application layer** — commands/queries, handlers, FluentValidation
- **Entity Framework Core** — SQLite e configurações de entidade
- **FFmpeg.AutoGen** — validação nativa de mídia + bootstrap das libs
- **FFmpeg LGPL** — binários empacotados (`libopenh264` + AAC)
- **Armazenamento local** — pastas `storage/original` e `storage/compressed`

## Estrutura do projeto

```text
api/
├── native/ffmpeg/               # Manifesto, script e binários LGPL (win-x64)
├── src/
│   ├── CompressKly.Api/         # Controllers, middlewares, OpenAPI, DI
│   ├── CompressKly.Application/ # Handlers, validadores, interfaces
│   ├── CompressKly.Core/        # Entidades, exceções, contratos compartilhados
│   └── CompressKly.Infrastructure/  # EF Core, FFmpeg.AutoGen, storage
├── tests/
│   ├── CompressKly.UnitTests/
│   └── CompressKly.IntegrationTests/
├── storage/
│   ├── original/
│   └── compressed/
└── CompressKly.sln
```

## Pré-requisitos

Antes de começar, você precisa ter instalado:

- **.NET SDK 10+**
- **PowerShell 7+** (para baixar os binários FFmpeg)
- **Git**

FFmpeg **não** precisa estar no PATH do sistema: os binários LGPL vão dentro da aplicação.

## Instalação

**1. A partir da raiz do monorepo, entre em `api/`**

```bash
cd api
```

**2. Baixe os binários FFmpeg LGPL (fonte oficial + SHA-256)**

```powershell
pwsh ./native/ffmpeg/download-ffmpeg.ps1
```

O script usa apenas a URL pinada em `VERSION.json` (releases do [FFmpeg-Builds](https://github.com/FFmpeg-Builds/FFmpeg-Builds)) e rejeita o download se o hash não bater.

**3. Restaure dependências e execute**

```bash
dotnet restore
dotnet run --project src/CompressKly.Api
```

A API estará disponível na porta configurada em `launchSettings.json` (padrão `http://localhost:5080`).

## Configuração (`appsettings.json`)

| Chave | Descrição |
|---|---|
| `Upload:MaxFileSizeMb` | Limite de upload de vídeo em megabytes |
| `Images:MaxFileSizeMb` | Limite de upload de imagem em megabytes |
| `Images:MaxMegapixels` | Limite de megapixels por imagem |
| `Storage:RootPath` | Raiz dos arquivos (ex.: `../../storage`) |
| `Ffmpeg:BinariesPath` | Pasta dos binários; vazio = `{BaseDirectory}/ffmpeg/win-x64` |
| `Ffmpeg:ExpectedVersionPrefix` | Prefixo da versão nativa (ex.: `n9.0`) |
| `Ffmpeg:VideoEncoder` | Encoder LGPL (padrão `libopenh264`) |
| `Cors:Origins` | Origens permitidas do front |

## Scripts disponíveis

| Comando | Descrição |
|---|---|
| `pwsh ./native/ffmpeg/download-ffmpeg.ps1` | Baixa/atualiza binários LGPL pinados. |
| `dotnet run --project src/CompressKly.Api` | Inicia a API em desenvolvimento. |
| `dotnet test` | Executa todos os testes da solution. |
| `dotnet build` | Compila os projetos da solution. |

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/v1/videos/upload` | Upload do MP4 |
| `POST` | `/api/v1/videos/{id}/compress` | Inicia compressão (`{ "quality": "balanced" }`) |
| `GET` | `/api/v1/videos/{id}/status` | Status / progresso |
| `GET` | `/api/v1/videos/{id}/download` | Download do arquivo comprimido |
| `POST` | `/api/v1/images/compress` | Comprime/converte imagem (`format`, `quality`) |

Qualidades de vídeo: `high`, `balanced`, `max`.  
Imagens: `format` = `jpeg` \| `png` \| `webp` \| `avif`; `quality` = 1–100.

## Decisões técnicas

- **Clean Architecture:** Core sem dependência de infraestrutura; Application orquestra casos de uso
- **FFmpeg.AutoGen (MIT):** carrega as DLLs LGPL e valida o container/streams antes de comprimir
- **Binários LGPL:** versão fixada; atualização controlada por `VERSION.json` + verificação SHA-256
- **Compressão:** worker assíncrono com `ffmpeg.exe` empacotado (`libopenh264` + AAC)
- **Banco:** SQLite com `EnsureCreated` em desenvolvimento; migrations documentadas em `Data/Migrations/README.md`
- **Erros:** middleware global e contratos OpenAPI para respostas de falha
- **Storage:** filesystem local separando original e comprimido

## Aprendizados e próximos passos

- Isolar FFmpeg atrás de `IVideoCompressor` facilita testes e troca de implementação
- Produção: gerar migrations EF e definir estratégia de volume para `storage/`
- Ao atualizar FFmpeg, alinhar `FFmpeg.AutoGen` e o manifesto em `native/ffmpeg/VERSION.json`

## Demonstração

- **Monorepo:** [github.com/nathalyadev/compresskly](https://github.com/nathalyadev/compresskly)
- **Front:** [../front/README.md](../front/README.md)

## Autoria

Desenvolvido por **Nathálya Souza**.

- **Portfólio:** [nathalyadev.vercel.app](https://nathalyadev.vercel.app/)
- **GitHub:** [@nathalyadev](https://github.com/nathalyadev)
- **LinkedIn:** [nathalya-souza-dev](https://www.linkedin.com/in/nathalya-souza-dev/)

---

<p align="center">
  <sub>CompressKly API · ASP.NET Core & FFmpeg.AutoGen</sub>
</p>
