# VALORYX Unity trial 0.2.3
A small trial of the game in Unity 6000.7.1f1 (URP): one lane, two towers a side, soldiers, Kaylor against a rival.
It is separate from the web game and does not replace it (app id `com.valoryx.unitytest`).

- `Build.Win` builds the Windows version, `Build.Apk` the Android one (needs SDK, NDK and JDK in `%USERPROFILE%\UnityAndroid`).
- `Valoryx.exe -shots=<folder>` plays by itself and saves pictures.
- State 0.2.3: lighter drawing (13k-triangle hero, capped picture size, no frame-pacing lock), skill aiming with cancel, tower range rings, voices and new sounds, cloth cloak, ragdolls, breaking towers. Windows build runs at 60 fps.
