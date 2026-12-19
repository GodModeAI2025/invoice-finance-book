// Playwright. Isolierte Browserkontexte, ausschließlich synthetische Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-')),src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),file=path.join(dir,'index.html'),url=pathToFileURL(file).href
const errors=[],requests=[]
const hooks='get state(){return state},payment,balance,convert,calcInvoiceTotals,renderAll,buildDinHtml,markDirty,validateBackup'
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
fs.writeFileSync(file,src.slice(0,cut)+'\nwindow.testApi={'+hooks+'};\n'+src.slice(cut))
async function main(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 async function page(profile='',context){
  const c=context||await browser.newContext({offline:engine==='chromium'&&profile!=='rtc',timezoneId:'Europe/Berlin'})
  await c.route(/^https?:/,r=>r.abort())
  const p=await c.newPage();p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
  p.on('dialog',d=>d.dismiss())
  if(['draft','chrome','both'].includes(profile))await p.addInitScript(mode=>{
    // Testdoubles für die beiden Plattformprofile, niemals in der Anwendung
    window.registered=[]
    if(mode!=='chrome')Object.defineProperty(window,'toolManager',{value:{registerTool:t=>registered.push(['draft',t])}})
    if(mode!=='draft')Object.defineProperty(document,'modelContext',{value:{registerTool:t=>registered.push(['chrome',t])}})
  },profile)
  await p.goto(url);await p.waitForTimeout(150)
  assert.ok(await p.evaluate(()=>!!window.testApi),errors.join('\n'))
  return p
 }
 try{
 const p=await page(),click=s=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v),val=s=>p.inputValue(s),txt=s=>p.locator(s).textContent()
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:860});await p.emulateMedia({colorScheme:width%3?'dark':'light'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+width)
 }
 await p.keyboard.press('Tab');if(await p.evaluate(()=>document.activeElement===document.body))await p.keyboard.press('Alt+Tab');assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY')
 for(const profile of ['both','draft','chrome']){
  const t=await page(profile),results=await t.evaluate(async()=>{
    let data=[]
    for(const [kind,x] of registered){
      const schema=(kind==='draft'?x.naturalLanguageProperties:x).inputSchema
      data.push([kind,x.name,schema.type,await x.execute({json:'{"demo":1}'})])
    }
    return data
  })
  assert.equal(results.length,1)
  assert.equal(new Set(results.map(r=>r[1])).size,results.length)
  for(const [kind,name,type,result] of results){
   assert.equal(type,'object');assert.equal(kind,profile==='chrome'?'chrome':'draft')
   assert.ok(result&&Object.values(result).every(v=>['number','boolean'].includes(typeof v)),name)
  }
  await t.context().close()
 }
 await p.emulateMedia({colorScheme:'light'})
 const result=await p.evaluate(()=>{
 const {state,payment,balance,convert,calcInvoiceTotals,renderAll,buildDinHtml,markDirty}=testApi
 const quote=state.invoices.find(x=>x.kind==='quote');quote.items=[19,7,0].map(vat=>({qty:1,price:100,vat,desc:"Test"}))
 const i=convert(quote),t=calcInvoiceTotals(i)
 const paid=payment(i,'2026-01-03',100),open=balance(i),again=payment(i,'2026-01-04',227)
 const booked=state.ledger.filter(l=>l.invoiceId===i.id)
 renderAll();markDirty()
 return [t.gross,paid,open,again,booked.every(l=>l.date==='2026-01-03'),Math.round(booked.reduce((n,x)=>n+x.gross,0)*100),buildDinHtml({...i,ku:true}).includes('§ 19'),buildDinHtml(i).includes('226'),calcInvoiceTotals({...i,ku:true}).gross]
 })
 assert.deepEqual(result,[326,true,226,false,true,10000,true,true,300])
 await p.waitForTimeout(330);await p.reload();await p.waitForFunction(()=>testApi.state.invoices[0]?.status==='partial')
 await click('[data-preview]:first-of-type'.replace(':first-of-type','')+' >> nth=0')
 assert.match(await txt('#printSheet'),/226/)
 await p.keyboard.press('Escape')
 assert.deepEqual(await p.evaluate(()=>{
   const {state,validateBackup,buildDinHtml}=testApi
   validateBackup(state)
   const errors=[]
   for(const edit of [s=>s.invoices[0].number=s.invoices[1].number,s=>s.ledger.pop()]){
     const backup=structuredClone(state);edit(backup)
     try{validateBackup(backup)}catch{errors.push(true)}
   }
   return [...errors,buildDinHtml(state.invoices.find(i=>i.kind==='quote')).includes('bieten'),buildDinHtml({...state.invoices[0],serviceDate:'2026-02-02'}).includes('Leistungsdatum 2026-02-02')]
 }),[true,true,true,true])
 await click('#btnExport')
 const dl=p.waitForEvent('download');await click('#btnExpTaxCsv')
 const csv=fs.readFileSync(await (await dl).path(),'utf8')
 assert.equal(csv.split('\n').filter(l=>l.includes('2026-01-03')).length,3)
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 console.log(engine,'OK')
 }finally{await browser.close()}
}
;(async()=>{try{for(const engine of (process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit']))await main(engine)}finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
