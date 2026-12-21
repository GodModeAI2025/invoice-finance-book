// Playwright. Isolierte Browserkontexte, ausschließlich synthetische Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-')),src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),file=path.join(dir,'index.html'),url=pathToFileURL(file).href
const errors=[],requests=[]
const hooks='today,statusOnDate,get state(){return state},reversePayment,payment,balance,convert,calcInvoiceTotals,renderAll,buildDinHtml,markDirty,validateBackup'
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
fs.writeFileSync(file,src.slice(0,cut)+'\nwindow.testApi={'+hooks+'};\n'+src.slice(cut))
async function twoWindows(browser,localFile,source,action){
 for(const web of [false,true]){
  const context=await browser.newContext({viewport:{width:1280,height:940}})
  try{
   const target=web?'https://offline.invalid/example/index.html':localFile
   await context.route(/^https?:/,route=>route.request().url().split('?')[0]===target?route.fulfill({contentType:'text/html',body:source}):route.abort())
   const a=await context.newPage(),b=await context.newPage()
   for(const p of [a,b]){
    p.setDefaultTimeout(5800)
    p.on('dialog',d=>d.accept())
    await p.goto(target);await p.waitForTimeout(325)
   }
   const token='Synchronprobe841'
   const [menu,control]=await action(a,b,token)
   await b.bringToFront()
   await b.waitForFunction(t=>document.body.innerText.includes(t)||[...document.querySelectorAll('input,textarea')].some(e=>e.value===t),token)
   if(control==='#btnExpMd')await b.locator('[data-rec]').filter({hasText:token}).click()
   if(menu)await b.click(menu)
   const [file]=await Promise.all([b.waitForEvent('download'),b.click(control)])
   const data=fs.readFileSync(await file.path(),'utf8')
   assert.ok(data.includes(token),'Empfangener Inhalt fehlt im Export')
   if(control==='#io-exp')assert.doesNotMatch(data,/secretNote|secretIniBonus|SL-Detail/)
   console.log(web?'Gemeinsamer Testursprung OK':'Lokale Datei OK')
  }finally{await context.close()}
 }
}

const fileAction=async(a,b,token)=>{
  for(const t of [a,b])await t.click('[data-view=clients]')
  await a.click('#btnNewClient');await a.fill('#clName',token);await a.fill('#clStreet','Testweg');await a.fill('#clCity','00000 Probe')
  await a.click('#clientForm [type=submit]')
  return ['#btnExport','#btnExpJson']
}
async function main(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 async function page(profile='',context){
  const c=context||await browser.newContext({offline:engine==='chromium'&&profile!=='rtc',timezoneId:'Europe/Berlin'})
  await c.route(/^https?:/,r=>r.abort())
  const p=await c.newPage();p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
  p.on('dialog',d=>d.dismiss())
  if(profile==='absent')await p.addInitScript(()=>{
    Object.defineProperty(window,'toolManager',{value:undefined})
    Object.defineProperty(document,'modelContext',{value:undefined})
  })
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
 {
  const ui=await page()
  const card=ui.locator('#invKpis .kpi-card').filter({hasText:'Offene Angebote'})
  const label=()=>card.locator('.kpi-sub').innerText()
  assert.equal(await label(),'1 Angebot')
  await ui.evaluate(()=>{
    const {state,renderAll}=testApi,q=state.invoices.find(x=>x.kind==='quote')
    state.invoices.push({...q,id:'quote2'},{...q,id:'quote3',status:'void'},{...q,id:'quote4',convertedTo:'test'})
    renderAll()
  })
  assert.equal(await label(),'2 Angebote')
  await ui.evaluate(()=>{
    const {state,renderAll}=testApi
    for(const i of state.invoices)if(i.kind==='quote'&&i.status!=='void')i.convertedTo='beispiel'
    renderAll()
  })
  assert.equal(await label(),'0 Angebote')
  assert.match(await card.locator('.kpi-val').innerText(),/^0(?:,00)?\s*€$/)
  await ui.context().close()
 }
 await twoWindows(browser,url,src,fileAction)
 const p=await page(),click=s=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v),val=s=>p.inputValue(s),txt=s=>p.locator(s).textContent()
 const visual=await page()
 await visual.click('[data-view=euer]')
 for(const width of [320,390,1366])for(const colorScheme of ['dark','light']){
  await visual.setViewportSize({width,height:820});await visual.emulateMedia({colorScheme})
  const labels=await visual.locator('#euerChartHost svg text').evaluateAll(nodes=>nodes.map(el=>{
   const style=getComputedStyle(el)
   return [style.fill,parseFloat(style.fontSize)*el.getScreenCTM().a,style.color]
  }))
  assert.ok(labels.length>=2)
  assert.ok(labels.every(([ink,h])=>h>=11.5&&(colorScheme==='light'||ink!=='rgb(34, 30, 50)'&&ink!=='rgb(102, 99, 118)')),JSON.stringify(labels))
  assert.ok(await visual.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 await visual.context().close()
 for(const width of [320,390]){
  const context=await browser.newContext({hasTouch:true,viewport:{width,height:820}})
  const phone=await page('',context)
  await phone.tap('[data-view=euer]')
  const chart=phone.locator('#euerChartHost'),toggle=phone.locator('#monthValues summary')
  for(const colorScheme of ['light','dark']){
   await phone.emulateMedia({colorScheme})
   for(const end of [true,false]){
    await chart.focus()
    for(let i=0;i<5;i++)await phone.keyboard.press(end?'ArrowRight':'ArrowLeft')
    const position=await chart.evaluate(el=>el.scrollLeft)
    assert.equal(position>0,end)
    await phone.keyboard.press(engine==='webkit'?'Alt+Tab':'Tab')
    assert.ok(await toggle.evaluate(el=>el===document.activeElement))
    await phone.keyboard.press('Enter')
    assert.ok(await phone.evaluate(()=>{
     const section=document.querySelector('#monthValues')
     return section.open&&section.querySelectorAll('p').length>0&&document.documentElement.scrollWidth<=innerWidth&&
       Array.from(section.querySelectorAll('summary,p')).every(e=>{
        const r=e.getBoundingClientRect()
        return r.left>=0&&r.right<=innerWidth&&e.scrollWidth<=e.clientWidth+1
       })
    }))
    const values=await phone.locator('#monthRows p').allInnerTexts()
    const base=await phone.locator('#euerKpis .kpi-val').allTextContents()
    const cents=v=>Math.round(Number(v.replace(/[^\d,-]/g,'').replace(',','.'))*100)
    for(const i of [1,2])assert.equal(values.reduce((sum,v)=>sum+cents(v.split('\n')[i]),0),cents(base[i-1]))
    await phone.keyboard.press('Enter')
    await toggle.tap()
    assert.deepEqual(await phone.locator('#monthRows p').allInnerTexts(),values)
    await toggle.tap()
    assert.equal(await phone.locator('#monthValues').evaluate(el=>el.open),false)
    assert.equal(await chart.evaluate(el=>el.scrollLeft),position)
   }
  }
  await context.close()
 }
 const localDay=await page()
 await localDay.clock.setFixedTime(new Date('2027-01-01T00:01:00+01:00'))
 await localDay.click('#btnNewInvoice')
 assert.equal(await localDay.inputValue('#iDate'),'2027-01-01')
 assert.equal(await localDay.inputValue('#iDue'),'2027-01-15')
 await localDay.keyboard.press('Escape')
 await localDay.click('[data-view=euer]');await localDay.click('#btnNewBooking')
 assert.equal(await localDay.inputValue('#bDate'),'2027-01-01')
 await localDay.context().close()
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:860});await p.emulateMedia({colorScheme:width%3?'dark':'light'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+width)
 }
 await p.keyboard.press('Tab');if(await p.evaluate(()=>document.activeElement===document.body))await p.keyboard.press('Alt+Tab');assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY')
 const expected={"get_eur_summary": ["documents", "entries"]}
 const absent=await page('absent')
 assert.equal(await absent.evaluate(()=>!!window.toolManager||!!document.modelContext),false)
 await absent.context().close()
 for(const profile of ['both','draft','chrome']){
  const t=await page(profile),results=await t.evaluate(async()=>{
    const data=[]
    for(const [kind,x] of registered){
      const props=kind==='draft'?x.naturalLanguageProperties:x
      const input=x.name==='check_json'?{json:'{"private":"SYNTHETIC_1729"}'}:{}
      const value=await x.execute(input)
      data.push({kind,name:x.name,props:JSON.parse(JSON.stringify(props)),value})
      if(x.name==='check_json'&&(await x.execute({json:'{'})).valid!==false)throw Error('JSON')
    }
    return data
  })
  assert.deepEqual(results.map(x=>x.name).sort(),Object.keys(expected).sort())
  for(const {kind,name,props,value} of results){
   assert.equal(kind,profile==='chrome'?'chrome':'draft')
   assert.ok(props.description.length)
   const {inputSchema:input,outputSchema:output}=props
   assert.equal(input.type,'object');assert.equal(input.additionalProperties,false)
   assert.deepEqual(input.required,name==='check_json'?['json']:[])
   assert.deepEqual(Object.keys(input.properties),input.required)
   assert.equal(output.type,'object');assert.equal(output.additionalProperties,false)
   assert.deepEqual(Object.keys(output.properties).sort(),[...expected[name]].sort())
   assert.deepEqual(output.required.sort(),[...expected[name]].sort())
   assert.deepEqual(Object.keys(value).sort(),[...expected[name]].sort())
   for(const key of expected[name]){
    const flag=key==='requested'||key==='valid'
    assert.equal(output.properties[key].type,flag?'boolean':'integer')
    if(flag)assert.equal(value[key],key==='valid')
    else assert.ok(Number.isSafeInteger(value[key])&&value[key]>=0)
   }
   assert.equal(props.annotations.readOnlyHint,!('requested' in value))
  }
  await t.context().close()
 }
 await p.emulateMedia({colorScheme:'light'})
 const narrow=await page()
 for(const width of [320,390]){
  await narrow.setViewportSize({width,height:800})
  for(const view of ["invoices", "euer", "clients"]){
   await narrow.locator('[data-view="'+view+'"]').first().click()
   const region=narrow.locator('[role=region][aria-label*="horizontal"]:visible:has(table)').first()
   await region.locator('td,th').first().waitFor({state:'attached'})
   await region.focus()
   await narrow.keyboard.press('ArrowRight')
   assert.ok(await region.evaluate(r=>r.clientWidth<=innerWidth&&r.scrollWidth>=r.clientWidth&&
     [...r.querySelectorAll('td,th')].every(c=>!c.offsetWidth||c.offsetWidth>=4*parseFloat(getComputedStyle(c).fontSize))&&
     document.documentElement.scrollWidth<=innerWidth+1))
  }
 }
 await narrow.click('[data-view=invoices]')
 const prior=await narrow.evaluate(()=>testApi.state.invoices)
 let number
 for(const method of ['Escape','Abbrechen','Speichern']){
   await narrow.click('[data-convert]')
   const value=await narrow.inputValue('#iNumber');number??=value;assert.equal(value,number)
   assert.ok(await narrow.isHidden('#btnDelInvoice'))
   if(method==='Speichern'){
     await narrow.click('#invoiceForm [type=submit]')
     await narrow.waitForTimeout(330);await narrow.reload()
     await narrow.waitForFunction(()=>testApi.state.invoices.some(x=>x.convertedTo))
     const next=await narrow.evaluate(()=>testApi.state.invoices)
     assert.equal(next.length,prior.length+1)
     assert.equal(next.find(x=>x.convertedTo).convertedTo,number)
     break
   }
   if(method==='Escape')await narrow.keyboard.press('Escape')
   else await narrow.locator('#invoiceForm button').filter({hasText:'Abbrechen'}).click()
   await narrow.waitForTimeout(200);await narrow.reload();await narrow.waitForSelector('[data-convert]')
   const fields=rows=>JSON.parse(JSON.stringify(rows,(k,v)=>k==='updatedAt'?undefined:v))
   assert.deepEqual(fields(await narrow.evaluate(()=>testApi.state.invoices)),fields(prior))
 }
 await narrow.context().close()
 const left=await page(),right=await page('',left.context())
 for(const [t,name] of [[left,'Team A'],[right,'Team B']]){
   await t.click('[data-view=clients]');await t.click('#btnNewClient')
   await t.fill('#clName',name);await t.fill('#clStreet','Testweg');await t.fill('#clCity','Ort')
 }
 await Promise.all([left,right].map(t=>t.click('#clientForm [type=submit]')))
 const saved=t=>t.waitForFunction(()=>document.querySelector('#saveStatus').innerText.includes('Lokal gespeichert'))
 for(const t of [left,right])await saved(t)
 for(const t of [left,right]){
   await t.reload()
   await t.waitForFunction(()=>testApi.state.clients.filter(x=>x.name.startsWith('Team ')).length===2)
   await t.click('[data-view=clients]');await t.locator('[data-edit-cl]').first().click()
 }
 await left.fill('#clName','Aktualisiert');await left.click('#clientForm [type=submit]');await saved(left)
 await right.fill('#clCity','Zweiter Ort');await right.click('#clientForm [type=submit]');await saved(right)
 for(const t of [left,right]){
   await t.reload();await t.waitForFunction(()=>testApi.state.clients.some(x=>x.name==='Aktualisiert'&&x.city==='Zweiter Ort'))
 }
 const openCustomer=async t=>{
  await t.click('[data-view=clients]');await t.click('[data-edit-cl="cl-1"]')
 }
 const saveCustomer=async t=>{await t.click('#clientForm [type=submit]');await saved(t)}
 for(const t of [left,right])await openCustomer(t)
 await left.fill('#clCity','Prüfstadt');await saveCustomer(left);await left.waitForTimeout(680)
 await right.fill('#clVatId','DE000000001');await saveCustomer(right)
 const checkCustomer=async(t,fields)=>{
  await t.reload()
  await t.waitForFunction(()=>testApi.state.clients.some(x=>x.city==='Prüfstadt'))
  await t.click('#btnExport')
  const download=t.waitForEvent('download');await t.click('#btnExpJson')
  const row=JSON.parse(fs.readFileSync(await (await download).path(),'utf8')).clients.find(x=>x.id==='cl-1')
  for(const [key,value] of Object.entries(fields))assert.equal(row[key],value,key)
  await t.keyboard.press('Escape')
 }
 for(const t of [left,right])await checkCustomer(t,{city:'Prüfstadt',vatId:'DE000000001'})
 for(const t of [left,right])await openCustomer(t)
 await left.fill('#clName','Testbetrieb 42 · Demo');await left.fill('#clStreet','Testweg 1');await saveCustomer(left)
 await right.fill('#clContact','Kontakt');await right.fill('#clEmail','mail@example.invalid');await saveCustomer(right)
 for(const t of [left,right])await checkCustomer(t,{name:'Testbetrieb 42 · Demo',street:'Testweg 1',contact:'Kontakt',email:'mail@example.invalid',city:'Prüfstadt',vatId:'DE000000001'})
 for(const t of [left,right])await openCustomer(t)
 await left.fill('#clVatId','DE000000002');await saveCustomer(left)
 right.removeAllListeners('dialog')
 let asked=false
 right.on('dialog',d=>{asked=/USt-IdNr/.test(d.message());d.accept('2')})
 await right.fill('#clVatId','DE000000003');await saveCustomer(right)
 assert.equal(asked,true)
 await checkCustomer(left,{vatId:'DE000000003'})
 await left.context().close()
 const result=await p.evaluate(()=>{
 const {state,payment,balance,convert,calcInvoiceTotals,renderAll,buildDinHtml,markDirty}=testApi
 const quote=state.invoices.find(x=>x.kind==='quote');quote.items=[19,7,0].map(vat=>({qty:1,price:100,vat,desc:"Test"}))
 const i=convert(quote),t=calcInvoiceTotals(i);state.invoices.unshift(i)
 if(payment(i,'2026-01-03',100)||i.status!=='draft'||state.ledger.some(r=>r.invoiceId===i.id))throw Error('Fehlendes Leistungsdatum')
 i.serviceDate='2026-01-02'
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
 await p.keyboard.press('Escape')
 const [original,ref]=await p.evaluate(()=>{
   const {state,payment,renderAll}=testApi,i=state.invoices[0]
   if(!payment(i,'2026-01-04',226)||i.status!=='paid')throw Error('Vollzahlung')
   renderAll();return [state.ledger.filter(r=>r.invoiceId===i.id),i.payments[0].id]
 })
 p.removeAllListeners('dialog')
 for(const btn of await p.locator('[data-preview],[data-reverse],[data-book-euer],[data-edit-inv],[data-void],[data-convert]').all()){
   assert.ok(await btn.evaluate(b=>b.getAttribute('aria-label').includes(b.closest('tr').cells[0].innerText)))
 }
 const beforeCorrection=await p.evaluate(()=>JSON.stringify(testApi.state))
 p.on('dialog',d=>d.dismiss())
 await click('[data-reverse="'+ref+'"]')
 assert.equal(await p.evaluate(()=>JSON.stringify(testApi.state)),beforeCorrection)
 p.removeAllListeners('dialog')
 await p.clock.setFixedTime(new Date('2026-12-31T23:30:00+01:00'))
 assert.deepEqual(await p.evaluate(ref=>{
   const {state,payment,reversePayment,today}=testApi,i=state.invoices[0]
   const failures=['2099-01-01','2027-01-01','2026-02-29','2026-01-01'].map(d=>reversePayment(i,ref,d,'Test'))
   const original=structuredClone(i),sample={...original,due:'2027-01-01',status:'draft',payments:[],bookedToEuer:false}
   return [today(),...failures,payment(sample,'2027-01-01',1),payment(sample,'2026-02-30',1)]
 },ref),['2026-12-31',false,false,false,false,false,false])
 assert.equal(await p.evaluate(()=>JSON.stringify(testApi.state)),beforeCorrection)
 p.on('dialog',d=>d.accept(d.type()==='prompt'?(d.message().startsWith('Datum')?'2026-02-01':'Testkorrektur'):undefined))
 await click('[data-reverse="'+ref+'"]')
 await p.waitForTimeout(500);await p.reload();await p.waitForFunction(()=>testApi.state.invoices[0]?.status==='partial')
 assert.deepEqual(await p.evaluate(({original,ref})=>{
  const {state,balance,validateBackup,reversePayment}=testApi,i=state.invoices[0]
  validateBackup(state)
  const rows=state.ledger.filter(r=>r.invoiceId===i.id)
  return [balance(i),rows.length,JSON.stringify(rows.slice(0,6))===JSON.stringify(original),reversePayment(i,ref,'2026-02-02','doppelt')]
 },{original,ref}),[100,9,true,false])
 await click('#btnExport')
 const dl2=p.waitForEvent('download');await click('#btnExpTaxCsv')
 const journal=fs.readFileSync(await (await dl2).path(),'utf8')
 assert.equal(journal.split('\n').filter(l=>l.includes('Testkorrektur')&&l.includes(ref)).length,3)
 const deferred=await p.evaluate(()=>{
   const project=structuredClone(testApi.state),i=project.invoices[0],entry=i.payments.at(-1)
   entry.date='2027-01-01'
   for(const r of project.ledger.filter(x=>x.paymentId===entry.id))r.date=entry.date
   testApi.validateBackup(project)
   return project
 })
 const restore=async data=>{
   if(!await p.isVisible('#fileJsonReplace')&&!await p.isVisible('#btnExpJson'))await click('#btnExport')
   await p.setInputFiles('#fileJsonReplace',{name:'Probe.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForTimeout(500)
 }
 await restore(deferred);await p.reload();await p.waitForSelector('#dateWarning')
 const status=()=>p.evaluate(()=>{const a=testApi,i=a.state.invoices[0];return [a.balance(i),a.statusOnDate(i),i.payments.length]})
 assert.deepEqual(await status(),[0,'paid',3])
 await click('#btnExport')
 const future=p.waitForEvent('download');await click('#btnExpTaxCsv')
 assert.doesNotMatch(fs.readFileSync(await (await future).path(),'utf8'),/Testkorrektur/)
 const invalid=structuredClone(deferred);invalid.invoices[0].payments.at(-1).date='2026-02-29'
 await restore(invalid);assert.deepEqual(await status(),[0,'paid',3])
 await p.clock.setFixedTime(new Date('2027-01-01T00:01:00+01:00'));await p.reload()
 await p.waitForFunction(()=>testApi.state.invoices[0].payments?.length===3)
 assert.deepEqual(await status(),[100,'partial',3])
 assert.ok(await p.evaluate(ref=>testApi.reversePayment(testApi.state.invoices[0],testApi.state.invoices[0].payments[1].id,testApi.today(),'heute'),ref))
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 console.log(engine,'OK')
 }finally{await browser.close()}
}
;(async()=>{try{for(const engine of (process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit']))await main(engine)}finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
