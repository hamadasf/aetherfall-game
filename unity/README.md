# VALORYX Unity trial 0.6
A small trial of the game in Unity 6000.7.1f1 (URP): three lanes, 5 v 5 against the computer, 21 heroes, gold and an item shop. Arabic and English.
It is separate from the web game and does not replace it (app id `com.valoryx.unitytest`).

- `Build.Win` builds the Windows version, `Build.Apk` the Android one (needs SDK, NDK and JDK in `%USERPROFILE%\UnityAndroid`).
- `Valoryx.exe -shots=<folder>` plays by itself and saves pictures.
- State 0.2.3: lighter drawing (13k-triangle hero, capped picture size, no frame-pacing lock), skill aiming with cancel, tower range rings, voices and new sounds, cloth cloak, ragdolls, breaking towers. Windows build runs at 60 fps.
- State 0.3: full map, bot AI, levels, recall, flash, bushes, minimap, win and loss. In 14 bot-only matches: 7 to 28 minutes, most between 8 and 13. `-sim=<file>` plays one such match without graphics.
- State 0.4: flash can be aimed, recall has its own effect and pose, the sword is carried in both hands, skill 1 slows. Jungle camps, two buffs, the dragon and the lord. 12 bot-only matches: 9 to 21 minutes, six wins a side.
- State 0.5: 21 heroes with their own models, weapons, three skills and a passive, a hall to choose one, gold, 38 items, team table, kill line. Two new heroes (Thane, Orrin); Nyra, Aylin and Borgan remade with finer models, painted from their own design pictures (`-shots=<folder with menu in its name>` films the hall, `-who=id,id` films only those heroes).

- State 0.6: mana (costs, regeneration, items, the blue keeper), skill levels learned with a cross, a ring of experience round the level up to 15, health bars marked by the thousand with shield and mana, the reach of every skill shown on press, twelve battle spells, seven emblems with talents, three builds for each hero. Arabic with its own letter joining (font Changa, SIL Open Font License). Lobby, five modes, team room, hero choice, preparation, store, backpack, collection, profile, match history, statistics, season and missions; everything is earned by playing and kept on the phone. `-play=<mode 0-4>` walks the whole way from lobby to lobby by itself.
