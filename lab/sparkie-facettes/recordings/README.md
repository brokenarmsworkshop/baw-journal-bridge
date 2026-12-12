# Dans le souffle du Bridge

Étude séparée, à 80 BPM. Cinq boucles de 24 secondes partagent une horloge Web Audio. Une sixième piste de trois secondes résout la phrase de l’agent. Les commandes de la carte changent le mix pendant la lecture. La sauvegarde et la tâche sont simulées.

Le rendu combine le vent de Gravity Sound (Wikimedia Commons, CC BY 4.0, extrait monté et fondu), la voix fredonnée de PSsoundproject (Wikimedia Commons, CC0, extraits réaccordés) et des violoncelles et claves de VSCO 2 Community Edition (CC0, commit 440300901dfe9275fd84e0b7763af1f8443ae62e). Les crédits et les liens vers les licences figurent dans le lecteur.

Pour reproduire les Ogg avec Python, NumPy et FFmpeg, exécuter `python3 render.py /chemin/vers/les-prises`. Noms attendus : wind.wav, hum.wav, wood.wav et les prises susvib v1 de Cello Section renommées cello-{D2,F2,A2,C3,E3,G3,B3,D4}.wav. Le fichier wood.wav correspond à Percussion/Claves1_Hit_v1_rr1_Sum.wav.

## Provenance des Ogg distribués

- [Leaves in the wind (Gravity Sound)](https://commons.wikimedia.org/wiki/File:Leaves_in_the_wind_(Gravity_Sound).wav), Gravity Sound, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). `air.ogg` est découpé, atténué, fondu et réencodé. Cette piste dérivée est distribuée sous CC BY 4.0.
- [Woman humming a nondescript tune](https://commons.wikimedia.org/wiki/File:Woman_humming_a_nondescript_tune.wav), PSsoundproject, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Des fragments sont découpés, transposés et arrangés dans `human.ogg`.
- [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e), Versilian Studios et contributeurs, [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE). Prises de violoncelles et de claves utilisées pour `supports.ogg`, `agent.ogg`, `gestures.ogg` et `ending.ogg`. Les prises sont arrangées et mixées pour la scène.
