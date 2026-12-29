# VALORYX Unity trial 0.4
A small trial of the game in Unity 6000.7.1f1 (URP): three lanes, 5 v 5 against the computer. Every hero is still Kaylor, in different cloak colours; no item shop yet.
It is separate from the web game and does not replace it (app id `com.valoryx.unitytest`).

- `Build.Win` builds the Windows version, `Build.Apk` the Android one (needs SDK, NDK and JDK in `%USERPROFILE%\UnityAndroid`).
- `Valoryx.exe -shots=<folder>` plays by itself and saves pictures.
- State 0.2.3: lighter drawing (13k-triangle hero, capped picture size, no frame-pacing lock), skill aiming with cancel, tower range rings, voices and new sounds, cloth cloak, ragdolls, breaking towers. Windows build runs at 60 fps.
- State 0.3: full map, bot AI, levels, recall, flash, bushes, minimap, win and loss. In 14 bot-only matches: 7 to 28 minutes, most between 8 and 13. `-sim=<file>` plays one such match without graphics.
- State 0.4: flash can be aimed, recall has its own effect and pose, the sword is carried in both hands, skill 1 slows. Jungle camps, two buffs, the dragon and the lord. 12 bot-only matches: 9 to 21 minutes, six wins a side.
