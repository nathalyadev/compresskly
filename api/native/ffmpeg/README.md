# FFmpeg nativo (LGPL)

Binários FFmpeg **LGPL shared** distribuídos com a aplicação e carregados via **FFmpeg.AutoGen** (MIT).

| Item | Valor |
|---|---|
| Bindings | `FFmpeg.AutoGen` 9.0.1.1 (MIT) |
| Binários | FFmpeg 9.0 LGPL shared (win-x64) |
| Fonte | [FFmpeg-Builds/FFmpeg-Builds](https://github.com/FFmpeg-Builds/FFmpeg-Builds) (builds BtbN) |
| Encoder de vídeo | `libopenh264` (compatível com LGPL) |
| Versão fixada | ver `VERSION.json` |

## Atualizar periodicamente

1. Escolha um release pinado em [FFmpeg-Builds releases](https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases) (`*-win64-lgpl-shared-9.0.zip` ou branch correspondente ao AutoGen).
2. Atualize `VERSION.json` (`downloadUrl`, `sha256`, `releaseTag`, `assetName`, `ffmpegVersion`).
3. Alinhe a versão do pacote NuGet `FFmpeg.AutoGen` no `.csproj`.
4. Execute:

```powershell
pwsh ./native/ffmpeg/download-ffmpeg.ps1
```

O script baixa **apenas** da URL fixada, valida **SHA-256** e extrai para `win-x64/`.

## Arquivos necessários em `win-x64/`

- `avutil-*.dll`, `avcodec-*.dll`, `avformat-*.dll`, `avfilter-*.dll`, `avdevice-*.dll`
- `swresample-*.dll`, `swscale-*.dll`
- `ffmpeg.exe`, `ffprobe.exe`
- `LICENSE-FFmpeg.txt`
