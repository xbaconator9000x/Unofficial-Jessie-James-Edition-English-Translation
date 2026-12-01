# Jessie & James Edition -- QoL v1.04

28 November 2026

The official English translation by **[RasenVolt](https://x.com/RasenVolt)** was released on 27 November. I've adapted the QoL features and bug fixes for that version, and the original Spanish ROM hack.

## Choose your version

Each patch requires a matching ROM. They're separate editions, not interchangeable patches.

| Patch | Required original ROM (CRC32) | Result CRC32 |
| --- | --- | --- |
| [Official English QoL v1.04](../downloads/jessie-james-official-english-qol-v1.04-872a3aae.bps) | Official English v1.1: `9ED6BE84` | `872A3AAE` |
| [Spanish QoL v1.04](../downloads/jessie-james-spanish-qol-v1.04-2eb1c266.bps) | Spanish FINAL v1.1: `805E24CA` | `2EB1C266` |

The official English QoL patch retains RasenVolt's translation, original scripting and original splash screen. I've included the Team Rocket theme music over the splash screen, along with the QoL additions and applicable fixes.

### Changelog

#### v1.04 -- 28 November 2026

- Added support for the official English translation by RasenVolt.
- Additional bug fixes, trainer AI improvements and trainer class reclassifications across the editions.
- Spanish QoL: restored official Spanish localisation for English text artifacts (moves, abilities, Pokédex entries and battle messages), without changing MrNightology's own Spanish text.
- Spanish QoL: repaired UI graphics to use official Spanish localisation, including HP/status labels, type icons, level labels and naming-screen buttons.
- All previous QoL features carried forward, including the optional Classic/Modern battle modes, the physical/special split in Modern, reusable TMs in Modern, improved optional Hard Mode, EXP. ALL, nature stat colours, move details and effectiveness indicators, Nature Mints, Bottle Caps, EV training items, EV/IV readers, expanded bag and five-digit prices.

### Upgrading an existing patched ROM

Use the BPS matching your input CRC32, or the existing edition-specific browser patcher. Back up the ROM and save first.

| Official English QoL input | Incremental patch |
| --- | --- |
| Earlier v1.04 `EF0BB0A2` | [Update](../downloads/jessie-james-official-english-qol-ef0bb0a2-to-v1.04-872a3aae.bps) |

| Spanish QoL input | Incremental patch |
| --- | --- |
| v1.0 `7C042814` | [Update](../downloads/jessie-james-spanish-qol-7c042814-to-v1.04-1c4a1771.bps) |
| v1.02 earlier `0486144D` | [Update](../downloads/jessie-james-spanish-qol-0486144d-to-v1.04-1c4a1771.bps) |
| v1.02 final `58F089B9` | [Update](../downloads/jessie-james-spanish-qol-58f089b9-to-v1.04-1c4a1771.bps) |
| v1.03 `222A0072` | [Update](../downloads/jessie-james-spanish-qol-222a0072-to-v1.04-1c4a1771.bps) |

For each Spanish QoL build in the table, apply the linked update to the earlier v1.04 build, then apply the following update to reach the latest build. The browser patcher handles both steps automatically.

| Spanish QoL input | Incremental patch |
| --- | --- |
| Earlier v1.04 `1C4A1771` | [Update](../downloads/jessie-james-spanish-qol-1c4a1771-to-v1.04-2eb1c266.bps) |

Both current complete patches and incremental updates are verified. No ROMs are distributed.

## Credits

- Original game -- **MrNightology** and the original project's contributors. [Official release information](https://www.pokecommunity.com/threads/pok%C3%A9mon-team-rocket-jessie-james-complete-v1-1.544565/).
- Official English translation -- **[RasenVolt](https://x.com/RasenVolt)**. [Official English translation](https://x.com/TeamRocketGBA/status/2126289020783096072?a=-cS06P4WTo4NdA5naok&s=19).
- QoL additions and patcher maintenance -- **xbaconator9000x**.

Unofficial enhancement project, not endorsed by the original developer.
