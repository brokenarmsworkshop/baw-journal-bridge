# La graine prend corps

Scène originale de seize mesures à 96 BPM et deux secondes de résonance. Les six pistes stéréo Ogg Vorbis commencent ensemble et durent 42 secondes. Chaque piste est téléchargeable dans le lecteur. La sauvegarde, le versement et le cycle de la tâche sont scénarisés. Ils ne déclenchent aucune action réelle.

Rendu local avec FluidSynth 3, FFmpeg et la banque échantillonnée TimGM6mb (Tim Brechbill et David Bolton, GPL-2, paquet Debian timgm6mb-soundfont). La banque n’est pas incluse. On peut rendre les pistes avec une autre banque General MIDI en passant son chemin à render.py. Les sons correspondent aux programmes de cette banque et servent à écouter l’arrangement de démonstration.

Les Ogg de cet essai sont à rendre localement. Depuis la racine du dépôt, exécuter `python3 lab/sparkie-facettes/stems/render.py` avec FluidSynth 3, FFmpeg et TimGM6mb installés, puis ouvrir `/stems/` sur le serveur du laboratoire. Pour utiliser une autre banque General MIDI, passer son chemin en premier argument.
