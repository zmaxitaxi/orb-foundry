"""Run from arena after building cloud/supabase.mjs. Stage only browser assets."""
import json, hashlib, re, shutil, sys, subprocess
from pathlib import Path
out = Path(sys.argv[1]).resolve()
design = sys.argv[2] if len(sys.argv)>2 else 'dusk'
if design not in ('ivory','dusk'):
    sys.exit('Expected ivory or dusk')
assert out != Path.cwd() and not (out / 'public').exists(), 'Use an empty staging folder'
public = out/'public'
public.mkdir(parents=True)
# Render registry components at build time. The browser only needs the native DOM adapter.
ui=Path('launch/ui')
subprocess.run(['npm','run','--silent','build'],cwd=ui,check=True)
fragments=json.loads((ui/'dist/markup.json').read_text())
for name in ('controls.css','controls.js'):
    shutil.copy(ui/'dist'/name,public/name)

(out/'.vercelignore').write_text('.env*\n.git*\n')
shutil.copy('launch/vercel.json', out)
shutil.copytree('launch/api', out/'api')
modules = set()
def visit(name):
    if name in modules:
        return
    modules.add(name)
    for dep in re.findall(r"""from\s*['"]\./([\w-]+\.mjs)""", (Path('source')/name).read_text()):
        visit(dep)
visit('watch.mjs')
files = [Path('source')/name for name in sorted(modules)]
files += [Path('themes.css'), Path('source/mux.LICENSE'), *sorted(Path('fonts').glob('*'))]
sound_loader = Path('launch/entry-audio.mjs').read_text()
tag = hashlib.sha256(b'first-play-v1'+sound_loader.encode()+b''.join(p.read_bytes() for p in files)).hexdigest()[:16]
base = 'static/'+tag+'/'
lab = Path('racer-lab')
for pattern in ('*.mjs','index.html','track.css','LICENSE','*.woff','legacy/*.js','race-audio/*.wav','race-audio/*.mp3'):
    files.extend(sorted(lab.glob(pattern)))
for file in files:
    target = public/file if lab in file.parents else public/base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy(file,target)
# Split only the deployed browser bank. Keep the full source bank for offline
# tools and verify exact key/value coverage before accepting the staged output.
bank=public/base/'source/takes.mjs'
sounds=json.loads(bank.read_text().removeprefix('export const takes=').strip().rstrip(';'))
opening={}
packs={}
for key,sample in sounds.items():
    fighter=key.split('.')[0]
    if fighter in ('Dusk','Zenith') or re.fullmatch(r'(bank|hit|clack)\d+',fighter):
        opening[key]=sample
    else:
        assert re.fullmatch('[a-zA-Z0-9]+',fighter)
        packs.setdefault(fighter,{})[key]=sample
paths={}
for fighter,samples in packs.items():
    path=bank.with_name('sound-'+fighter+'.mjs')
    path.write_text('export default '+json.dumps(samples))
    paths[fighter]='./'+path.name
bank.write_text(sound_loader.replace('__OPENING_SOUNDS__',json.dumps(opening)).replace('__SOUND_FILES__',json.dumps(paths)))
rebuilt=dict(opening)
for path in paths.values():
    rebuilt.update(json.loads((bank.parent/path).read_text().removeprefix('export default ')))
assert rebuilt==sounds and 'Dusk' in opening and 'Zenith' in opening
print('Website sound bank',len(sounds),'samples,',bank.stat().st_size,'opening bytes')
(public/'cloud').mkdir()
for module in ['studio.mjs','supabase.mjs']:
    shutil.copy('cloud/'+module, public/'cloud')
studio = public/'cloud/studio.mjs'
hook = 'return {mount,save,signIn,poll,observe,user,'
assert hook in studio.read_text()
studio.write_text(studio.read_text().replace(hook, 'if(window.orbDailyActive)window.orbDailyClient={user,daily:args=>call("orb_daily",args)}; '+hook))
shutil.copy('launch/client.js',public)
shutil.copy('launch/traffic.js',public)
shutil.copy('launch/double-pick.png',public)
page = Path('index.html').read_text().replace('href="themes.css','href="/'+base+'themes.css').replace('src="source/watch','src="/'+base+'source/watch')
preloads = ''.join(f'<link rel="modulepreload" href="/{base}source/{name}">' for name in [
 re.search(r'source/(watch.mjs\?v=\d+)',page)[1],re.search(r'./(takes.mjs\?v=\d+)',Path('source/hybrid.mjs').read_text())[1]])
page = page.replace('<title>',preloads+'''<meta name="orb-project" content="https://mejuirkrhehkmpjyzeps.supabase.co">
<meta name="orb-publishable-key" content="sb_publishable_Rc4pqu5rjeYujpuo_Ogt1A_l7Lhk_Sn">
<meta name="orb-build" content="arena-e901858">
<meta name="description" content="Create your own orb battles and races. Choose opponents, run a simulation and save or share your favorite replays.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='15' fill='%23ffb950'/%3E%3Cpath d='M7 11l7 3v5l-7-3zm18 0-7 3v5l7-3z'/%3E%3C/svg%3E">
<link rel="stylesheet" href="/daily.css"><link rel="stylesheet" href="/picks.css"><script type="module" src="/picks.mjs"></script><script src="/daily.js"></script><script src="/signals.js"></script><script src="/client.js"></script><title>''')
page = page.replace('<body class="home">','''<body class="home">
<div id="boot" role="status" style="position:fixed;inset:0;z-index:99999;display:grid;place-content:center;background:#0c0c12;color:#ffd797;letter-spacing:.22em;font:bold 14px system-ui;text-align:center">ORB STUDIO<progress aria-label="Loading studio" style="margin:16px auto;accent-color:#ffc466;width:128px"></progress><noscript>Enable JavaScript to play</noscript></div>''')
# Use the same tab icon on deep links opened without the studio shell.
favicon = re.search(r'<link rel="icon"[^>]+>',page)[0]
# Reuse the home page mascots without loading the game on standalone pages.
mascots = re.search(r'<span class="logo" aria-hidden="true">(.*?)</span>',page,re.S)[1]
# Avoid colliding with the rankings progress crest.
mascots = mascots.replace('id="crest"','id="helmetCrest"').replace('url(#crest)','url(#helmetCrest)')
mark = '<span class="studioMark" aria-hidden="true">'+mascots+'</span>'
brand = '<span class="studioBrand">'+mark+'<span>Orb Studio</span></span>'
theme = Path('themes.css').read_text()
motion = theme[theme.index('.hop,.salute{'):theme.index('.racing .identity .brand{font-size:27px}')]
(public/'brand.css').write_text(motion+Path('launch/brand.css').read_text())
aliases = dict(re.findall(r"(\w+): '([^']+)'",Path('source/display-names.mjs').read_text()))
assert aliases.get('Zenith')=='The Sun'
lab_page = public/'racer-lab/index.html'
lab_meta = ''.join(re.findall(r'<meta name="orb-(?:project|publishable-key)"[^>]+>',page))
lab_page.write_text(lab_page.read_text().replace('<!--studio-mark-->',mark).replace('<title>',favicon+lab_meta+'<script src="/signals.js"></script><title>'))
social = Path('launch/social.html').read_text()
notes = Path('launch/patch-notes.html').read_text().replace('<!--social-->',social).replace('<title>',favicon+'<title>').replace('<!--mark-->',mark)
(public/'patch-notes.html').write_text(notes)
(public/'patch-notes.css').write_text(Path('launch/patch-notes.css').read_text().replace('__BASE__',base))
shutil.copy('launch/patch-notes.mjs',public)
links = Path('launch/home-links.html').read_text().replace('<!--social-->',social)
anchor = '<section id="catalog"'
assert anchor in page
page = page.replace(anchor, links+anchor)
start=page.index('<div id="launch">')
end=page.index('</section>',start)
(public/'index.html').write_text(page[:start]+fragments['home']+'\n'+page[end:])
for slug,title in [('privacy','Privacy policy'),('terms','Terms of use')]:
    content = Path('launch/'+slug+'.html').read_text()
    (public/(slug+'.html')).write_text(f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{favicon}<title>{title} · Orb Studio</title>
<link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/brand.css">
<body class="legal"><header><a href="/">{brand}</a><span class="tag">Site information</span></header><main><h1>{title}</h1><small>Effective December 21, 2026</small>{content}</main>
<footer><a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href="https://github.com/zmaxitaxi/orb-foundry/issues">Contact the team</a><p>Issues are public. Please leave out personal information.</p></footer></html>''')
print(tag,len(modules))
meta = ''.join(re.findall('<meta name="orb-[^>]+>',page))
for slug,title in [('picks','Double Pick'),('rank','Creator rankings'),('admin','Insights'),('watch','Watch'),('play','Play from YouTube')]:
    body=Path(f'launch/{slug}.html').read_text()
    if slug in ('play','rank'):
        product = '<span class="studioLabel">Orb Studio</span><span class="productLabel">Orb <em>Racer</em></span>'
        body = body.replace("← Orb Studio",brand.replace('<span>Orb Studio</span>',product))
    else:
        body = body.replace("← Orb Studio",brand)
    share = """<link rel="canonical" href="https://orb-battle-ground.vercel.app/picks">
<meta name="description" content="Pick the winners of one orb battle and one race. Play free, then challenge a friend to beat your score.">
<meta property="og:title" content="Double Pick · Can you call both winners?">
<meta property="og:description" content="Crash vs Spikey. Factorial vs Golden Ratio. Play both rounds without signing in.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://orb-battle-ground.vercel.app/picks">
<meta property="og:image" content="https://orb-battle-ground.vercel.app/double-pick.png">
<meta name="twitter:card" content="summary_large_image">""" if slug=='picks' else '<meta name="robots" content="noindex">'
    (public/f'{slug}.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8">{meta}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{share}{favicon}<title>{title} · Orb Studio</title>
<link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/brand.css"></head><body class="{slug}">{body}
<script type="module" src="/{slug}.mjs"></script></body></html>''')
for name in ['picks.css','picks.mjs','daily.js','daily.css','recommend.mjs','recommend.css','rank.mjs','rank.css','releases.mjs','studio.css','play.mjs','watch.mjs','admin.mjs','signals.js']:
    (public/name).write_text(Path('launch',name).read_text().replace('__BASE__',base).replace('__BATTLE_LABELS__',json.dumps(aliases)))

signals=public/'signals.js'
del fragments['home']
placeholder='/* STUDIO_FORMS */ {}'
assert signals.read_text().count(placeholder)==1
signals.write_text(signals.read_text().replace(placeholder,json.dumps(fragments)))

# Include just the unmodified simulation imports needed to check published durations.
modules.clear()
for name in ['race.mjs','series.mjs']:
    visit(name)
(out/'lib').mkdir()
(out/'source').mkdir()
for name in modules:
    shutil.copy(Path('source')/name,out/'source')
for file in Path('launch/lib').glob('*.mjs'):
    (out/'lib'/file.name).write_text(file.read_text().replace('../../source/','../source/'))

# Theme selection is a build choice, independent of the exported arena palette.
(public/'shell.css').write_text(Path('launch/shell.css').read_text().replace('__BASE__',base))
for path in [*public.glob('*.html'),lab_page]:
    html=path.read_text()
    assert '<body ' in html
    html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><script src="/traffic.js"></script>',1)
    assert '/traffic.js' in html
    path.write_text(html.replace('<body ',f'<link rel="stylesheet" href="/shell.css"><link rel="stylesheet" href="/controls.css"><script defer src="/controls.js"></script><body data-design="{design}" ',1))
