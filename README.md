<p align="center">
  <a href="#art-credit">
    <img src="site/media/jessie-james-logo-snowmudk99.webp" alt="Jessie & James fan logo with Rocket R, by SnowMudK99" width="320">
  </a>
</p>

<h1 align="center">Pokémon Team Rocket: Jessie & James Edition</h1>

<p align="center"><strong>Quality of Life (QoL) Improvements</strong></p>

<p align="center">
  <a href="https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/"><strong>Visit the Team Rocket website</strong></a>
  &nbsp;|&nbsp;
  <a href="https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#official"><strong>Official English QoL</strong></a>
  &nbsp;|&nbsp;
  <a href="https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#spanish">Español QoL</a>
  &nbsp;|&nbsp;
  <a href="https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#changelog">Changelogs</a>
  &nbsp;|&nbsp;
  <a href="https://tally.so/r/M1N2oE">Submit a private bug report</a>
</p>

---

> Now that RasenVolt's official English translation is available, I'm only offering quality-of-life (QoL) upgrades for the official English translation and the original Spanish ROM hack.

## Releases

**[QoL v1.05](https://github.com/xbaconator9000x/Unofficial-Jessie-James-Edition-English-Translation/releases/tag/v1.05) -- 13 December 2026**

QoL v1.05 is for the English and Spanish v1.2 ROMs. Both QoL patches include the save fix. The existing v1.1 downloads are still QoL v1.04 and haven’t changed. Pick your language and ROM in the browser patcher and it detects the version automatically.

| Edition | Required base ROM | BPS patch | Browser patcher |
| --- | --- | --- | --- |
| **Official English QoL v1.04** | RasenVolt's official English v1.1 (`9ED6BE84`) or a supported earlier official English QoL build | [Download](downloads/jessie-james-official-english-qol-v1.04-872a3aae.bps) | [Official English QoL](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#official) |
| **Spanish QoL v1.04** | Spanish FINAL v1.1 (`805E24CA`) or supported earlier Spanish QoL versions | [Download full patch](downloads/jessie-james-spanish-qol-v1.04-2eb1c266.bps) | [Español QoL](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#spanish) |

The full BPS patches are for the original ROMs listed above. If you're updating an earlier patched version, use the appropriate browser patcher or see the [v1.04 release notes and incremental patches](docs/RELEASE-v1.04.md).

The official English QoL patch retains RasenVolt's dialogue, original translation scripting and splash screen, with my QoL features, applicable fixes and Team Rocket theme music added. You'll need to get the [official English release](https://x.com/TeamRocketGBA/status/2126289020783096072?a=-cS06P4WTo4NdA5naok&s=19) first.

The output CRC32 values are `872A3AAE` (official English QoL) and `2EB1C266` (Spanish QoL). The browser patchers verify compatibility and apply the patch locally on your device. Keep backups of your original ROM and save. No pre-patched ROMs are distributed here.

### Official English v1.2 save fix

The official English v1.2 ROM can't save properly without a fix. After the [English browser patcher](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#official) detects v1.2, choose **Save fix only** or **QoL v1.05 + save fix**. Both start from the unpatched official English v1.2 ROM (CRC32 `89DA40B6`). Apply one, not both.

Get the standalone BPS files and optional v1.1 save converter from the [v1.2 release](https://github.com/xbaconator9000x/Unofficial-Jessie-James-Edition-English-Translation/releases/tag/v1.05). The converter cannot restore flags already lost to the v1.1 progression bug or recover junk saves made on unpatched v1.2. I tested saving, loading and a converted save in an emulator, not a full v1.2 playthrough.

## Prefer to play español?

Si prefieres jugar a la versión original en español, he preparado un parche con mis mejoras de calidad de vida. El objetivo es mantener el juego de MrNightology en español y añadir esas mejoras, no hacer una nueva traducción.

**Modo difícil opcional** -- He escrito scripts propios para mejorar la IA de los entrenadores, he ampliado sus equipos y he dado más variedad a sus movimientos, sin subir los niveles ni imponer restricciones al jugador.

**Otras mejoras incluidas** -- Modos de combate Clásico y Moderno (con división físico/especial, habilidades actualizadas y MT reutilizables en Moderno), EXP. ALL opcional, estadísticas de naturaleza diferenciadas por colores, información de movimientos al pulsar L e indicadores de efectividad, Mentas de Naturaleza, Chapas Plateadas y Doradas, bayas que reducen los EV, los seis objetos Power para entrenar EV, lectores de EV e IV en la base del Team Rocket, mayor capacidad de la Mochila y precios de hasta cinco cifras.

Novedades de v1.04: correcciones de errores, mejoras de IA y clases de entrenadores, restauración de la localización oficial en español de textos de movimientos, habilidades, Pokédex y mensajes de combate, y correcciones de los gráficos de la interfaz. Los textos originales de MrNightology se mantienen.

[Ver las mejoras de la versión en español](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#spanish).

Utiliza la ROM original FINAL v1.1 en español (CRC32 `805E24CA`), la versión española QoL v1.0 (`7C042814`), cualquiera de las versiones QoL v1.02 (`0486144D` o `58F089B9`), la versión QoL v1.03 (`222A0072`) o la compilación anterior de QoL v1.04 (`1C4A1771`). El resultado QoL v1.04 permanece en español (CRC32 `2EB1C266`). El parche es independiente de la traducción inglesa. No envíes ROMs ni archivos de guardado.

### Corrección del guardado para la v1.2 en español

La v1.2 original en español tampoco guarda bien la partida. He añadido un parche que lo corrige y una versión del parche QoL que ya incluye esa corrección.

- [Solo la corrección del guardado](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/patches/Jessie_James_Spanish_v1.2_save_fix.bps)
- [QoL v1.05 con la corrección del guardado](https://github.com/xbaconator9000x/Unofficial-Jessie-James-Edition-English-Translation/releases/tag/v1.05)

Aplica solo uno a la v1.2 original en español (CRC32 `836E76CA`). El [parcheador en español](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#spanish) la detecta y te deja elegir. La v1.1 no cambia. El parche no recupera partidas que la v1.2 original no guardó bien. El conversor de partidas en inglés no es para la versión en español.

## What is Jessie & James Edition?

*Pokémon Team Rocket: Jessie & James Edition* is an original FireRed-based game by MrNightology, first released in Spanish. You play as James alongside Jessie and Meowth.

After another failed attempt to steal Pikachu, a Delibird arrives with a message from Giovanni. The trio return to Kanto to carry out Team Rocket missions. Expect to steal Pokémon and items, investigate places and get in other people's way. I won't spoil the missions themselves.

The game covers **Kanto and Johto**. It also includes the Battle Subway, shop robberies, a day/night cycle, dynamic overworld palettes, a Black/White-style Repel system, Ruins of Alph puzzles, region-specific wild Pokémon music, extra trainer themes, expanded overworld and music tables, dynamic healing locations and VS bars.

[View MrNightology's original Spanish release](https://www.whackahack.com/juegos/pokemon-team-rocket-jessie-james/).

<a id="translation"></a>

## Quality of life features

These are my additions, independent of MrNightology’s original game and RasenVolt’s official translation.

### Quality of life

These are the gameplay options and conveniences I've added across both editions:

- **Classic / Modern battles** -- Choose the original Gen 3 battle mechanics or the physical/special split and updated ability effects. TMs remain single-use in Classic Mode and are reusable in Modern Mode.
- **Optional Hard Mode** -- Smarter trainer AI, revised teams and more strategic battles without simply raising enemy levels.
- **EXP. ALL** -- A Key Item that can be switched on or off.
- **Nature colours** -- Increased stats appear in red and decreased stats in blue on Pokémon summary screens.
- **Move details** -- Press L during move selection to see the description, power, accuracy and physical/special category.
- **Effectiveness indicators** -- See how effective a move will be against your opponent.
- **Nature Mints and Bottle Caps** -- Ways to adjust your Pokémon's nature and improve their IVs, including Gold Bottle Caps.
- **EV training items** -- EV-reducing berries and all six Power items: Power Anklet, Band, Belt, Bracer, Lens and Weight.
- **EV and IV readers** -- Available through the scientists at Rocket HQ.
- **Expanded Bag storage** -- More room for items.
- **Five-digit prices** -- The shop display supports larger prices.

### Other additions

I've also added a looping version of the Team Rocket motto theme to the title screen.

If you find any bugs with the QoL patches, please use the [bug report form](#testing-and-bug-reports). Screenshots and a `.sav` file are especially helpful.

## Original Spanish Screenshots

These are screenshots from MrNightology's original Spanish version.

<p align="center">
  <a href="https://www.whackahack.com/juegos/pokemon-team-rocket-jessie-james/">
    <img src="https://i.imgur.com/dzyKZbR.png" alt="Original Spanish Jessie & James Edition gameplay screenshots" width="720">
  </a>
</p>

<details>
<summary>Original Spanish release -- Battle Subway map</summary>

<p align="center">
  <img src="https://i.imgur.com/XZrC1aW.png" alt="Battle Subway map from the original Spanish release" width="720">
</p>

</details>

## Fan art and emulator box art

<p align="center">
  <a href="#art-credit">
    <img src="site/media/jessie-james-cover-snowmudk99.jpg" alt="Unofficial GBA box art for Pokémon Team Rocket: Jessie & James Edition" width="320">
  </a>
</p>

Download for use in emulators that use GBA cover art.

[Download artwork (ZIP)](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/media/jessie-james-fan-art-pack.zip)

Includes:
- GBA box art (JPG)
- Logo with Rocket R (WEBP)
- Logo without Rocket R (WEBP)

## Privacy and site statistics

The website records anonymous visits and counts when a verified patch or ROM download is **started**. Those counts aren't confirmed downloads or unique players. No ROMs, patches or save files are uploaded through the patcher. Details about the counters and their configuration are in [website maintenance](docs/WEBSITE_ANALYTICS.md).

## Testing and Bug Reports

If you encounter a bug with either QoL patch, please use the form below.

If you find something, [submit a private bug report](https://tally.so/r/M1N2oE). Screenshots or a short video help, especially if you can include the location, emulator, patch version and how to reproduce it.

No sign-in or personal details needed. Reports and attachments aren't public. Please don't upload ROMs or patches.

## Changelog

### QoL v1.04 -- 28 November 2026

- Support for the official English translation by RasenVolt. All previous QoL features and applicable bug fixes are included; the official translation and original splash screen are retained, with the Team Rocket theme music.
- Additional bug fixes, trainer AI enhancements and trainer class reclassifications.
- Spanish QoL:
  - Restored official Spanish localisation for previously English text, including moves, abilities, Pokédex entries and battle messages. MrNightology’s original Spanish text remains unchanged.
  - Repaired UI graphics to use official Spanish localisation.
- Previous QoL features and applicable bug fixes included in both editions.

### QoL v1.03 -- 22 November 2026

- Expanded bag item storage
- Added Power items for EV training (Power Anklet, Band, Belt, Bracer, Lens, and Weight)
- Fixed EV/IV reader glitch
- Repaired movement pointer/dialogue overlap which would cause CTD.

### QoL v1.02 -- 21 November 2026

- Fixed pick-up table bug
- Updated move description text wrapping
- Added Oak battle to boss pool for improved combat AI in HARD mode.
- Prices tweaked for Modern mode reuseable TMs
- Prices tweaked for vitamins
- MAJOR QOL additions:
  - Nature mints
  - Bottle caps and Golden bottle caps
  - Restored function to EV berries
  - IV and EV readers (Rocket HQ Scientists)
  - Expanded price list to five-digits

### QoL v1.01 -- 20 November 2026

- Fixed graphical issue during blast-off sequence
- Corrected byte allocation overlap for EXP. ALL and Hard mode
- Corrected game-breaking freeze in Oak's lab.

### QoL v1.0 -- 17 November 2026

- Classic and Modern battle options, nature colours, move details and effectiveness indicators, and title music.

[Full v1.04 changelog and incremental download links](docs/RELEASE-v1.04.md#changelog).

## Credits

Full credit for the original game, story, maps, artwork and gameplay goes to **MrNightology and the original project's contributors**.

Official English translation -- [RasenVolt](https://x.com/RasenVolt). [Official English release](https://x.com/TeamRocketGBA/status/2126289020783096072?a=-cS06P4WTo4NdA5naok&s=19).

QoL additions and patcher maintenance -- [@xbaconator9000x](https://github.com/xbaconator9000x).

<a id="art-credit"></a>
Box art and logos -- **u/SnowMudK99**, used with permission.

Unofficial fan project. Not endorsed by the original developer.

Small Team Rocket R icons and the website favicon are sourced from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Team_Rocket_Logo.svg). Original Spanish screenshots are from [MrNightology's release](https://www.whackahack.com/juegos/pokemon-team-rocket-jessie-james/).

