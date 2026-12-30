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

> These are my quality-of-life (QoL) patches for the official English, Spanish, Korean and Simplified Chinese versions of Jessie & James Edition.

## New: Play as Jessie (23 December 2026)

I've added Jessie as an alternate playable character in all four QoL patches for the official v1.2 releases! When starting a new game, you'll be asked who you want to play as after the Hard Mode question. James is still the default. Choosing Jessie changes the player sprite, names, dialogue, text colours and Wobbuffet's lines, and gives her her own battle backsprite. The choice is locked for that save.

Please note that this has not been tested end to end, so some peculiarities may remain. Please let me know how you go either way! [Report a bug or leave feedback](https://tally.so/r/M1N2oE).

I've also redrawn the PokéRail station signs in English, Korean and Simplified Chinese to match the localised town names. The Spanish signs are unchanged.

To try Jessie, apply the new patch to the matching updated official v1.2 ROM below and start a new game. Back up your existing ROM and save first. The old v1.1 QoL and the earlier QoL patch for the first v1.2 release do not include Jessie. The English browser patcher now updates either official v1.2 release and the earlier v1.2 QoL builds to the current Jessie version. The [optional v1.1 to Jessie upgrade](site/patches/Jessie_James_English_v1.1_to_Playable_Jessie.html) is separate because v1.2 changes the save layout. The previous four-language patches are [still available here](https://github.com/xbaconator9000x/Unofficial-Jessie-James-Edition-English-Translation/tree/0744a7e3700b9d3ac8894f0664e74638d657591c/site/patches).

## Releases

The first v1.2 builds didn't save properly. I found the cause and sent the fix to MrNightology, who added it to all four official downloads. The current patches are for those updated ROMs. If your English v1.2 ROM is the first release (`89DA40B6`), the browser patcher applies a single current Jessie patch that includes the save fix. If your ROM is otherwise unrecognised, get a fresh copy from the official release.

| Edition | Official v1.2 ROM | BPS patch | Browser patcher |
| --- | --- | --- | --- |
| Official English | `Pokémon_Team_Rocket_Jessie__James_English_v1.2.gba` (CRC32 `847DA691`) | [Download](site/patches/Jessie_James_English_QoL_v1.2.bps) | [Open](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#official) |
| Español | `Team Rocket Jessie&James FINAL v1.2.gba` (CRC32 `8EC990ED`) | [Download](site/patches/Jessie_James_Spanish_QoL_v1.2.bps) | [Open](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#spanish) |
| 한국어 | `Team_Rocket_JessieJames_v1.2_한국어.gba` (CRC32 `9526CB68`) | [Download](site/patches/Jessie_James_Korean_QoL_v1.2.bps) | [Open](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#korean) |
| 简体中文 | `Team_Rocket_Jessie_James_v1_2_简体中文.gba` (CRC32 `F594C1EE`) | [Download](site/patches/Jessie_James_Chinese_QoL_v1.2.bps) | [Open](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#chinese) |

The current Jessie update output CRC32s are `FB4F95C8` (English), `7072405A` (Spanish), `0F06B3EA` (Korean) and `FD09B131` (Simplified Chinese). The web patchers accept the previous v1.2 Jessie releases for updating.

<details>
<summary>Older English and Spanish patches</summary>

**Official English QoL v1.04**: v1.1 source CRC32 `9ED6BE84`, QoL output `872A3AAE`. [Download v1.1 BPS](downloads/jessie-james-official-english-qol-v1.04-872a3aae.bps).

**Spanish QoL v1.04**: v1.1 source CRC32 `805E24CA`, QoL output `2EB1C266`. [Download v1.1 BPS](downloads/jessie-james-spanish-qol-v1.04-2eb1c266.bps).

[Earlier v1.2 save-fix release](https://github.com/xbaconator9000x/Unofficial-Jessie-James-Edition-English-Translation/releases/tag/v1.05) · [v1.04 changelog](docs/RELEASE-v1.04.md#changelog)

</details>

## Official English + QoL

Use the updated official English v1.2 ROM: `Pokémon_Team_Rocket_Jessie__James_English_v1.2.gba` (CRC32 `847DA691`). Choose it in the [English browser patcher](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#official), then patch and download. To patch manually, apply the [English BPS](site/patches/Jessie_James_English_QoL_v1.2.bps) to that same ROM. The official translation stays intact. The English update also fixes the Battle Mode and Rare Candy descriptions. If you have an earlier English QoL build (`9D8122BB`, `0335510A` or `8F8AE9FA`), select it in the browser patcher for the full checked update chain. If you have the previous `24F8715A` build, [use this update](site/patches/Jessie_James_English_QoL_v1.2_24F8715A_to_FB4F95C8.bps) or the browser patcher. Start a new game to choose Jessie; your existing save is not edited by the patch.

## Convert a v1.1 save

v1.2 changed the save layout. The converter moves the story flags when bringing a v1.1 save across, whether it came from an official or QoL version, in any language. It won't change your original save or recover progress the old save bug already lost.

Download [jj_save_convert.py](site/patches/jj_save_convert.py) and run:

```sh
python3 jj_save_convert.py OLD.sav NEW.sav
```

## Prefer to play español?

Si prefieres jugar a la versión original en español, he preparado un parche con mis mejoras de calidad de vida. El objetivo es mantener el juego de MrNightology en español y añadir esas mejoras, no hacer una nueva traducción.

**Modo difícil opcional** -- He escrito scripts propios para mejorar la IA de los entrenadores, he ampliado sus equipos y he dado más variedad a sus movimientos, sin subir los niveles ni imponer restricciones al jugador.

**Otras mejoras incluidas** -- Modos de combate Clásico y Moderno (con división físico/especial, habilidades actualizadas y MT reutilizables en Moderno), EXP. ALL opcional, estadísticas de naturaleza diferenciadas por colores, información de movimientos al pulsar L e indicadores de efectividad, Mentas de Naturaleza, Chapas Plateadas y Doradas, bayas que reducen los EV, los seis objetos Power para entrenar EV, lectores de EV e IV en la base del Team Rocket, mayor capacidad de la Mochila y precios de hasta cinco cifras.

La versión para la v1.2 oficial incluye todas las mejoras del parche inglés. Ahora puedes elegir a Jessie o James al iniciar una partida nueva, después de la pregunta sobre el modo difícil. Es una función experimental; todavía no se ha probado de principio a fin. También corrige el modo difícil y la opción de combate Moderno en español.

Utiliza la ROM oficial en español `Team Rocket Jessie&James FINAL v1.2.gba` (CRC32 `8EC990ED`). Selecciónala en el [parcheador en español](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#spanish), aplica el parche y descarga la ROM. Si prefieres hacerlo de forma manual, usa el [parche BPS en español](site/patches/Jessie_James_Spanish_QoL_v1.2.bps).

La v1.2 oficial ya incluye la corrección del guardado. Si vienes de la v1.1, usa el [conversor de partidas](#convert-a-v11-save).

## 한국어 + QoL

공식 한국어판에 편의 기능을 추가한 패치입니다. 새 게임에서 하드 모드 선택 후 제시와 제임스 중에서 선택할 수 있습니다. 실험적인 기능이며 전체 게임 플레이 검증은 아직 완료되지 않았습니다.

**선택형 하드 모드** -- 트레이너 AI를 개선하고 포켓몬과 기술 구성을 조정했습니다. 레벨을 올리거나 플레이에 제한을 두지는 않았습니다.

**그 밖의 편의 기능** -- 클래식과 모던 배틀 모드(모던 모드에서는 물리·특수 분리, 갱신된 특성, 기술머신 재사용), 켜고 끌 수 있는 EXP. ALL, 성격에 따른 능력치 색상, L 버튼으로 보는 기술 정보와 상성 표시, 성격 민트, 은왕관과 금왕관, 노력치를 낮추는 나무열매, 파워 도구 6종, 로켓단 본부의 노력치·개체값 확인, 넓어진 가방과 다섯 자리 상점 가격.

아래 공식 v1.2 ROM을 사용하세요. 저장 수정이 이미 적용된 버전입니다. `Team_Rocket_JessieJames_v1.2_한국어.gba` (CRC32 `9526CB68`). [한국어 패치 적용](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#korean) · [BPS 패치 다운로드](site/patches/Jessie_James_Korean_QoL_v1.2.bps).

v1.1에서 가져오는 세이브는 변환해야 합니다. [jj_save_convert.py](site/patches/jj_save_convert.py)

한국어 QoL 문구는 제가 번역했습니다. 한국어 원어민의 수정 제안을 환영합니다.

## 简体中文 + QoL

这个补丁为官方简体中文版加入便利功能。开始新游戏时，在困难模式选项之后可以选择武藏或小次郎。此功能尚未完成全流程测试。

**可选困难模式** -- 改进了训练家 AI，调整了队伍和招式，不靠提高等级或限制玩家来增加难度。

**其他便利功能** -- 经典和现代对战模式（现代模式区分物理与特殊招式，更新特性效果，招式学习器可重复使用）、可开关的 EXP. ALL、用颜色标示性格影响的能力、按 L 查看招式详情、属性克制提示、性格薄荷、银色和金色王冠、降低努力值的树果、六种力量道具、火箭队总部的努力值和个体值查询、更大的背包和五位数商品价格。

请使用下方列出的官方 v1.2 ROM。该版本已修复存档问题。 `Team_Rocket_Jessie_James_v1_2_简体中文.gba` (CRC32 `F594C1EE`). [应用简体中文补丁](https://xbaconator9000x.github.io/Unofficial-Jessie-James-Edition-English-Translation/#chinese) · [下载 BPS 补丁](site/patches/Jessie_James_Chinese_QoL_v1.2.bps).

从 v1.1 迁移的存档需要先转换。 [jj_save_convert.py](site/patches/jj_save_convert.py)

简体中文 QoL 文本是我翻译的，欢迎母语玩家提出修改建议。

## What is Jessie & James Edition?

*Pokémon Team Rocket: Jessie & James Edition* is an original FireRed-based game by MrNightology, first released in Spanish. In the original game, you play as James alongside Jessie and Meowth. My latest QoL patches also let you play as Jessie.

After another failed attempt to steal Pikachu, a Delibird arrives with a message from Giovanni. The trio return to Kanto to carry out Team Rocket missions. Expect to steal Pokémon and items, investigate places and get in other people's way. I won't spoil the missions themselves.

The game covers **Kanto and Johto**. It also includes the Battle Subway, shop robberies, a day/night cycle, dynamic overworld palettes, a Black/White-style Repel system, Ruins of Alph puzzles, region-specific wild Pokémon music, extra trainer themes, expanded overworld and music tables, dynamic healing locations and VS bars.

[View MrNightology's original Spanish release](https://www.whackahack.com/juegos/pokemon-team-rocket-jessie-james/).

<a id="translation"></a>

## Quality of life features

These are my additions, independent of MrNightology’s original game and RasenVolt’s official translation.

### Quality of life

These are the gameplay options and conveniences I've added across all four editions:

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

If you encounter a bug with any QoL patch, please use the form below.

If you find something, [submit a private bug report](https://tally.so/r/M1N2oE). Screenshots or a short video help, especially if you can include the location, emulator, patch version and how to reproduce it.

No sign-in or personal details needed. Reports and attachments aren't public. Please don't upload ROMs or patches.

## Changelog

### Jessie update -- 23 December 2026

- Alternate playable Jessie, selected when starting a new game, across all four official v1.2 editions.
- Jessie-specific battle backsprite, player graphics, dialogue, names, text colours and Wobbuffet lines.
- Localised PokéRail station signs for English, Korean and Simplified Chinese.
- Experimental character option: full campaign playthroughs are still untested.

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

