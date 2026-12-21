// Real browser actions on an unchanged, isolated copy of the standalone HTML.
// Only synthetic fixtures. An optional output directory feeds the independent validators.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const pw = require('playwright')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'finanzbuch-pdf-'))
const file = path.join(tmp, 'index.html')
fs.copyFileSync(path.resolve(__dirname, '../index.html'), file)
const output = process.env.ZUGFERD_OUTPUT
if (output) fs.mkdirSync(output, {recursive:true})

async function capture(page, action) {
  const [file] = await Promise.all([page.waitForEvent('download'), action()])
  return { bytes:fs.readFileSync(await file.path()), name:file.suggestedFilename() }
}
async function backup(page) {
  await page.click('#btnExport')
  const {bytes} = await capture(page, () => page.click('#btnExpJson'))
  await page.keyboard.press('Escape')
  return JSON.parse(bytes.toString())
}
async function importFixture(p, data) {
  await p.click('#btnExport')
  p.once('dialog', d => d.accept())
  await p.setInputFiles('#fileJsonReplace', {
    name:'synthetisch.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(data))
  })
  await p.waitForSelector('#exportDialog',{state:'hidden'})
  await p.waitForSelector('#saveStatus.ok')
}
async function checkControls(p) {
  const issues = await p.locator('#previewDialog').evaluate(d => {
    const bad = []
    for (const b of d.querySelectorAll('button:not([hidden])')) {
      const r = b.getBoundingClientRect()
      if (!b.innerText.trim() || b.scrollWidth > b.clientWidth+1 || b.scrollHeight > b.clientHeight+1 ||
        !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) bad.push(b.innerText)
    }
    for (const el of [d,d.querySelector('#previewHost')]) if (el.scrollWidth>el.clientWidth+1) bad.push(el.id)
    return bad
  })
  assert.deepEqual(issues, [])
}
async function main(engine) {
  const browser = await pw[engine].launch(engine==='chromium' ? {executablePath:process.env.CHROMIUM_PATH} : {})
  const problems = [], pdfs = []
  const open = async context => {
    const p = await context.newPage()
    p.setDefaultTimeout(7500)
    p.on('pageerror', e => problems.push(e.message))
    p.on('request', r => {if (/^https?:/.test(r.url())) problems.push(r.url())})
    p.on('download', d => {if (/\.pdf$/i.test(d.suggestedFilename())) pdfs.push(d.suggestedFilename())})
    await p.goto(pathToFileURL(file).href)
    await p.waitForSelector('[data-preview=inv-2]')
    return p
  }
  async function pdf(page, name, input='click') {
    await checkControls(page)
    const b = page.getByRole('button',{name:'ZUGFeRD-PDF laden', exact:true})
    assert.ok(await b.isVisible(), name+' · '+await page.innerText('#pdfMessage'))
    const {bytes, name:filename} = await capture(page, () => input==='enter' ? b.press('Enter') : input==='touch' ? b.tap() : b.click())
      .catch(async e=>{throw new Error(name+' · '+await page.innerText('#pdfMessage'),{cause:e})})
    assert.match(filename, /^[\p{L}\d._-]+-ZUGFeRD\.pdf$/u)
    assert.equal(bytes.subarray(0,8).toString(), '%PDF-1.7')
    const s = bytes.toString('latin1')
    assert.match(s, /\/AFRelationship \/Alternative/)
    assert.equal(s.match(/\/Type \/EmbeddedFile\b/g)?.length, 1)
    assert.match(s, /<fx:ConformanceLevel>EN 16931<\/fx:ConformanceLevel>/)
    assert.ok(!s.includes('PRIVATE_TEST_MARKER'))
    const start = s.indexOf('<?xml version=')
    const end = s.indexOf('</rsm:CrossIndustryInvoice>', start)
    assert.ok(start > 0 && end > start)
    const xml = bytes.subarray(start, end+'</rsm:CrossIndustryInvoice>'.length).toString()
    if (output) fs.writeFileSync(path.join(output,engine+'-'+name+'.pdf'), bytes)
    assert.match(await page.innerText('#pdfMessage'), /factur-x\.xml/)
    const result = await page.evaluate(xml => {
      const doc = new DOMParser().parseFromString(xml,'application/xml')
      if (doc.querySelector('parsererror')) throw Error('XML syntax')
      const all = (node,key) => Array.from(node.getElementsByTagNameNS('*',key))
      const read = (node,key) => all(node,key)[0]?.textContent
      const totals = all(doc,'SpecifiedTradeSettlementHeaderMonetarySummation')[0]
      return {
        number:read(all(doc,'ExchangedDocument')[0],'ID'),
        buyer:read(doc,'BuyerReference'),
        net:read(totals,'TaxBasisTotalAmount'), vat:read(totals,'TaxTotalAmount'),
        gross:read(totals,'GrandTotalAmount'), paid:read(totals,'TotalPrepaidAmount'),
        due:read(totals,'DuePayableAmount'),
        units:all(doc,'BilledQuantity').map(el=>el.getAttribute('unitCode')),
        category:all(doc,'CategoryCode').map(el=>el.textContent)
      }
    }, xml)
    return {...result, xml}
  }
  try {
    const context = await browser.newContext({offline:true,viewport:{width:1360,height:940}})
    const p = await open(context)
    const preview = id => p.click('[data-preview="'+id+'"]')
    const close = () => p.keyboard.press('Escape')
    const root = await backup(p)
    await preview('inv-2')
    assert.equal(await p.locator('#previewHost svg.a4:visible').count(),1)
    assert.match(await p.innerText('#previewHost'),/6\.069,00/)
    await p.click('#btnLayout')
    assert.ok(await p.isVisible('#previewHost .din-page'))
    await p.click('#btnLayout')
    const standard = await pdf(p,'standard','enter')
    assert.deepEqual([standard.number,standard.net,standard.vat,standard.gross,standard.due,standard.units],
      ['RE-2026-002','5100.00','969.00','6069.00','6069.00',['DAY']])
    await close()
    await preview('inv-1')
    const paid = await pdf(p,'paid')
    assert.deepEqual([paid.paid,paid.due],['5973.80','0.00'])
    await close()
    await preview('inv-3')
    assert.ok(await p.isHidden('#btnZugferd') && await p.isHidden('#btnPrepareInvoice'))
    assert.match(await p.innerText('#pdfMessage'),/Angebote/)
    await p.evaluate(()=>{window.print=()=>document.body.dataset.printed='yes'})
    await p.click('#btnDoPrint')
    await p.waitForSelector('body[data-printed=yes]')
    assert.match(await p.locator('#printSheet').textContent(),/AN-2026-001/)
    await p.click('#btnNewQuote')
    assert.ok(await p.isHidden('#invoiceHint') && await p.isDisabled('#iStatus option[value=issued]'))
    await close()

    // A draft never downloads as a final invoice. Issue it only after correcting all data.
    await p.click('#btnNewInvoice')
    await p.fill('#iNumber','MUSTER/2026 & 42')
    await p.fill('#iReference','Auftrag „Büro“ <A> & 7')
    await p.fill('#iSupplier','L-17')
    await p.fill('#iDate','2026-09-10')
    await p.fill('#iDue','2026-09-24')
    const line = async (n,desc,qty,unit,price,vat) => {
      if(n) await p.click('#btnAddLine')
      const r=p.locator('.line-row').nth(n)
      for (const [k,v] of Object.entries({desc,qty,unit,price})) await r.locator('[data-k='+k+']').fill(String(v))
      await r.locator('[data-k=vat]').selectOption(String(vat))
    }
    await line(0,'Testposition',1,'Unbekannt',0.03,19)
    await line(1,'Zweite Position',1,'Stück',0.03,19)
    await line(2,'Fachbücher & Pläne <A>',1.75,'Std.',23.42,7)
    await line(3,'Nullsteuersatz',10,'Pausch.',10.90,0)
    await p.click('#saveInvoice')
    const draftId = await p.locator('[data-edit-inv]').first().getAttribute('data-edit-inv')
    await preview(draftId)
    assert.ok(await p.isHidden('#btnZugferd'))
    await p.click('#btnPrepareInvoice')
    assert.equal(await p.inputValue('#iStatus'),'issued')
    const problem = async re => {
      await p.click('#saveInvoice')
      assert.match(await p.innerText('#issueError'),re)
      assert.ok(await p.isVisible('#invoiceDialog'))
    }
    await problem(/Leistungsdatum/)
    assert.ok(await p.isVisible('#serviceDate[aria-invalid=true]'))
    await p.fill('#serviceDate','2026-09-08')
    await problem(/Einheit/)
    assert.ok(await p.isVisible('[data-k=unit][aria-invalid=true]'))
    await p.fill('[data-k=unit] >> nth=0','Stk.')
    await p.fill('[data-k=desc] >> nth=0','Falsches Zeichen 🪐')
    await problem(/Zeichen/)
    await p.fill('[data-k=desc] >> nth=0','Prüfung • Köln')
    await p.click('#saveInvoice')
    const mix = await pdf(p,'mixed')
    assert.deepEqual([mix.number,mix.buyer,mix.net,mix.vat,mix.gross,mix.due],
      ['MUSTER/2026 & 42','Auftrag „Büro“ <A> & 7','150.05','2.88','152.93','152.93'])
    assert.deepEqual(mix.units,['H87','H87','HUR','LS'])
    assert.deepEqual(mix.category,['S','S','S','Z','S','S','Z'])
    assert.match(mix.xml,/Fachbücher &amp; Pläne &lt;A&gt;/)
    assert.match(mix.xml,/<ram:ID>L-17<\/ram:ID>/)
    await close()
    await p.reload()
    await p.waitForSelector('[data-preview="'+draftId+'"]')
    await preview(draftId)
    assert.equal((await pdf(p,'reopened')).xml,mix.xml)
    await close()
    const payment = async amount => {
      const answers=['2026-09-11',amount]
      const reply = d=>d.accept(answers.shift())
      p.on('dialog',reply)
      await p.click('[data-book-euer="'+draftId+'"]')
      p.off('dialog',reply)
      assert.equal(answers.length,0)
      await p.waitForSelector('#saveStatus.ok')
    }
    await payment('20,35')
    await preview(draftId)
    const partial = await pdf(p,'partial')
    assert.deepEqual([partial.paid,partial.due],['20.35','132.58'])
    await close()
    await payment('132,58')
    await preview(draftId)
    assert.equal((await pdf(p,'settled')).due,'0.00')
    await close()
    const ledger = (await backup(p)).ledger.filter(x=>x.invoiceId===draftId)
    assert.equal(ledger.reduce((n,r)=>n+Math.round(r.gross*100),0),15293)
    assert.equal(ledger.reduce((n,r)=>n+Math.round(r.vat*100),0),288)

    // The tax number alone does not qualify as BT-31. The supplier ID must
    // also be in BT-29. A missing IBAN must not invent a payment instruction.
    await p.click('#btnProfile')
    await p.check('#pKlein')
    await p.fill('#pCompany','Demo 04 & 05 – Übungsbetrieb')
    await p.fill('#pTax','12/345/67890')
    await p.fill('#pIban','')
    await p.click('#profileForm [type=submit]')
    await p.click('#btnNewInvoice')
    await p.fill('#iNumber','KU-17')
    await p.selectOption('#iStatus','issued')
    await p.fill('#serviceDate','2026-09-10')
    await p.click('#saveInvoice')
    const small = await pdf(p,'exempt')
    assert.deepEqual([small.net,small.vat,small.category],['1500.00','0.00',['E','E']])
    assert.match(small.xml,/§ 19 UStG/)
    assert.match(small.xml,/<ram:ID>12\/345\/67890<\/ram:ID>/)
    assert.doesNotMatch(small.xml,/IBANID/)
    await close()
    await preview('inv-2')
    assert.equal((await pdf(p,'frozen')).xml,standard.xml)
    await close()

    const custom = structuredClone(root)
    custom.ledger[0].desc='PRIVATE_TEST_MARKER'
    const seed=custom.invoices.find(i=>i.id==='inv-2')
    const invoice=(id,change)=>{
      const i=structuredClone(seed)
      i.id=id;i.number='RE-'+id
      change(i)
      custom.invoices.push(i)
    }
    invoice('example',i=>{
      i.number='MUSTER-001'
      i.date='2026-12-15'; i.serviceDate='2026-12-11'; i.due='2026-12-29'
      i.buyerReference='Musterbeleg – keine Zahlungsaufforderung'
      i.vatBasis='category'
      i.sender={company:'Beispielstudio für Gestaltung',street:'Musterweg 14',city:'04109 Leipzig',
        taxId:'12/345/67890',email:'rechnung@studio.example',iban:'',bank:'',kleinunternehmer:false}
      i.supplierId='MUSTER-17'
      i.recipient={id:'synthetic',name:'Demokunde 02 · Verlag',street:'Beispielstraße 7',city:'01067 Dresden',
        contact:'Team Redaktion',email:'buchhaltung@verlag.example',vatId:''}
      i.items=[
        {desc:'Konzept und Gestaltung des Jahresberichts',qty:2,unit:'Tage',price:630,vat:19},
        {desc:'Satz und Bildbearbeitung',qty:4.5,unit:'Std.',price:80,vat:19},
        {desc:'Druckfreigabe und Reinzeichnung',qty:1,unit:'Pausch.',price:180,vat:19}
      ]
    })
    invoice('long',i=>{
      i.items=Array.from({length:72},(_,idx)=>({
        desc:'Prüfposition '+(idx+1)+' · Beratung für Bär & Co. '+(idx%3 ? '': 'Ausführliche Dokumentation und Übergabe. '),
        qty:0.25,price:160,unit:'h',vat:19
      }))
    })
    invoice('old',i=>{i.items=[1,2].map(n=>({desc:'Alt '+n,qty:1,price:0.03,unit:'Tage',vat:19}))})
    invoice('wrongiban',i=>{i.sender.iban='DE00 3704 0044 0532 0130 00'})
    invoice('wrongcity',i=>{i.recipient.city='Paris'})
    invoice('tax',i=>{i.sender.taxId=''})
    invoice('void',i=>{i.status='void'})
    invoice('impossible',i=>{i.status='paid'})
    invoice('zero',i=>{
      i.recipient.vatId='';i.recipient.email='';i.recipient.contact=''
      i.items=[{desc:'Beispiel mit Nullsteuersatz',qty:1,price:56,unit:'Stk.',vat:0}]
    })
    invoice('allunits',i=>{
      i.vatBasis='category'
      i.items='Einheit Stk. Std. Min. Tag Woche Monat Jahr Pausch. km m m² m³ kg g l kWh Tonne Set Hundert Paar'.split(' ')
        .map((unit,index)=>({desc:'Muster '+(index+1),qty:1,unit,price:12.50,vat:19}))
    })
    invoice('width',i=>{
      i.number='MUSTER-'+'W'.repeat(52)
      i.sender.company='Demobetrieb 09 '+'W'.repeat(110)
      i.recipient.name='Beispielkunde '+'W'.repeat(120)
      i.items=[{desc:'Überlange Beschreibung '+'W'.repeat(942),qty:126.123456,unit:'Monat',price:345.14,vat:19}]
    })
    await importFixture(p,custom)
    const before = pdfs.length
    for (const [id,reason] of [['old',/Rundung/],['wrongiban',/IBAN/],['wrongcity',/Anschrift/],['tax',/Steuernummer/],['void',/Stornierte/],['impossible',/Zahlungsstatus/]]) {
      await preview(id)
      assert.ok(await p.isHidden('#btnZugferd'))
      assert.match(await p.innerText('#pdfMessage'),reason)
      await close()
    }
    assert.equal(pdfs.length,before)
    await preview('example')
    const sample=await pdf(p,'example')
    assert.deepEqual([sample.net,sample.vat,sample.due],['1800.00','342.00','2142.00'])
    assert.doesNotMatch(sample.xml,/IBANID/)
    await close()
    await preview('zero')
    const zero=await pdf(p,'zero')
    assert.deepEqual([zero.vat,zero.category],['0.00',['Z','Z']])
    assert.doesNotMatch(zero.xml,/ExemptionReason/)
    await close()
    await preview('allunits')
    const all=await pdf(p,'units')
    assert.deepEqual(all.units,'C62 H87 HUR MIN DAY WEE MON ANN LS KMT MTR MTK MTQ KGM GRM LTR KWH TNE SET CEN PR'.split(' '))
    await close()
    await preview('long')
    assert.ok(await p.locator('#previewHost svg.a4').count()>=3)
    const long=await pdf(p,'long')
    assert.equal(long.units.length,72)
    assert.equal(long.gross,'3427.20')
    await close()
    await preview('width')
    await pdf(p,'width')
    await close()

    // Keep the old preview open in one tab while voiding the invoice in another.
    const other=await open(context)
    await other.waitForSelector('[data-preview=long]')
    await preview('inv-2')
    const prior=pdfs.length
    other.once('dialog',d=>d.accept())
    await other.click('[data-void=inv-2]')
    await other.waitForSelector('#saveStatus.ok')
    await p.bringToFront()
    await p.click('#btnZugferd')
    await p.waitForSelector('#btnZugferd[hidden]',{state:'attached'})
    assert.match(await p.innerText('#pdfMessage'),/geändert/)
    assert.equal(pdfs.length,prior)
    await close()
    await preview('inv-2')
    assert.ok(await p.isHidden('#btnZugferd'))
    await context.close()

    for(const width of [320,390,820]){
      const c=await browser.newContext({hasTouch:true,viewport:{width,height:820},offline:true,colorScheme:width===320?'dark':'light'})
      const phone=await open(c)
      await phone.tap('[data-preview=inv-2]')
      await checkControls(phone)
      if(width<760) assert.ok(await phone.isVisible('#previewHost .din-page'))
      await phone.tap('#btnLayout')
      await checkControls(phone)
      if(width<760) assert.ok(await phone.isVisible('svg.a4'))
      assert.equal((await pdf(phone,'touch'+width,'touch')).xml,standard.xml)
      await phone.click('#previewDialog [data-close]')
      assert.ok(await phone.isHidden('#previewDialog'))
      await phone.tap('#btnNewInvoice')
      await phone.selectOption('#iStatus','issued')
      await phone.tap('#saveInvoice')
      assert.ok(await phone.isVisible('#serviceDate[aria-invalid=true]'))
      const visible=await phone.evaluate(()=>['#serviceDate','#saveInvoice','#issueError'].every(id=>{
        const el=document.querySelector(id),r=el.getBoundingClientRect()
        return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
          el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
      }))
      assert.ok(visible,engine+' '+width+' controls clipped')
      await phone.fill('#serviceDate','2026-09-10')
      await phone.fill('#iNumber','MOBIL-'+width)
      await phone.tap('#saveInvoice')
      assert.equal((await pdf(phone,'issued'+width,'touch')).number,'MOBIL-'+width)
      await c.close()
    }
    assert.deepEqual(problems,[])
    console.log(engine,browser.version(),pdfs.length,'Downloads, Belegprüfung, Import, Tabwechsel und Touch OK')
  } finally {await browser.close()}
}
;(async()=>{
  for(const engine of (process.argv.length>2 ? process.argv.slice(2) : ['chromium','webkit'])) await main(engine)
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>fs.rmSync(tmp,{recursive:true,force:true}))
