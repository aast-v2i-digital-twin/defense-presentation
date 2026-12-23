# Source asset inventory

The local source file is `Graduation Project 1 Presentation Secure Digital Twin for V2I (1).pptx`. Open XML inspection resolved the presentation’s slide list to 40 slides in 16:9 order. It found 8 embedded media parts, no native chart XML, 11 notes relationships and two backup slides. Camera summary tables are presentation graphic frames. Chart figures and hardware art are embedded images. Text and groups remain available in the local audit.

| Slide | Package media | Link | Size or format | Intended scene | Evidence | Distribution |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | image1.png | rId2 image | 1295×787 | reporting-problem source reserve | Original CAPMAS visual from source deck | Private review |
| 20 | image2.png | rId3 image | 1260×840 | simulation-setup, simulation-demo | Original OSM-derived map export | Local |
| 21 | image3.jpeg | rId3 image | 1280×720 | Source poster reserve | Original video poster | Private review |
| 21 | VAHeSyTUmmQ.mp4 | rId4 video and rId5 media, same file | 30.00 s, 1920×1080, 30 fps, H.264, silent | simulation-demo | Illustrative animation then original OMNeT++ run | Local |
| 27 | image4.png | rId2 image | 934×673 | camera-clips | Original benchmark traces, pending Morsy approval | Local |
| 28 | image5.png | rId3 image | 1083×740 | network-evaluation | Original packet-loss plot with uncertainty | Local |
| 28 | image6.png | rId4 image | 1083×740 | network-evaluation | Original log-scale p95 communication delay figure | Local |
| 32 | image7.jpeg | rId2 image | 1076×605 | vehicle-unit | Original enclosure design concept | Local |

Local means a rehearsal asset, without public-distribution approval. The V1 video SHA-256 is `b90ed1f315d1a0a081f93ff7ee0e9ca485864634067d654e26eb2fed02df2378`. Inspection sampled the video every two seconds and every quarter second near the cut. The native exhibit mirrors the map, three fields, two checks and accept/reject beats. The player seeks to 15.5 seconds in the byte-identical original so playback starts after the cut. The source itself labels the actual recording as 2×. The original enclosure’s top title includes a validation claim. The site frames its original exploded view and labels it as a design concept.

Run `python scripts/audit-pptx.py` from a checkout containing one source PPTX at the root. Pillow supplies image dimensions when installed. The script writes full slide relationships, text boxes, shape counts, note paragraph counts and media checksums to `private/pptx-audit/inventory.json` and copies original media to `private/pptx-audit/original-media/`. The note contents stay in the source. The public media allowlist contains the reviewed logos, local fonts and authored road illustration. The separate rehearsal allowlist in `scripts/rehearsal-evidence.ts` stages selected assets in `dist/presenter/evidence` for local use.
