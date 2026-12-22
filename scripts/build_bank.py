import json,gzip,base64,sys,os
import pandas as pd
D="/mnt/project-files/lickrillion/"
b=json.load(open(D+"question-bank.json"))
KEY=b"greedy_t-34T-prop-garage"
def fmt(n):
    n=float(n)
    return f"{n:,.0f}" if n>=10 else (f"{n:.1f}".rstrip("0").rstrip("."))
def info(qid,a):
    if qid==1 and a.get("hours") is not None:
        h=float(a["hours"]); s=("under an hour on stream" if h<1 else f"{fmt(h)} hours on stream")
        return s+(" · "+a["note"] if a.get("note") else "")
    if qid==2 and a.get("messages") is not None: return f"{fmt(a['messages'])} messages over {fmt(a.get('streams',0))} streams"
    if qid==3 and a.get("uses") is not None: return f"typed {fmt(a['uses'])} times by {fmt(a.get('users',0))} people"
    if qid==4 and a.get("uses") is not None: return f"used {fmt(a['uses'])} times"+(" · "+a["note"] if a.get("note") else "")
    if qid==5 and a.get("raids") is not None: return f"{fmt(a['raids'])} raid{'s' if a['raids']!=1 else ''}, biggest {fmt(a.get('biggest',0))} viewers"
    return a.get("note","") or ""
TC={"pocket":0,"tech":1,"allowance":2,"butler":3,"prop":4,"oiat":5}
qs=[]
for q in b["questions"]:
    ans=[[a["name"],TC[a["tier"]],a.get("aliases",[]),1 if a.get("hide_in_recap") else 0,info(q["id"],a)] for a in q["answers"]]
    e={"id":q["id"],"prompt":q["prompt"],"answers":ans}
    if q.get("rejected"): e["rejected"]=q["rejected"]
    qs.append(e)
# vault: supporters
s=pd.read_csv(D+"analysis/q7_supporters_pool.csv")
q2={a[0].lower():a[2] for a in qs[1]["answers"]}
POCKET=["juliesiina","cyrustine","sbc_slowj","k1ng_cad","metro_boomin3"]
ALLOW=["immcfluffy","willgolden875","mrsupersuccc","rltoken","thedevinedevin","sqeezey1122","jackstn24","blxnnnnn","evengamer1","lgi8lgi6","virunalovescricket","jarrodbailey"]
OIAT=["tornnado22","minecraft","lordchelsebutt","theinternetswingman","td1no","junkysaucer8","weecher122"]
va=[];butler=0
for _,r in s.iterrows():
    l=r.login.lower(); subs=int(r.subs_gifted); bits=int(r.bits)
    parts=[]
    if subs: parts.append(f"{subs} sub{'s' if subs!=1 else ''} gifted")
    if bits: parts.append(f"{bits:,} bits")
    inf=" · ".join(parts)
    if l in POCKET: t=0
    elif l in ALLOW: t=2
    elif l in OIAT: t=5
    elif r.score<100 and subs==0: t=1
    elif butler<25: t=3; butler+=1
    else: t=4
    va.append([r.login,t,q2.get(l,[]),1 if t==1 else 0,inf])
vault={"id":9,"prompt":"Name someone who has gifted subs or donated bits to LickyT","answers":va,"vault":True}
out={"tiers":[["Pocket Change",10],["Technically Correct",15],["Allowance",30],["Butler Money",60],["Prop Garage Money",85],["One in a Trillion",100]],"questions":qs,"vault":vault}
raw=gzip.compress(json.dumps(out,separators=(",",":")).encode(),9)
x=bytes(c^KEY[i%len(KEY)] for i,c in enumerate(raw))
enc=base64.b64encode(x).decode()
open(sys.argv[1],"w").write("// scrambled answer bank, decoded only at runtime\nexport const BANK_DATA=\""+enc+"\";\nexport const BANK_KEY=\""+KEY.decode()+"\";\n")
print("bytes",len(enc),"vault tiers",pd.Series([a[1] for a in va]).value_counts().to_dict(), "ripe:",[a for a in va if a[0]=="ripe_cloud"])
