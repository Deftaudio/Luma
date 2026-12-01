# Luma

Software, firmware and sound content for the **[Luma-1 Drum Computer](https://deftaudio.com/luma1)** (an open-source remake of the Linn LM-1) and the **Luma-mu** Eurorack module.

The centrepiece is **https://luma.tools**, a browser app for converting samples, building banks and editing patterns. It runs in the browser, with nothing to install.

## Repository contents

| Folder                                             | What's inside                                                                      |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [`Luma.tools_dev/`](Luma.tools_dev/)               | Development version of the LumaTools web app with the latest add-ons and features  |
| [`Luma.tools_standalone/`](Luma.tools_standalone/) | Zipped offline builds of LumaTools                                                 |
| [`Luma-mu/`](Luma-mu/)                             | Luma 8-bit DAC firmware, ready-made ROMs and a other tools for the Luma-mu         |
| [`Sound_Banks/`](Sound_Banks/)                     | 87 free sample and pattern banks for the Luma-1, and matching ROMs for the Luma-mu |
| [`LM-1 FSK Generator/`](LM-1%20FSK%20Generator/)   | Generator for LM-1 FSK tape-sync tones                                             |

## LumaTools (Development version)

A web app that works alongside the Luma-1 and the Luma-mu. Use it online at **https://deftaudio.github.io/Luma/Luma.tools_dev/public/luma1/**.

- Drag-and-drop sample conversion and loading, with auto-chop for multisamples
- Assembling, loading, importing and exporting sample banks
- Pattern editing for the Luma-1, including LM-1 shuffle, micro-timing and ratchets
- A MIDI monitor, a librarian and firmware management
- **Luma-1 mode:** 10 voice slots, connected over WebMIDI
- **Luma-mu mode:** 8 slots of 16 KB each, written through a PicoROM over Web Serial or exported as a ROM file

The app's full documentation is in [`Luma.tools_dev/README.md`](Luma.tools_dev/README.md), and its design rules are in [`DESIGN.md`](Luma.tools_dev/DESIGN.md). End-to-end tests use Playwright (`npm run test:e2e`).

For offline use, download a build from [`Luma.tools_standalone/`](Luma.tools_standalone/).

### Making beats with an AI assistant

[`Luma.tools_dev/mcp/luma-beats/`](Luma.tools_dev/mcp/luma-beats/) contains an MCP server that lets an AI assistant, such as Claude, write patterns, build chains, make drum sounds and play them in LumaTools. It is published on npm as [`luma-beats-mcp`](https://www.npmjs.com/package/luma-beats-mcp), and is also available as a Claude desktop extension from [luma.tools/luma1/mcp](https://luma.tools/luma1/mcp/).

```
claude mcp add --scope user luma-beats -- npx -y luma-beats-mcp@latest
```

## Luma-mu

- **[Luma_DAC](Luma-mu/Luma_DAC/)**: firmware for the PicoROM Original board that turns it into a driver-free USB audio interface (USB Audio Class 2, 44.1/48 kHz) for the Luma-mu. Fitted in the module's EPROM socket, it converts incoming audio to the 8-bit μ-law format of the Am6070 DAC. The Luma-mu's own sample clock sets the output rate. Flash it with `Firmware/luma_dac_pog_clocked.uf2`.
- **[Ready ROMs](Luma-mu/Ready%20ROMs/)**: ROM images ready to load, including CMI drums, Fairlight, hi-hats, sines, a synth ROM and an LM-1 set.
- 

## Free sound banks

[`Sound_Banks/Luma-1_Free_Banks/`](Sound_Banks/Luma-1_Free_Banks/) holds **87 pattern banks** with synthesized sample kits, numbered for the SD card from 10 to 96. They cover 80s synth-pop, boom bap, Chicago house, UK garage, jungle, amapiano, synthwave, IDM, ambient and many more styles.

- `NN_name_kit.zip`: 10 sounds, plus the bank's patterns, chains and tempo. Drop it on the LumaTools Sample Editor, write it to Luma-1 bank NN, then write the patterns from the Pattern Editor.
- `NN_name_patterns.txt`: a description of every pattern and chain in the bank.
- Two utility banks, Classic Rhythm Box Presets and Tempo Ladders, contain patterns only and come as `NN_name_ram.bin`.

[`Sound_Banks/Luma-Mu_Free_Banks/`](Sound_Banks/Luma-Mu_Free_Banks/) has the matching Luma-mu ROMs (`NN_name_mu.bin`).

The sounds are synthesized or come from CC0 sources. The exceptions are three kits built on samples contributed by a user: Elektro2, Acid Kit and Crunch Breaks. The full bank guide is in [`Sound_Banks/Luma-1_Free_Banks/README.md`](Sound_Banks/Luma-1_Free_Banks/README.md).

## LM-1 FSK Generator

Generates the LM-1's FSK sync tone (1300/2100 Hz, 48 PPQN) at any tempo, with an optional one-bar leader. There is a Python version (`fskgen.py`, which needs NumPy) and a browser version (`fskgen.html`), plus example WAV files.

## License

BSD 2-Clause. See [LICENSE](LICENSE).
