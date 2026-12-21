from pathlib import Path, PurePosixPath
from collections import Counter
from xml.etree import ElementTree as ET
import zipfile, json, posixpath, re, io, hashlib
try:
    from PIL import Image
except ImportError:
    Image = None
root=Path.cwd()
sources=sorted(root.glob("*.pptx"))
assert len(sources)==1, sources
out=root/"private"/"pptx-audit"
out.mkdir(parents=True, exist_ok=True)
ns={"p":"http://schemas.openxmlformats.org/presentationml/2006/main","a":"http://schemas.openxmlformats.org/drawingml/2006/main","r":"http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
with zipfile.ZipFile(sources[0]) as z:
    names=set(z.namelist())
    def xml(path):
        return ET.fromstring(z.read(path))
    def relationships(path):
        file=posixpath.join(posixpath.dirname(path),"_rels",posixpath.basename(path)+".rels")
        return {node.get("Id"):{
            "target":node.get("Target") if node.get("TargetMode")=="External" else posixpath.normpath(posixpath.join(posixpath.dirname(path),node.get("Target"))).lstrip("/"),
            "type":node.get("Type").rsplit("/",1)[-1],"external":node.get("TargetMode")=="External"
        } for node in xml(file)} if file in names else {}
    def get_text(unit):
        return ["".join(n.text or "" for n in p.findall(".//a:t",ns)).strip() for p in unit.findall(".//a:p",ns) if p.findall(".//a:t",ns)]
    pres=xml("ppt/presentation.xml")
    rels=relationships("ppt/presentation.xml")
    slides=[]
    allMedia=Counter()
    used=set()
    for i, item in enumerate(pres.findall("./p:sldIdLst/p:sldId",ns),1):
        path=rels[item.get("{"+ns["r"]+"}id")]["target"]
        doc=xml(path)
        sp=doc.find("./p:cSld/p:spTree",ns)
        r=relationships(path)
        boxes=[]
        for node in sp.iter("{"+ns["p"]+"}sp"):
            t=get_text(node)
            if t: boxes.append(t)
        media=[]
        for rid, rel in r.items():
            target=rel["target"]
            if target.startswith("ppt/media/") or rel["type"] in ("video","audio","media"):
                asset=rel|{"relationship":rid,"file":PurePosixPath(target).name}
                if target in names:
                    data=z.read(target)
                    used.add(target)
                    asset["bytes"]=len(data)
                    asset["sha256"]=hashlib.sha256(data).hexdigest()
                    if Image:
                        try:
                            with Image.open(io.BytesIO(data)) as image: asset["dimensions"]=list(image.size)
                        except OSError: pass
                media.append(asset)
                allMedia[asset["file"]]+=1
        note_targets=[rel["target"] for rel in r.values() if rel["type"]=="notesSlide"]
        note_count=sum(len(get_text(xml(note))) for note in note_targets if note in names)
        slides.append({"number":i,"slide":path,"boxes":boxes,"shapes":dict(Counter(n.tag.split("}")[-1] for n in sp)),
                       "media":media,"charts":[v["target"] for v in r.values() if v["type"]=="chart"],"notesParagraphs":note_count,
                       "relationships":r})
    result={"source":sources[0].name,"layout":pres.find("./p:sldSz",ns).attrib,"slides":slides,
            "mediaParts":sorted(n for n in names if n.startswith("ppt/media/")),
            "chartParts":sorted(n for n in names if re.search(r"ppt/charts/chart[0-9]+\.xml$",n)),
            "notesParts":len([n for n in names if re.search(r"ppt/notesSlides/notesSlide[0-9]+\.xml$",n)])}
    (out/"inventory.json").write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding="utf-8")
    media_dir=out/"original-media"
    media_dir.mkdir(exist_ok=True)
    wanted={*range(3,11),19,20,21,26,27,28,*range(31,39)}
    for slide in slides:
        if slide["number"] in wanted:
            for a in slide["media"]:
                if a["target"] in used:
                    (media_dir/a["file"]).write_bytes(z.read(a["target"]))
    print("SOURCE",result["source"],"slides",len(slides),"media parts",len(result["mediaParts"]),"chart parts",len(result["chartParts"]),"note parts",result["notesParts"],"layout",result["layout"])
    for slide in slides:
        number=slide["number"]
        title=" | ".join(box[0] for box in slide["boxes"][:3])
        assets=" ".join(a["relationship"]+":"+a["file"]+str(a.get("dimensions","")) for a in slide["media"])
        print(f'{number:02} {title[:155]} \t {assets} notes={slide["notesParagraphs"]} shapes={slide["shapes"]}')
