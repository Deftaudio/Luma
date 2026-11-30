# Luma-Mu Free Banks

85 Luma-Mu sample images made from the Luma-1 Free Banks kits. Each file is a 128 KiB image: one bank of 8 slots, 16 KB of 8-bit uLaw each.
Load one with **Read Bank** / drag it onto the Luma-Mu editor in luma.tools, or write it to a PicoROM. The bank numbers match the Luma-1 release.
The two Luma-1 banks without a kit (Rhythm Box Presets and Tempo Ladders) have no Mu image.

Every image has the same layout:

| Slot | Sound (Luma-1 voice) |
|---|---|
| SLOT 0 | kick (BASS) |
| SLOT 1 | snare (SNARE) |
| SLOT 2 | hi-hat (HIHAT) |
| SLOT 3 | clap (CLAPS) |
| SLOT 4 | tom (TOM) |
| SLOT 5 | conga (CONGA) |
| SLOT 6 | cowbell (COWBELL) |
| SLOT 7 | rim (RIMSHOT) |

The Luma-1's CABASA and TAMB sounds are left out.

- **Hi-hat:** the Luma-1 hi-hat is a loop shaped by the HH DECAY knob. On the Mu it is a one-shot: one Luma-1 hit at the hi-hat decay the bank was written for (listed below), brought up to the kit's level. At 12,908 Hz the Mu can't reproduce anything above about 6.4 kHz, so hats sound darker than on the Luma-1.
- **Resampling:** every sound is resampled to the Mu's 12,908 Hz, its rate with the pitch knob at noon, so the sounds play at their original pitch. A sound longer than a slot (1.27 s) is cut with a 30 ms fade.

| Bank | Title | Image | Hi-hat decay | Slot sounds (0–7) | Notes |
|---|---|---|---|---|---|

| 10 | 80s Synth-Pop | `10_synthpop_mu.bin` | 220 ms | kick · gated-snare · hat · tight-clap · synth-tom · syndrum · gated-crash · rimshot |  |
| 11 | Minneapolis Sound | `11_minneapolis_mu.bin` | 160 ms | dry-kick · low-snare · dry-hat · sharp-clap · dry-tom · conga · cowbell · rimshot |  |
| 12 | Early Electro / Electro-Funk | `12_electro_mu.bin` | 120 ms | boom-kick · snappy-snare · tick-hat · stack-clap · zap-tom · e-conga · cowbell · rimshot |  |
| 13 | Elektro2 | `13_elektro2_mu.bin` | 90 ms | Electro Kick · Electro Snare · Electro Hat · Electro Clap · Zap Tom · Zap Conga · Electro Bell 2 · Electro Rim | kick trimmed to 1.27 s |
| 14 | Boogie / Post-Disco | `14_boogie_mu.bin` | 320 ms | warm-kick · bright-snare · open-hat · clap · tom · conga · cowbell · rimshot |  |
| 15 | New Jack Swing | `15_newjack_mu.bin` | 140 ms | punch-kick · snare-clap · crisp-hat · clap · tom · timbale · chirp · rimshot |  |
| 16 | Italo Disco | `16_italo_mu.bin` | 300 ms | thump-kick · clap-snare · bright-hat · clap · swept-tom · zap · crash · rimshot | cowbell trimmed to 1.27 s |
| 17 | Freestyle / Latin Freestyle | `17_freestyle_mu.bin` | 150 ms | electro-kick · tight-snare · hat · clap · timbale · conga · cowbell · timbale-rim |  |
| 18 | Sophisti-Pop / Yacht Rock | `18_sophistipop_mu.bin` | 200 ms | soft-kick · brush · soft-hat · finger-snap · soft-tom · bongo · triangle · rim-click |  |
| 19 | 80s Power Ballad | `19_powerballad_mu.bin` | 260 ms | big-kick · huge-gated-snare · hat · gated-clap · rack-tom · floor-tom · crash · cross-stick | cowbell trimmed to 1.27 s |
| 20 | Golden Age Boom Bap | `20_boombap_mu.bin` | 170 ms | dusty-kick · crunchy-snare · gritty-hat · clap · low-tom · bongo · scratch · rimshot |  |
| 21 | Old School / Electro Rap (1982–86) | `21_oldschool_mu.bin` | 200 ms | punch-kick · crisp-snare · hat · big-clap · tom · conga · cowbell · rimshot |  |
| 22 | West Coast G-Funk | `22_gfunk_mu.bin` | 220 ms | round-kick · soft-snare · smooth-hat · wide-clap · tom · conga · high-tick · rim |  |
| 23 | Lo-Fi Hip-Hop | `23_lofi_mu.bin` | 150 ms | soft-kick · dull-snare · dark-hat · snap-clap · detuned-tom · bongo · soft-bell · rim |  |
| 24 | Dilla-Style / Off-Grid | `24_dilla_mu.bin` | 160 ms | thick-kick · crunchy-snare · dark-hat · soft-clap · tom · bongo · bell · rim |  |
| 25 | Memphis Phonk | `25_phonk_mu.bin` | 120 ms | distorted-kick · dark-snare · gritty-hat · clap · dark-808 · cowbell-2 · cowbell · rim |  |
| 26 | Trap (8-bit take) | `26_trap_mu.bin` | 110 ms | 808-kick · crunchy-snare · sizzle-hat · big-clap · long-808 · glide-808 · tick · rim | kick trimmed to 1.27 s |
| 27 | Drill (UK/NY) | `27_drill_mu.bin` | 100 ms | tight-kick · sharp-snare · crisp-hat · clap · 808 · slide-808 · high-tick · rim |  |
| 28 | Chicago House | `28_chicago_mu.bin` | 280 ms | linn-kick · linn-snare · hat · linn-clap · linn-tom · linn-conga · cowbell · rimshot |  |
| 29 | Detroit Techno | `29_detroit_mu.bin` | 200 ms | tight-kick · thin-snare · metal-hat · dry-clap · synth-tom · zap · ping · rim |  |
| 30 | Acid House | `30_acid_mu.bin` | 300 ms | hard-kick · snare · bright-hat · clap · tom · conga · cowbell · rimshot |  |
| 31 | Acid Kit | `31_acidkit_mu.bin` | 80 ms | 909-style Kick · 909-style Snare · 909-style Hat · 909-style Clap · 303 Squelch A1 · 303 Note A1 · House Stab Am9 · 303 Accent A2 |  |
| 32 | Deep House | `32_deephouse_mu.bin` | 240 ms | soft-kick · soft-snare · soft-hat · soft-clap · soft-tom · conga · bell · rim |  |
| 33 | Garage House / NY Garage | `33_garage_mu.bin` | 260 ms | warm-kick · snare · hat · clap · tom · conga · cowbell · rimshot |  |
| 34 | Ghetto House / Juke | `34_juke_mu.bin` | 110 ms | 808-kick · snare · tight-hat · sharp-clap · 808-tom · 808-conga · 808-cowbell · rimshot |  |
| 35 | Footwork | `35_footwork_mu.bin` | 100 ms | 808-boom · snappy-snare · tight-hat · clap · 808-tom · 808-conga · 808-cowbell · rimshot |  |
| 36 | Minimal / Microhouse | `36_minimal_mu.bin` | 60 ms | short-kick · short-snare · tick-hat · short-clap · blip · wood-block · click · rim |  |
| 37 | EBM / Industrial Techno | `37_ebm_mu.bin` | 120 ms | distorted-kick · gated-snare · harsh-hat · clap · metal-tom · metal-hit · anvil · metal-rim |  |
| 38 | Lo-Fi House | `38_lofihouse_mu.bin` | 220 ms | driven-kick · snare · dull-hat · clap · tom · conga · bell · rim |  |
| 39 | UK Garage / 2-Step | `39_ukgarage_mu.bin` | 140 ms | punchy-kick · crisp-snare · crisp-hat · clap · tom · bongo · tick · rimshot |  |
| 40 | Speed Garage | `40_speedgarage_mu.bin` | 280 ms | hard-kick · snare · open-hat · clap · tom · conga · zap · rimshot |  |
| 41 | Dubstep (early, 2005-era) | `41_dubstep_mu.bin` | 120 ms | deep-kick · big-snare · dark-hat · clap · sub-hit · tabla-perc · metal-clank · rim |  |
| 42 | Grime | `42_grime_mu.bin` | 100 ms | hard-kick · sharp-snare · square-hat · clap · square-tom · square-blip · gunshot · rim |  |
| 43 | UK Funky | `43_ukfunky_mu.bin` | 200 ms | punchy-kick · snare · hat · clap · tom · conga · cowbell · rim |  |
| 44 | Drum & Bass (Liquid / Neurofunk / Halftime) | `44_dnb_mu.bin` | 110 ms | punch-kick · crack-snare · crisp-hat · clap · tom · bongo-perc · ride · rim | cowbell trimmed to 1.27 s |
| 45 | Jungle | `45_jungle_mu.bin` | 150 ms | kick · snare · open-hat · snare-rimshot · high-tom · CGA_combined · crash · snare-cross-stick | cowbell trimmed to 1.27 s |
| 46 | Breakcore | `46_breakcore_mu.bin` | 80 ms | gabber-kick · crunchy-snare · harsh-hat · clap · tom · conga · cowbell · rim |  |
| 47 | Afrobeat | `47_afrobeat_mu.bin` | 200 ms | dry-kick · tight-snare · hat · clap · tom · conga · bell · clave |  |
| 48 | Afrobeats / Amapiano | `48_amapiano_mu.bin` | 180 ms | soft-kick · snare · soft-hat · clap · log-drum · conga · bell · rim |  |
| 49 | Baile Funk / Funk Carioca | `49_bailefunk_mu.bin` | 150 ms | boom-kick · snare · hat · big-clap · tambor · conga · cowbell · rim |  |
| 50 | Reggaeton / Dembow | `50_reggaeton_mu.bin` | 160 ms | punch-kick · snappy-snare · hat · clap · timbal · conga · cowbell · rim |  |
| 51 | Dancehall (digital, mid-80s) | `51_dancehall_mu.bin` | 120 ms | keyboard-kick · keyboard-snare · keyboard-hat · keyboard-clap · pew-tom · keyboard-conga · keyboard-cowbell · rim |  |
| 52 | Dub / Roots Reggae | `52_dub_mu.bin` | 220 ms | deep-kick · tight-snare · hat · clap · tom · hand-drum · bell · cross-stick |  |
| 53 | Latin / Salsa Programming | `53_salsa_mu.bin` | 150 ms | soft-kick · snare · hat · clap · timbales · conga · mambo-bell · clave |  |
| 54 | Bossa Nova / Samba Machine | `54_bossa_mu.bin` | 220 ms | soft-kick · brush · soft-hat · clap · surdo · agogo · cuica · cross-stick |  |
| 55 | Cumbia / Digital Cumbia | `55_cumbia_mu.bin` | 150 ms | kick · snare · hat · clap · timbal · conga · cowbell · clave |  |
| 56 | Kuduro / Gqom | `56_kuduro_mu.bin` | 120 ms | hard-kick · snare · hat · clap · heavy-tom · perc · whistle · rim |  |
| 57 | Middle Eastern Grooves | `57_middleeast_mu.bin` | 140 ms | davul · snare · jingles · handclap · tabl · darbuka · finger-cymbals · ka |  |
| 58 | Funk Drum Machine | `58_funk_mu.bin` | 140 ms | tight-kick · crack-snare · crisp-hat · clap · tom · conga · cowbell · rim |  |
| 59 | 80s Quiet Storm R&B | `59_quietstorm_mu.bin` | 200 ms | round-kick · soft-snare · soft-hat · finger-snap · soft-tom · soft-conga · triangle · rim-click |  |
| 60 | 90s R&B / Swingbeat | `60_swingbeat_mu.bin` | 140 ms | punch-kick · crisp-snare · crisp-hat · snap-clap · tom · conga · cowbell · rim |  |
| 61 | Neo-Soul | `61_neosoul_mu.bin` | 170 ms | warm-kick · warm-snare · brush-hat · snap-clap · soft-tom · conga · bell · rimshot |  |
| 62 | Disco | `62_disco_mu.bin` | 300 ms | warm-kick · snare · bright-hat · clap · syndrum · conga · cowbell · rim |  |
| 63 | Gospel Chops | `63_gospel_mu.bin` | 140 ms | punch-kick · crack-snare · crisp-hat · clap · rack-tom · floor-tom · cowbell · rim |  |
| 64 | Post-Punk / Darkwave | `64_postpunk_mu.bin` | 120 ms | tight-kick · bright-snare · thin-hat · clap · rack-tom · floor-tom · metal-ping · rim |  |
| 65 | Goth Rock (drum machine) | `65_gothrock_mu.bin` | 100 ms | hard-kick · huge-snare · machine-hat · clap · rack-tom · floor-tom · metal-ping · rim |  |
| 66 | New Wave | `66_newwave_mu.bin` | 130 ms | bright-kick · snappy-snare · tight-hat · clap · tom · conga · cowbell · rim |  |
| 67 | Coldwave / Minimal Wave | `67_coldwave_mu.bin` | 90 ms | thin-kick · noise-snare · tick-hat · thin-clap · tin-tom · thin-conga · cheap-cowbell · rim |  |
| 68 | Industrial (early) | `68_industrial_mu.bin` | 90 ms | distorted-kick · harsh-snare · crushed-hat · clap · war-tom · metal-hit · anvil · metal-rim |  |
| 69 | Shoegaze / Dream Pop | `69_shoegaze_mu.bin` | 450 ms | round-kick · roomy-snare · washy-hat · soft-clap · rack-tom · floor-tom · crash-wash · rim | cowbell trimmed to 1.27 s |
| 70 | Krautrock / Motorik | `70_motorik_mu.bin` | 150 ms | round-kick · dry-snare · hat · clap · rack-tom · floor-tom · ride-bell · rim |  |
| 71 | Indie Bedroom Pop | `71_bedroompop_mu.bin` | 160 ms | soft-kick · papery-snare · dull-hat · snap-clap · toy-tom · soft-conga · toy-cowbell · rim |  |
| 72 | Synthwave / Outrun | `72_synthwave_mu.bin` | 160 ms | punchy-kick · gated-snare · bright-hat · clap · gated-rack-tom · gated-floor-tom · gated-crash · rim |  |
| 73 | Vaporwave | `73_vaporwave_mu.bin` | 200 ms | slowed-kick · slowed-snare · dull-hat · slowed-snap · slowed-tom · slowed-conga · bell · rim |  |
| 74 | Darksynth | `74_darksynth_mu.bin` | 100 ms | distorted-kick · crushing-snare · harsh-hat · clap · distorted-rack-tom · distorted-floor-tom · distorted-crash · rim |  |
| 75 | City Pop | `75_citypop_mu.bin` | 170 ms | punchy-kick · crisp-snare · crisp-hat · clap · tom · conga · cowbell · rim |  |
| 76 | Chillwave | `76_chillwave_mu.bin` | 260 ms | soft-kick · warm-snare · hazy-hat · soft-clap · soft-tom · soft-conga · bell · rim |  |
| 77 | Hyperpop | `77_hyperpop_mu.bin` | 90 ms | crushed-kick · pitched-snare · crushed-hat · pitched-clap · bubbly-tom · zap · ping · rim |  |
| 78 | Future Funk | `78_futurefunk_mu.bin` | 240 ms | filtered-kick · filtered-snare · filtered-hat · filtered-clap · tom · conga · cowbell · rim |  |
| 79 | Chiptune / 8-bit Game Music | `79_chiptune_mu.bin` | 60 ms | noise-kick · noise-snare · noise-hat · noise-clap · square-blip · triangle-blip · coin · tick |  |
| 80 | IDM | `80_idm_mu.bin` | 70 ms | micro-kick · glitch-snare · digital-hat · granular-clap · fm-blip · bleep · glass-ping · click |  |
| 81 | Glitch | `81_glitch_mu.bin` | 120 ms | sub-kick · crush-snare · fm-metal · grain-clap · blip · droplet · swell · impulse |  |
| 82 | Crunch Breaks | `82_crunchbreaks_mu.bin` | 80 ms | Break Kick Crunch · Break Snare Crunch · Break Hat · Reverse Snare · Break Tom Crunch · Acid Blip · Jazz Ride · Rim Crunch | cowbell trimmed to 1.27 s |
| 83 | Polyrhythm / Odd Meter | `83_oddmeter_mu.bin` | 90 ms | dry-kick · dry-snare · hat · clap · tom · hand-drum · woodblock · cross-stick |  |
| 84 | Musique Concrète Kit | `84_concrete_mu.bin` | 110 ms | table-thump · paper-rip · key-jingle · cutlery · saucepan · bottle · mug-clink · pen-click |  |
| 85 | Circuit-Bent / Broken Machine | `85_circuitbent_mu.bin` | 60 ms | bent-kick · corrupted-snare · glitched-hat · reversed-snare · toy-tom · voice-chip · broken-bell · pop |  |
| 86 | Ambient Percussion | `86_ambient_mu.bin` | 220 ms | felt-kick · brush-swish · shimmer · finger-snap · frame-drum · water-drop · singing-bowl · wood-tick | cowbell trimmed to 1.27 s |
| 87 | Metallic / Junk Percussion | `87_junk_mu.bin` | 80 ms | oil-drum · trash-lid · chain-rattle · spring-boing · pipe · tin-can · brake-drum · bolt |  |
| 88 | Body Percussion / Beatbox | `88_beatbox_mu.bin` | 70 ms | mouth-kick · k-snare · ts · hand-clap · chest-slap · click-pop · stomp · lip-pf |  |
| 89 | Orchestral Percussion | `89_orchestral_mu.bin` | 400 ms | concert-bass-drum · concert-snare · suspended-cymbal · clash-cymbals · timpani · low-timpani · tam-tam · triangle | clap trimmed to 1.27 s; cowbell trimmed to 1.27 s |
| 90 | Tape-Saturated / Cassette Kit | `90_tape_mu.bin` | 90 ms | tape-kick · tape-snare · tape-hat · tape-clap · tape-tom · tape-conga · tape-cowbell · tape-rim |  |
| 91 | Fills & Transitions Library | `91_fills_mu.bin` | 110 ms | kick · snare · hat · clap · rack-tom · floor-tom · crash · rim | cowbell trimmed to 1.27 s |
| 92 | Intros / Outros / Breakdowns | `92_arrange_mu.bin` | 110 ms | kick · snare · hat · clap · rack-tom · floor-tom · crash · rim | cowbell trimmed to 1.27 s |
| 93 | Click & Metronome Kit | `93_click_mu.bin` | 30 ms | accent-beep · beat-beep · tick · clap · beep · woodblock · bar-bell · sync-pulse |  |
| 94 | Percussion-Only Layers | `94_perclayers_mu.bin` | 90 ms | kick · snare · hat · clap · bongo · conga · cowbell · clave |  |
