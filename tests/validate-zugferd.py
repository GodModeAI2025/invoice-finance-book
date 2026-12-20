"""Independent, local checks of the files downloaded by tests/zugferd.cjs.
See docs/TESTS.md. All validators are required. No online validation service.
"""
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
from hashlib import sha256
from importlib.resources import files
from pathlib import Path
import os
import subprocess
import sys
import tempfile
import zipfile

from lxml import etree as ET
from pypdf import PdfReader
from saxonche import PySaxonProcessor


def require(condition, explanation):
    if not condition:
        raise ValueError(explanation)


def run(*args, cwd=None):
    return subprocess.run(args, cwd=cwd, check=True, stdout=subprocess.PIPE,
                          stderr=subprocess.PIPE, timeout=90).stdout


def compact(s):
    return "".join(s.split())


def money(value):
    return f"{Decimal(value):,.2f}".translate(str.maketrans(",.", ".,")) + "€"


def visible_values(xml, pdf):
    # Poppler and the XML reader work independently of the browser and each other.
    text = compact(run("pdftotext", "-raw", str(pdf), "-").decode())
    rules = [
        ".//{*}ExchangedDocument/{*}ID", ".//{*}BuyerReference", ".//{*}IBANID",
        ".//{*}SellerTradeParty/{*}ID", ".//{*}SpecifiedTaxRegistration/{*}ID",
        ".//{*}PostalTradeAddress/{*}LineOne", ".//{*}PostalTradeAddress/{*}CityName",
        ".//{*}SellerTradeParty/{*}Name", ".//{*}BuyerTradeParty/{*}Name",
        ".//{*}DefinedTradeContact/{*}PersonName", ".//{*}EmailURIUniversalCommunication/{*}URIID",
        ".//{*}ExemptionReason"
    ]
    for rule in rules:
        for el in xml.findall(rule):
            require(compact(el.text) in text, f"{pdf.name}: missing {rule} in visible invoice")
    for date in xml.findall(".//{*}DateTimeString"):
        s = date.text
        require(f"{s[6:]}.{s[4:6]}.{s[:4]}" in text, f"{pdf.name}: date")
    sums = xml.find(".//{*}SpecifiedTradeSettlementHeaderMonetarySummation")
    for key, label in [("TaxBasisTotalAmount", "Nettobetrag"), ("GrandTotalAmount", "Gesamtbetrag"),
                       ("TotalPrepaidAmount", "Bereitsgezahlt"), ("DuePayableAmount", "OffenerBetrag")]:
        value = sums.findtext("{*}" + key)
        if key == "DuePayableAmount" and sums.find("{*}TotalPrepaidAmount") is None:
            label = "Gesamtbetrag"
        if value is not None:
            require(label + money(value) in text, f"{pdf.name}: {key} mismatch")
    for tax in xml.findall(".//{*}ApplicableHeaderTradeSettlement/{*}ApplicableTradeTax"):
        rate = tax.findtext("{*}RateApplicablePercent")
        basis = money(tax.findtext("{*}BasisAmount"))
        label = "Umsatzsteuer·befreit" if tax.findtext("{*}CategoryCode") == "E" else f"{rate}%USt.auf{basis}"
        require(label + money(tax.findtext("{*}CalculatedAmount")) in text, f"{pdf.name}: VAT mismatch")
    for row in xml.findall(".//{*}IncludedSupplyChainTradeLineItem"):
        for key in ["ChargeAmount", "LineTotalAmount"]:
            require(money(row.findtext(".//{*}" + key)) in text, f"{pdf.name}: line {key}")
        name = row.findtext(".//{*}SpecifiedTradeProduct/{*}Name")
        # A long description can wrap around a repeated page heading or a quantity.
        require(compact(name)[:18] in text, f"{pdf.name}: line description")


def extract(pdf):
    reader = PdfReader(str(pdf), strict=True)
    require(not reader.is_encrypted, "Encrypted PDF")
    catalog = reader.trailer["/Root"]
    require(len(catalog["/AF"]) == 1, "Expected one associated file")
    spec = catalog["/AF"][0].get_object()
    require(spec["/AFRelationship"] == "/Alternative" and spec["/F"] == spec["/UF"] == "factur-x.xml",
            "Incorrect file relationship")
    payload = spec["/EF"]["/F"]
    require(payload["/Subtype"] == "/text/xml", "MIME type")
    data = payload.get_data()
    require(reader.attachments["factur-x.xml"] == [data] and payload["/Params"]["/Size"] == len(data),
            "File tree and AF differ")
    with tempfile.TemporaryDirectory() as d:
        path = Path(d) / "factur-x.xml"
        run("pdfdetach", "-savefile", "factur-x.xml", "-o", str(path), str(pdf))
        require(path.read_bytes() == data, "Second attachment reader disagrees")
    xmp = ET.fromstring(catalog["/Metadata"].get_data())
    for name, value in [("DocumentFileName", "factur-x.xml"), ("DocumentType", "INVOICE"),
                        ("Version", "1.0"), ("ConformanceLevel", "EN 16931")]:
        require(xmp.findtext(".//{urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#}" + name) == value,
                "Invalid XMP field " + name)
    doc = ET.fromstring(data, ET.XMLParser(resolve_entities=False, no_network=True))
    visible_values(doc, pdf)
    return data


def mustang(pdf):
    jar = Path(os.environ["MUSTANG_JAR"]).resolve()
    with tempfile.TemporaryDirectory() as d:
        result = run(os.environ.get("JAVA", "java"), "-Xmx768m", "-Dfile.encoding=UTF-8",
                     "-Djava.awt.headless=true", "-jar", str(jar), "--action", "validate",
                     "--disable-file-logging", "--source", str(pdf), cwd=d)
    report = ET.fromstring(result)
    vera = report.find(".//validationReport")
    require(vera.get("profileName") == "PDF/A-3b validation profile" and vera.get("isCompliant") == "true",
            "veraPDF did not accept PDF/A-3b")
    for k in ["./pdf/summary", "./xml/summary", "./summary"]:
        require(report.find(k).get("status") == "valid", f"{pdf.name}: {k}")
    require(report.findtext("./xml/info/profile") == "urn:cen.eu:en16931:2017", "Incorrect profile")
    # Mustang also reports non-binding notices from its additional XRechnung pass.
    require(not any(report.findall(".//" + tag) for tag in ("error", "fatal", "warning")), "Mustang issues")
    notices = report.findall(".//notice")
    require(all("XRechnung-CII-validation.xsl" in n.text for n in notices), "Unexpected profile notice")
    print(pdf.name, "PDF/A-3b and EN 16931 OK,", len(notices), "XRechnung notices", flush=True)


def validate(directory):
    pdfs = sorted(directory.glob("*.pdf"))
    require(pdfs, "No downloads found")
    jar = Path(os.environ["MUSTANG_JAR"])
    require(sha256(jar.read_bytes()).hexdigest() == "b1e6b4acc5ff0ea9458d3c57f21291f2614560a10e9ac9bb47df826b5b7641b0",
            "Use the official Mustang-CLI 2.27.0 JAR")
    with tempfile.TemporaryDirectory() as d, PySaxonProcessor(license=False) as proc:
        work = Path(d)
        with zipfile.ZipFile(jar) as archive:
            for name in archive.namelist():
                if name.startswith(("schema/ZF_260/EN16931/", "xslt/ZF_260/FACTUR-X_EN16931",
                                    "xslt/en16931schematron/EN16931-CII")):
                    archive.extract(name, work)
        current = Path(str(files("facturx"))) / "xsd_and_schematron/facturx-en16931"
        require("1.09.2" in (current / "FACTUR-X_EN16931_codedb.xml").read_text(), "Expected Factur-X 1.09.2")
        sources = {
            "2.5.2": (current, current / "FACTUR-X_EN16931.xslt"),
            "2.6": (work / "schema/ZF_260/EN16931", work / "xslt/ZF_260/FACTUR-X_EN16931.xslt"),
            "CEN": (None, work / "xslt/en16931schematron/EN16931-CII-validation.xslt"),
        }
        xml_files = []
        for i, pdf in enumerate(pdfs):
            xml = work / f"{i}.xml"
            xml.write_bytes(extract(pdf))
            xml_files.append(xml)
        # Run the stylesheets ourselves. A missing Saxon service must never turn
        # a skipped Schematron run into a successful test.
        processor = proc.new_xslt30_processor()
        for profile, (folder, sheet) in sources.items():
            schema = ET.XMLSchema(ET.parse(str(folder / "Factur-X_EN16931.xsd"))) if folder else None
            transform = processor.compile_stylesheet(stylesheet_file=str(sheet))
            for pdf, xml in zip(pdfs, xml_files):
                if schema is not None:
                    schema.assertValid(ET.parse(str(xml)))
                report = ET.fromstring(transform.transform_to_string(source_file=str(xml)).encode())
                failed = report.findall(".//{*}failed-assert")
                require(report.findall(".//{*}fired-rule"), f"{profile}: no rules executed")
                require(not failed, f"{pdf.name} {profile}: {[a.get('id') for a in failed]}")
            print(profile, len(pdfs), "documents OK", flush=True)
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(mustang, pdfs))


if __name__ == "__main__":
    validate(Path(sys.argv[1]).resolve())
