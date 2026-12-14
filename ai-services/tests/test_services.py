import io

from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from app.main import app

client = TestClient(app)

PADS = {"partNumber": "04465-02310", "oemNumbers": ["04465-12610"]}
RECORDS = [
    {"make": "Toyota", "model": "Corolla", "yearFrom": 2014, "yearTo": 2023, "variant": "GLi 1.3", "partNumber": "04465-02310"},
    {"make": "Toyota", "model": "Corolla", "yearFrom": 2014, "yearTo": 2023, "variant": "Altis 1.6", "partNumber": "04465-02310"},
]


def check(make="Toyota", model="Corolla", year=2018, variant="GLi 1.3", part=PADS):
    body = {"part": part, "vehicle": {"make": make, "model": model, "year": year, "variant": variant}, "fitments": RECORDS}
    return client.post("/compatibility/check", json=body).json()


def test_listed_vehicle_is_compatible():
    assert check()["result"] == "Compatible"


def test_oem_number_and_punctuation_are_matched():
    records = [{**RECORDS[0], "partNumber": "", "oemNumber": "0446512610"}]
    body = {"part": PADS, "vehicle": {"make": "toyota", "model": "corolla", "year": 2018, "variant": "gli 1.3"}, "fitments": records}
    assert client.post("/compatibility/check", json=body).json()["result"] == "Compatible"


def test_wrong_year_or_variant_is_not_compatible():
    assert check(year=2010)["conflicts"] == ["Year"]
    assert check(variant="Altis Grande 1.8")["conflicts"] == ["Variant"]


def test_missing_records_are_uncertain_never_compatible():
    assert check(make="Honda", model="Civic")["result"] == "Uncertain"
    assert check(part={"partNumber": "UNKNOWN"})["result"] == "Uncertain"
    assert check(variant="")["result"] == "Uncertain"


def test_seller_is_warned_about_conflicting_fitment():
    declared = [{"make": "Toyota", "model": "Corolla", "yearFrom": 2010, "yearTo": 2023}, {"make": "Honda", "model": "City", "yearFrom": 2018, "yearTo": 2020}]
    body = {"part": {**PADS, "declaredFitments": declared}, "fitments": RECORDS}
    assert len(client.post("/compatibility/validate", json=body).json()["warnings"]) == 2


def photo(offset, fmt="PNG"):
    image = Image.new("RGB", (200, 160), "white")
    draw = ImageDraw.Draw(image)
    draw.ellipse((20 + offset, 20, 110 + offset, 120), fill="black")
    draw.rectangle((140 - offset, 60, 190, 150), fill="gray")
    buffer = io.BytesIO()
    image.save(buffer, fmt)
    return buffer.getvalue()


def hash_of(data):
    return client.post("/images/hash", content=data).json()["hash"]


def score(**changes):
    listing = {"title": "Corolla front brake pads", "description": "Good condition.", "category": "Brakes", "brand": "Bosch", "price": 6000}
    listing.update(changes.pop("listing", {}))
    body = {"listing": listing, "sellerId": "me", "brands": ["Bosch", "Denso"], **changes}
    return client.post("/fraud/score", json=body).json()


def test_ordinary_listing_is_low_risk():
    assert score(comparablePrices=[5500, 6500])["riskLevel"] == "Low"


def test_recompressed_copy_of_another_sellers_photo_is_high_risk():
    mine, theirs = hash_of(photo(0, "JPEG")), hash_of(photo(0, "PNG"))
    other = [{"hash": theirs, "listingId": "lst-9", "sellerId": "them"}]
    assert score(imageHashes=[mine], otherImages=other)["riskLevel"] == "High"
    assert score(imageHashes=[mine], otherImages=[{**other[0], "sellerId": "me"}])["riskLevel"] == "Low"
    assert score(imageHashes=[hash_of(photo(60))], otherImages=other)["riskLevel"] == "Low"


def test_a_later_copy_does_not_count_against_the_original():
    mine = hash_of(photo(0))
    copy = {"hash": mine, "listingId": "lst-9", "sellerId": "them", "addedAt": 2000}
    assert score(imageHashes=[mine], imageTimes=[1000], otherImages=[copy])["riskLevel"] == "Low"
    assert score(imageHashes=[mine], imageTimes=[3000], otherImages=[copy])["riskLevel"] == "High"


def test_blank_or_broken_images_are_not_compared():
    buffer = io.BytesIO()
    Image.new("RGB", (50, 50), "white").save(buffer, "PNG")
    assert hash_of(buffer.getvalue()) is None
    assert hash_of(b"not an image") is None


def test_phrases_price_and_category():
    assert score(listing={"description": "Send advance payment on JazzCash"})["riskLevel"] == "High"
    assert score(listing={"description": "WhatsApp 0300-1234567"})["riskLevel"] == "Medium"
    assert score(listing={"price": 1000}, comparablePrices=[6000, 7000])["riskLevel"] == "Medium"
    assert score(listing={"price": 1000}, comparablePrices=[6000])["priceChecked"] is False
    assert score(listing={"title": "Exide car battery"})["riskLevel"] == "Medium"
    assert score(listing={"title": "Denso brake pads"})["riskLevel"] == "Medium"
