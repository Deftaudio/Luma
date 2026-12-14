# Luma MIDI firmware (Deftaudio)

Standalone firmware for the **PicoROM Original (POG)** hardware that turns a Luma-mu into a **USB MIDI sound module**. Plug the PicoROM into Luma-mu's EPROM socket.

- **USB:** one composite device that is both a **USB serial port** and a **USB MIDI port**. It is not a USB audio device.
- **Serial port:** speaks the PicoROM 1.x protocol, so **Luma.tools** uploads, reads, names and USB-boots the device exactly as it does the stock PicoROM firmware. The VID/PID are 2E8A:000A.
- **Sounds:**
  - **8 samples:** the Luma-mu bank of 8 × 16 KB μ-law slots, played from MIDI channels **1–8**, at any pitch and velocity.
  - **Bass synth:** a 4-voice synth on MIDI channel **9**.
  - **Drum synths:** **7 drum channels, 10–16**, all of the same kind. Each plays one drum sound across the keyboard, using the Luma.tools Drum Synth model. They share 16 voices and one echo.
- **Presets:** bass and drum sounds can be stored in, and recalled from, a **user library in flash** of 128 sounds each, with names. Everything uses CCs and Program Change, with no SysEx.
- **Front panel:** Luma-mu's **sample** knob selects one of 8 drum parameters, and its **pitch** knob sets that parameter's value, on the drum channel linked to the panel.
- **Output:** everything is mixed on the RP2040 and written to the Am6070 as 8-bit μ-law at **32 kHz**. The encoder is the same as in Luma_DAC.

Luma-mu must stay in the playing state, so its Am6070 stays enabled: use **loop mode** (JP2 removed, trigger once). The firmware ignores the address bus for playback. It only reads the bus for the two knobs, and A17 for the bank half. The DYNAMIC control still sets the output level.

## Architecture

| Core   | Work                                                                                                       |
| ------ | ---------------------------------------------------------------------------------------------------------- |
| core 0 | TinyUSB (CDC + MIDI), PicoROM protocol, preset protocol and CPU report, flash, front panel, LEDs, watchdog |
| core 1 | synth engine: every 1 ms block it applies queued MIDI events, runs the control rate, renders and encodes   |

Two chained DMA channels ping-pong the encoded blocks into a pacer PIO state machine, which writes one byte to D0..D7 every 1/32000 s. Each DMA channel wraps its reads within its own 32-byte buffer. So when core 1 is late (a **dropout**), the late buffer replays partly old audio instead of whatever memory follows it. Dropouts are counted.

- **Clock:** 240 MHz, vreg 1.15 V. The stock PicoROM firmware runs this board at 270 MHz.
- **No flash during audio:** the firmware runs entirely from RAM (`copy_to_ram`). Saving to flash never interrupts the audio.
- **Latency:** about 2 ms, plus USB.
- **Fixed point:** the RP2040 has no FPU and no 32×32→64 multiply. Audio runs in 32-bit fixed point: signal Q14, gains Q15.
- **Control rate:** envelopes, pitch and filter coefficients are computed once per 32-sample block in float. Gains, pitch and cutoff then ramp linearly across the block.
- **Cheap note-ons:** whatever a note-on needs that does not depend on the key or velocity is computed once, after a parameter change ("cooked"), per sample and drum channel. A note-on costs a few multiplies, so many channels can be hit in the same 1 ms block.
- **Load guard:** if recent blocks took more than 80 % of real time, a new drum note takes over the oldest drum voice instead of adding one.
- **Mix bus:** a soft limiter (linear up to −2.5 dBFS, tanh above) feeds the μ-law encoder.
- **Watchdog:** it is fed only while core 1 is still rendering. A lockup of either core reboots the chip.

## Front panel

As in Luma_DAC:

- The **sample knob** is read from A14..A16, so the number on Luma-mu's display is 0..7.
- The **pitch knob** is read from Luma-mu's sample clock on A0. A PIO state machine times every A0 level, which is one Luma-mu sample period, with 2-cycle resolution. The rate is mapped logarithmically to 0..127, from `pitch_lo` (4000 Hz) to `pitch_hi` (42000 Hz). The two ends meet at about 12.9 kHz at noon. Calibrate them with the parameters below.

| Display | Drum parameter | Range                                      |
| ------- | -------------- | ------------------------------------------ |
| 0       | Tune           | ±24 semitones (body + metal)               |
| 1       | Decay          | ×¼ .. ×4 on every decay                    |
| 2       | Bend           | body pitch drop, 0..48 semitones           |
| 3       | Snap           | noise level                                |
| 4       | Tone           | noise filter cutoff, 100 Hz .. 11 kHz      |
| 5       | Click          | attack click level                         |
| 6       | Drive          | tanh saturation                            |
| 7       | Bend Time      | how fast the body pitch drops, 1 .. 300 ms |

Level is not on the front panel: use Luma-mu's DYNAMIC control, or CC 70.

- **Which drum channel:** the knobs edit the drum channel linked to the panel, channel 10 by default. Send **CC 3 ≥ 64** on a drum channel to link the panel to it, or use the editor's *Link front panel* button. The link is saved with the settings.

- **Takeover:** the pitch knob only starts writing after it has moved 3 steps since you changed the parameter or loaded a drum preset. Turning the sample knob therefore never overwrites the newly selected parameter with the old knob position.

- **No clock:** with no Luma-mu clock (no A0 edges for 50 ms), the pitch knob is ignored.

**LEDs:**

- **Green:** MIDI or serial activity.
- **Amber:** a Luma-mu clock is present, so the pitch knob is live.
- **Alternating:** PicoROM *Identify*.

## MIDI implementation

### Common to all channels

- **CC 7:** volume. On a drum channel, that channel's volume.
- **CC 120:** all sound off.
- **CC 121:** reset controllers.
- **CC 123:** all notes off.
- **Pitch bend:** channels 1–9. The range is set with **RPN 0** (CC 101/100 = 0/0, then CC 6), default ±2.
- **Parameters:** every parameter has its own CC (tables below). There is no NRPN and no SysEx.
- **CC 119 ≥ 64:** saves all synth settings to flash. *Commit* from Luma.tools saves them too.

### Presets and the user library (channels 9–16, no SysEx)

The protocol uses only CCs, Bank Select and Program Change, which DAWs pass through without filtering. Every request is answered on the same channel.

| Request (host → Luma-mu)     | Meaning                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| CC 0 = 0 / 1, then Program n | Bank Select: 0 = factory preset n, 1 = user preset n (a channel remembers its bank)                                             |
| CC 110 = n                   | read user library slot n → *library reply*                                                                                      |
| CC 111 ≥ 64                  | read this channel's current sound (any channel 1–16) → *dump reply*                                                             |
| CC 112 (any)                 | clear this channel's sound name                                                                                                 |
| CC 113 = c                   | append the ASCII character c (32–126) to the name (12 at most)                                                                  |
| CC 114 ≥ 64, then CC 115 = n | store this channel's sound and name in user slot n. The arm is valid for 2 s, so a stray CC 115 does nothing. → *library reply* |

**Libraries:**

- **Bass library:** 128 slots, used by channel 9.
- **Drum library:** 128 slots, shared by channels 10–16. A sound saved from channel 12 loads on any drum channel.

**Kept when loading:** loading a preset keeps the channel's volume, and on drums also the echo and the panel link.

**Replies (Luma-mu → host).** They use CC numbers the Luma-mu ignores as input, so a DAW that echoes MIDI back cannot set off loops or stores:

- **Library reply:** CC 20 = slot, CC 22 = 0 (name begins), CC 23 = each character, CC 21 = 1 used / 0 empty (end).
- **Dump reply:**
  - Every parameter as its normal CC.
  - On drums also CC 7, the echo (CC 91, 92) and CC 3 = 127 if the channel is linked to the front panel.
  - Then the name (CC 22, 23), then CC 24 = 127 (end).
  - Sample channels send their parameters only.

**Capacity.** The flash is 2 MB:

| Item           | Size        |
| -------------- | ----------- |
| Firmware       | ~69 KB      |
| ROM image      | 256 KB      |
| Settings       | 4 KB        |
| PicoROM config | 4 KB        |
| **Free**       | **~1.7 MB** |

- **Record size:** a preset record is 64 bytes: a 12-character name, up to 32 parameters (bass 29, drums 28) and room for future ones.
- **What limits capacity:** the flash could hold about 27,000 records. The real limit is addressing: without SysEx, Program Change reaches 128 sounds per bank.
- **What's used:** one bank of 128 per library, 8 KB each, 16 KB in all. That's under 1 % of the free flash.
- **Room to grow:** more banks (CC 0 = 2, 3, …) cost 8 KB per 128 sounds.

**Writing to flash:**

- **Store:** rewrites one 4 KB sector in about 50 ms on core 0. The audio keeps playing, since core 1 runs from RAM.
- **Load:** a user preset is read from flash on core 0 and handed to the synth as ordinary parameter changes. Audio is never blocked.

### Channel 16: CPU report

Channel 16 is also the last drum channel. Its CC 118 is not a drum parameter, so it carries the CPU report as well. The report is sent only when asked.

- **Request:** CC 118 (any value) on channel 16.
- **Reply** on channel 16, about 1 ms later:
  - CC 25: the worst 1 ms audio block since the previous request, in % of real time.
  - CC 26: the average block, in %.
  - CC 27: the number of dropouts (audio blocks not ready in time) since the previous request.
  - Values above 127 are sent as 127.
- **Cost:**
  - Core 0 answers between USB tasks. The audio core only adds two counters and one DMA status check per block.
  - Without requests, nothing is sent.
  - These counters are separate from the PicoROM `load` and `dropouts` parameters, so neither reader resets the other.

### Channels 1–8: sample players

- **Slots:** channel *n* plays slot *n − 1*, the slot that Luma-mu's display calls *n − 1*.
- **Pitch:** at the root key (default C4 = 60) a slot plays at its native rate, `sample_rate` (12908 Hz, Luma-mu at noon in Luma.tools).
- **Length:** each slot plays up to its last non-silent byte.
- **Voices:** 16 voices are shared by the 8 channels.
  - A repeated note cuts its previous voice.
  - Mono mode cuts every voice on that channel.
  - When all 16 are busy, the oldest released voice is stolen first, then the oldest voice.
- **Voice signal path:** μ-law slot → linear interpolation, or none for the vintage sound → 1-pole low-pass → amp envelope (attack, exponential decay, release) × velocity × volume.

| #   | CC  | Parameter     | Range / default                                                                                                |
| --- | --- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| 0   | 7   | Volume        | 0..127, 100                                                                                                    |
| 1   | 72  | Release       | 2 ms .. 4 s, 60 ms                                                                                             |
| 2   | 73  | Attack        | 0 .. 2 s, 0                                                                                                    |
| 3   | 74  | Cutoff        | 100 Hz .. 16 kHz; 127 = filter off (default)                                                                   |
| 4   | 75  | Decay         | 10 ms .. 10 s; 127 = no decay (default)                                                                        |
| 5   | 76  | Coarse tune   | ±24 st, 64 = 0                                                                                                 |
| 6   | 77  | Fine tune     | ±50 cents, 64 = 0                                                                                              |
| 7   | 78  | Root key      | 0..127, 60                                                                                                     |
| 8   | 79  | Start         | value × 128 samples, 0                                                                                         |
| 9   | 80  | Reverse       | ≥ 64 on                                                                                                        |
| 10  | 81  | Loop          | ≥ 64 on (note off releases)                                                                                    |
| 11  | 82  | Gate          | ≥ 64: note off releases; otherwise one-shot                                                                    |
| 12  | 83  | Mono          | ≥ 64: one voice per channel                                                                                    |
| 13  | 84  | Velocity      | sensitivity 0..100 %, 100 %                                                                                    |
| 14  | 85  | Interpolation | ≥ 64 linear (default; the editor calls it *mu-Law*), < 64 none (aliasing; the editor calls it *Double mu-Law*) |

**Program change 0:** resets the channel to these defaults.

### Channel 9: bass synth

**Voice architecture:** 4 voices, or 1 in mono or legato mode.

```
osc (PolyBLEP saw | PolyBLEP pulse + PWM | triangle | sine)
 + square sub-oscillator −1 oct
 → 12 dB state-variable filter (LP / BP / HP, 2× oversampled, resonance up to self-oscillation)
 → tanh drive
 → amp ADSR × velocity × volume
mod: filter ADSR (bipolar amount), key tracking, velocity → cutoff,
     triangle LFO → pitch (vibrato, + mod wheel) / cutoff / pulse width, glide
```

**Voice modes:**

- **Poly:** steals the oldest voice, released voices first.
- **Mono:** last-note priority. Every note retriggers the envelopes.
- **Legato:** like mono, but the envelopes do not retrigger while a key is held.

Releasing a key returns to the last key still held. **Glide** works in all modes. **Sustain** (CC 64) works. CC 126 / 127 (mono on / poly on) also switch the mode.

| #   | CC  | Parameter          | Range                                                 |
| --- | --- | ------------------ | ----------------------------------------------------- |
| 0   | 70  | Waveform           | 0–31 saw, 32–63 pulse, 64–95 triangle, 96–127 sine    |
| 1   | 71  | Resonance          | Q 0.5 .. 20 (exponential)                             |
| 2   | 72  | Release            | 2 ms .. 4 s                                           |
| 3   | 73  | Attack             | 1 ms .. 4 s                                           |
| 4   | 74  | Cutoff             | 30 Hz .. 6 kHz (≈ 8 kHz upper limit at low resonance) |
| 5   | 75  | Decay              | 5 ms .. 4 s                                           |
| 6   | 76  | LFO rate           | 0.1 .. 30 Hz                                          |
| 7   | 77  | Vibrato            | 0..100 cents (mod wheel adds up to 50 more)           |
| 8   | 79  | Sustain            | 0..100 %                                              |
| 9   | 80  | Pulse width        | 50 % .. 5 %                                           |
| 10  | 81  | Sub level          | 0..100 %                                              |
| 11  | 83  | Drive              | 0..100 %                                              |
| 12  | 85  | Filter env amount  | ±48 st, 64 = 0                                        |
| 13  | 86  | Filter env attack  | 1 ms .. 4 s                                           |
| 14  | 87  | Filter env decay   | 5 ms .. 4 s                                           |
| 15  | 88  | Filter env sustain | 0..100 %                                              |
| 16  | 89  | Filter env release | 2 ms .. 4 s                                           |
| 17  | 90  | Key tracking       | 0..100 %                                              |
| 18  | 102 | LFO → cutoff       | 0 .. ±2 oct                                           |
| 19  | 103 | LFO → PW           | 0 .. ±40 %                                            |
| 20  | 104 | Velocity → amp     | 0..100 %                                              |
| 21  | 105 | Velocity → cutoff  | 0 .. ±2 oct                                           |
| 22  | 106 | Voice mode         | 0–42 poly, 43–85 mono, 86–127 legato                  |
| 23  | 107 | Fine tune          | ±50 cents                                             |
| 24  | 108 | Octave             | −2 .. +2 (5 zones)                                    |
| 25  | 109 | Filter type        | 0–42 LP, 43–85 BP, 86–127 HP                          |
| 26  | 5   | Glide time         | 1 ms .. 2 s                                           |
| 27  | 65  | Glide              | ≥ 64 on                                               |
| 28  | 7   | Volume             | 0..127                                                |

**Program changes 0–4** load the factory presets. Volume is kept.

| Program | Preset     | Character                               |
| ------- | ---------- | --------------------------------------- |
| 0       | Saw Bass   | saw, filter envelope                    |
| 1       | Square Sub | square, heavy sub-oscillator            |
| 2       | Acid       | saw, high resonance, mono legato, glide |
| 3       | Soft Tri   | triangle, filter open                   |
| 4       | Pluck      | narrow pulse, short decay               |

### Channels 10–16: drum synths

**Voice architecture:** seven channels of the same kind. Each plays one drum sound across the whole keyboard. It is the Luma.tools *Drum Synth* model, rendered in real time:

```
Body   sine / triangle / square, pitch drops from +Bend st over Bend Time, own decay
Metal  2 (bell) or 6 (cymbal) square waves at the 808 ratios → 2-pole high-pass, own decay
Noise  white → LP / BP / HP with resonance, own decay; 1..6 bursts for claps
Click  0.3 ms spike
 → distortion (hard clip / fold / crush) → tanh drive → level × velocity × channel volume → mix
                                                      └→ echo send → echo shared by all drum channels
```

- **Keyboard:** C4 (60) plays the sound at its own pitch. Each key moves body pitch, metal pitch and noise cutoff by its distance from C4 × **Key track** (default 100 %, one semitone per key). With Key track at 0, every key plays the same sound.
- **Velocity** sets the level, through the velocity sensitivity. Note off is ignored.
- **Voices:** a pool of **16 voices** shared by the 7 channels, at most **4 per channel**.
  - A repeated key retriggers its own voice.
  - A channel at 4 voices steals its own oldest voice.
  - Otherwise a free voice plays, or the oldest of all is stolen.
  - The load guard (see Architecture) stops the voice count growing when the CPU is busy.
- **Decays** reach −43 dB at their time, as in Luma.tools.
- **Differences from Luma.tools:**
  - No peak normalisation, since the sound is not pre-rendered: Level sets the loudness.
  - The echo is one delay line with a send per sound and a shared time and feedback, instead of N echo copies per sound.
  - The *LM-1 hi-hat loop* type is not implemented.

**Factory sounds per channel:**

| Ch 10       | Ch 11 | Ch 12 | Ch 13      | Ch 14 | Ch 15 | Ch 16   |
| ----------- | ----- | ----- | ---------- | ----- | ----- | ------- |
| Bass (kick) | Snare | Hihat | Open Hihat | Tom   | Claps | Cowbell |

**Factory presets:** Program change 0–11 in bank 0 loads a Luma.tools preset on that channel. User presets are in bank 1 (see above). The channel volume and the echo are kept.

| Program | Preset      | Program | Preset     | Program | Preset                                          |
| ------- | ----------- | ------- | ---------- | ------- | ----------------------------------------------- |
| 0       | Bass (kick) | 4       | Hihat      | 8       | Cowbell                                         |
| 1       | Rimshot     | 5       | Open Hihat | 9       | Cabasa                                          |
| 2       | Snare       | 6       | Tom        | 10      | Tamb                                            |
| 3       | Claps       | 7       | Conga      | 11      | Cymbal (not in Luma.tools: metal + noise, long) |

**Parameters.** Numbers 0–7 are the front-panel ones. Every parameter also has a CC:

| #   | CC  | Parameter    | Range                                    |
| --- | --- | ------------ | ---------------------------------------- |
| 0   | 102 | Tune         | ±24 st                                   |
| 1   | 103 | Decay        | ×¼ .. ×4                                 |
| 2   | 104 | Bend         | 0..48 st                                 |
| 3   | 105 | Snap         | noise level 0..100 %                     |
| 4   | 106 | Tone         | noise cutoff 100 Hz .. 11 kHz            |
| 5   | 107 | Click        | 0..100 %                                 |
| 6   | 108 | Drive        | 0..100 %                                 |
| 7   | 109 | Bend time    | 1 .. 300 ms                              |
| 8   | 70  | Level        | 0..127 (100 = unity)                     |
| 9   | 71  | Body level   | 0..100 %                                 |
| 10  | 72  | Body wave    | sine / triangle / square                 |
| 11  | 73  | Body pitch   | 20 Hz .. 2 kHz                           |
| 12  | 74  | Body decay   | 5 ms .. 2 s                              |
| 13  | 75  | Metal level  | 0..100 %                                 |
| 14  | 76  | Partials     | < 64: 2 (bell), ≥ 64: 6 (cymbal)         |
| 15  | 77  | Metal pitch  | 80 Hz .. 1.5 kHz                         |
| 16  | 78  | Metal tone   | high-pass 200 Hz .. 11 kHz               |
| 17  | 79  | Metal decay  | 5 ms .. 2 s                              |
| 18  | 80  | Noise filter | low / band / high pass                   |
| 19  | 81  | Resonance    | Q 0.5 .. 12                              |
| 20  | 82  | Noise decay  | 5 ms .. 2 s                              |
| 21  | 83  | Bursts       | 1..6 (6 zones)                           |
| 22  | 84  | Burst gap    | 2 .. 40 ms                               |
| 23  | 85  | Distortion   | off / hard clip / fold / crush (4 zones) |
| 24  | 86  | Dist amount  | 0..100 %                                 |
| 25  | 87  | Echo send    | 0..100 %                                 |
| 26  | 88  | Velocity     | sensitivity 0..100 %                     |
| 27  | 89  | Key track    | 0..100 % (100 % = semitones follow keys) |

**Channel settings:**

- **CC 7:** this channel's volume.
- **CC 91 / CC 92:** echo time (5 .. 250 ms) and feedback (0 .. 90 %). There is one echo for all drum channels, so any drum channel's CC 91 / 92 sets it.
- **CC 3 ≥ 64:** link the front panel to this channel.
- **CC 112 / 113:** the sound's name (see Presets).

## PicoROM serial protocol (Luma.tools)

The protocol is the legacy 1.x protocol. The session starts when DTR is asserted, and the device answers `PicoROM Hello`. Packets are `[kind, size, payload ≤ 30]`.

- **Pointer, Write, Read:** PointerSet / PointerGet, Write and Read work on a 256 KB image.
- **CommitFlash:** writes the playing bank and the synth settings to flash.
- **Identify:** flashes the LEDs.
- **Bootsel (0xF9):** restarts into the RPI-RP2 drive. This is Luma.tools' *PicoROM FW Update Mode*.
- **Comms:** the Comms packets answer with an error.

**Image and banks:**

- A 128 KB image is one Luma-mu bank: slots 0..7 at 16 KB each, physical order, exactly what Luma.tools writes. It plays as soon as it is written. Like PicoROM, it is kept only in RAM until *Commit*.
- With a 256 KB image (`addr_mask` 0x3FFFF), Luma-mu's **A17** line chooses the bank that plays (debounced 50 ms). Writes to the other half go straight to flash.

| Parameter               | Access | Meaning                                                          |
| ----------------------- | ------ | ---------------------------------------------------------------- |
| `name`                  | rw     | device name, saved immediately                                   |
| `rom_name`              | rw     | free text, saved on commit                                       |
| `addr_mask`             | rw     | 0x1FFFF (one bank) or 0x3FFFF (two banks, A17 selects)           |
| `rom_size`              | r      | 0x40000                                                          |
| `build_version`         | r      | firmware version                                                 |
| `build_config`          | r      | build configuration                                              |
| `sample_rate`           | rw     | native rate of channels 1–8 at the root key, Hz (12908)          |
| `pitch_lo` / `pitch_hi` | rw     | Luma-mu clock (Hz) at pitch-knob value 0 / 127                   |
| `pitch_rate`            | r      | measured Luma-mu clock, Hz (for calibration)                     |
| `panel`                 | r      | `ch=… sel=… val=… clk=…` (ch = drum channel linked to the panel) |
| `dropouts`              | r      | dropouts since power-on                                          |
| `half`                  | r      | playing bank half                                                |
| `load`                  | r      | worst audio block render time since last read, % of real time    |

Settings changed through parameters are saved on *Commit* or CC 119.

## Flash layout

| Offset            | Contents                                                                    |
| ----------------- | --------------------------------------------------------------------------- |
| 0x000000 …        | firmware (~69 KB)                                                           |
| 0x1BA000 (8 KB)   | bass user library: 128 × 64-byte presets                                    |
| 0x1BC000 (8 KB)   | drum user library: 128 × 64-byte presets                                    |
| 0x1BE000 (4 KB)   | settings: name, addr_mask, calibration, synth patch and names (CRC-checked) |
| 0x1BF000 (256 KB) | ROM image, same place as the stock PicoROM firmware                         |
| 0x1FF000 (4 KB)   | stock PicoROM config, never touched                                         |

Writes skip sectors that already hold the same data. Sectors are erased one at a time, with USB and the watchdog serviced in between.

## Building and flashing

```bash
cd Luma_MIDI_firmware && mkdir -p build && cd build && cmake -G Ninja .. && ninja
```

This writes `build/luma_midi_pog.uf2`. A copy is in `bin/`.

**Flashing:**

1. From Luma.tools, use *PicoROM FW Update Mode*. Alternatively, bridge the `USB` and `GND` pads while powering on.
2. Copy the `.uf2` onto the `RPI-RP2` drive.

To switch back to the stock PicoROM or Luma_DAC firmware, use *FW Update Mode* again: it works from this firmware too.

**Host test:** `test/run.sh` compiles the synth engine for the Mac, with UBSan and ASan. It plays every drum preset, all 7 drum channels, the drum sound across the keyboard, every bass preset, sample pitch and reverse/loop mode, the echo, the front-panel takeover and the CC map, through the same code as core 1. It also checks:

- **Voice pool:** the per-channel limit and the load guard.
- **Preset protocol** (`midi_proto.c`, with an in-memory flash library): name, armed store, library replies, user and factory loads, dumps, the CPU report with dropouts, and that every reply echoed back changes nothing.

It prints levels and decay times and writes WAVs into `test/out/`.

**Table check:** `test/check_web.sh` compiles the firmware's parameter tables and presets and compares them with `web/luma_midi.js` for all three engines. It covers ranges, curves, CC numbers, enum choices, front-panel order, every preset, the factory values, the drum channels and their factory sounds, and the protocol CC numbers in `synth.h`. It also checks that no CC is used twice on a channel and no protocol CC is a parameter. Run it after changing either side.

## 
