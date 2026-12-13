QoL v1.05 is for the original English and Spanish v1.2 ROMs. Both versions of the game have a save bug, so I've included the fix in both QoL patches. If you only want to fix saving, grab the standalone save fix for your language instead. Apply one patch, not both.

The v1.1 QoL patches are still v1.04. If you already installed either of the v1.2 QoL patches from the earlier releases, there's nothing new to install. The patch files do the same thing under the v1.05 name.

- **English v1.2:** use the unpatched official English ROM (CRC32 `89DA40B6`).
- **Español v1.2:** usa la ROM original en español, sin parchear (CRC32 `836E76CA`). Elige **solo la corrección del guardado** o **QoL v1.05 con la corrección incluida**. No necesitas los dos. El parche no recupera partidas que la v1.2 original no guardó bien.

The browser patcher works out which version you have. Saves from unpatched v1.2 can't be recovered, and saves made on fixed v1.2 won't work on unpatched v1.2.

The separate **English v1.1 save converter** copies your save and moves the extended story flags to where fixed v1.2 expects them. It doesn't overwrite the original, and it can't restore flags lost to the v1.1 progression bug. It prints a note when it has to split a flag and variable that shared storage. It's for English saves only.

I've tested saving, loading and a converted save in an emulator on English v1.2, but I haven't done a full v1.2 playthrough.
