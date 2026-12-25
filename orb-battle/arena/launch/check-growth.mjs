// Run from arena. Pass an isolated directory containing @electric-sql/pglite.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {PGlite}=createRequire(resolve(process.argv[2]||'.','package.json'))('@electric-sql/pglite')
const db=new PGlite()
const migration=s=>readFileSync('cloud/supabase/migrations/2026122100'+s+'.sql','utf8')
try{
 await db.exec(`create role anon; create role authenticated; create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as $$ select '00000000-0000-0000-0000-000000000001'::uuid $$;`)
 await db.exec(migration('0600_insights'))
 await db.exec(migration('1300_growth'))
 await db.exec(migration('1400_first_players'))
 const campaign=async()=>(await db.query('select public.orb_first_players(30) as data')).rows[0].data
 await assert.rejects(campaign(),/Owner required/)
 const report=async(game='all',days=90)=>(await db.query("select public.orb_growth($1,$2) as data",[game,days])).rows[0].data
 await assert.rejects(report(),/Owner required/)
 await db.exec("insert into auth.users values(auth.uid());insert into orb_admins values(auth.uid());set role anon")
 await assert.rejects(report(),/permission denied/)
 await db.exec("set role authenticated")
 await assert.rejects(report('bogus'),/Invalid filter/)
 assert.equal((await report()).sessions.total,0)
 await db.exec(`reset role;
 insert into public.orb_events(at_time,sid,visitor,game,activity,source,surface,device)
 select current_date-age,gen_random_uuid(),case when id>0 then md5(id::text)::uuid end,game,act,'direct','studio','mobile'
 from (values (1,31,'battle','open'),(1,30,'battle','start'),(1,24,'battle','start'),(1,1,'battle','open'),
 (2,9,'battle','open'),(2,8,'race','start'),(3,1,'battle','open'),(3,0,'battle','start'),(0,7,'race','open'),
 (4,110,'race','open'),(4,1,'race','open')) x(id,age,game,act);set role authenticated;`)
 const d=await report(),total=x=>x.cohorts.find(c=>c.kind==='total')
 assert.deepEqual(total(d),{kind:'total',label:'All',n:3,n1:2,n7:2,n30:1,r1:2,r7:1,r30:1})
 assert.equal(total(await report('battle')).r1,1)
 assert.equal((await report('race')).returning,1)
 assert.equal((await report('all',7)).returning,3)
 assert.equal(d.trend.reduce((n,t)=>n+t.sessions,0),10)
 assert.equal(d.trend.reduce((n,t)=>n+t.playing,0),4)
 assert.equal(d.sessions.total,10)
 assert.equal(d.sessions.opted,9)
 assert.ok(!JSON.stringify(d).includes('visitor'))
 // The rolling retention fixtures above can fall inside the campaign window.
 const beforeCampaign=await campaign()
 await db.exec(`reset role; insert into orb_events(at_time,sid,visitor,source,campaign,game,activity,a,b,surface,device)
 select greatest(now(),timestamptz '2026-12-22 00:00:00+00'),auth.uid(),auth.uid(),'youtube','dp_library',game,'start',a,b,'matchup','mobile'
 from (values ('battle','Crash','Thorn'),('race','Factorial','Golden Ratio'),('race','Factorial','Golden Ratio')) t(game,a,b);
 set role authenticated;`)
 const stats=await campaign()
 assert.equal(stats.players,beforeCampaign.players+1)
 assert.equal(stats.sources[0].both_games,1)
 console.log('Passed access, opt-in, calendar maturity, cross-game, D1/7/30 and lookback checks')
}finally{await db.close()}
