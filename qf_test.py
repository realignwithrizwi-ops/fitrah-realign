SCOPE = "content.quran.read content.translations.read content.tafsirs.read content.audio.read"
import os, sys, json, base64, urllib.request, urllib.parse, urllib.error

UA = {"User-Agent": "fitrah-realign/1.0"}

def token():
    cid, sec = os.environ["QF_CLIENT_ID"], os.environ["QF_CLIENT_SECRET"]
    basic = base64.b64encode(f"{cid}:{sec}".encode()).decode()
    data = urllib.parse.urlencode({"grant_type": "client_credentials", "scope": SCOPE}).encode()
    req = urllib.request.Request(os.environ["QF_OAUTH_URL"] + "/oauth2/token", data=data,
        headers={**UA, "Authorization": "Basic " + basic,
                 "Content-Type": "application/x-www-form-urlencoded"})
    return json.load(urllib.request.urlopen(req))["access_token"]

def get(path):
    req = urllib.request.Request(os.environ["QF_API_URL"] + path,
        headers={**UA, "x-auth-token": token(), "x-client-id": os.environ["QF_CLIENT_ID"]})
    try:
        return json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e:
        print("HTTP", e.code, e.read()[:300])
        raise SystemExit(1)

cmd = sys.argv[1]
if cmd == "reciters":
    for x in get("/content/api/v4/resources/recitations")["recitations"]:
        print(x["id"], x.get("reciter_name"), "-", x.get("style"))
elif cmd == "verse":
    key, translations = sys.argv[2], sys.argv[3]
    q = {"translations": translations, "fields": "text_uthmani"}
    if len(sys.argv) > 4 and sys.argv[4] != "-":
        q["tafsirs"] = sys.argv[4]
    if len(sys.argv) > 5:
        q["audio"] = sys.argv[5]
    print(json.dumps(get(f"/content/api/v4/verses/by_key/{key}?" + urllib.parse.urlencode(q)),
                     indent=2, ensure_ascii=False))
elif cmd == "fallbacks":
    out = {}
    for key in sys.argv[2].split(","):
        v = get(f"/content/api/v4/verses/by_key/{key}?" + urllib.parse.urlencode(
            {"translations": "85", "fields": "text_uthmani"}))["verse"]
        out[key] = {"arabic": v["text_uthmani"],
                    "translation_name": "M.A.S. Abdel Haleem",
                    "translation_text": v["translations"][0]["text"]}
    print(json.dumps(out, indent=2, ensure_ascii=False))
else:
    print("Unknown command:", cmd)