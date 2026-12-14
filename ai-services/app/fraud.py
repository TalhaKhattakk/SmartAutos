"""Rule-based listing risk scoring (FR-M7-01 to FR-M7-04). No trained model is involved."""
import io
import re
from statistics import median

from PIL import Image, ImageStat, UnidentifiedImageError

# Images whose 64-bit difference hashes differ in at most this many bits count as near-duplicates.
DUPLICATE_DISTANCE = 6

PHRASES = [
    ("High", "Asks for payment outside the platform",
     r"advance payment|payment in advance|pay (me )?(in )?advance|easy ?paisa|jazz ?cash|western union|"
     r"bank transfer|send (the )?(money|payment)"),
    ("High", "Suggests the part may be stolen or has no lawful origin", r"\bstolen\b|no documents? needed"),
    ("Medium", "Asks the buyer to deal outside the platform", r"whats ?app|\b03\d{2}[- ]?\d{7}\b|call me (on|at)"),
    ("Medium", "Suggests a counterfeit or copy part", r"\breplica\b|first copy|master copy|\bcounterfeit\b"),
]

CATEGORY_WORDS = {
    "Brakes": r"brake (pad|disc|shoe|rotor)s?|caliper",
    "Batteries": r"\bbatter(y|ies)\b",
    "Filters": r"(oil|air|fuel|cabin) filter",
    "Lighting": r"head ?light|tail ?light|fog ?lamp|\bbulbs?\b",
    "Cooling System": r"radiator|thermostat",
    "Suspension and Steering": r"shock absorber|\bstruts?\b",
    "Transmission": r"clutch|gear ?box",
    "Body Parts": r"bumper|fender|side mirror",
}


def image_hash(data):
    """64-bit difference hash as 16 hex digits, or None when the image cannot be compared."""
    try:
        with Image.open(io.BytesIO(data)) as image:
            grey = image.convert("L")
            # A nearly flat picture would "match" every other flat picture.
            if ImageStat.Stat(grey).stddev[0] < 5:
                return None
            small = grey.resize((9, 8), Image.Resampling.LANCZOS)
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        return None
    pixels = small.tobytes()
    bits = 0
    for row in range(8):
        for column in range(8):
            bits = (bits << 1) | (pixels[row * 9 + column] > pixels[row * 9 + column + 1])
    return f"{bits:016x}"


def distance(a, b):
    return bin(int(a, 16) ^ int(b, 16)).count("1")


def _duplicate_reasons(seller_id, hashes, other_images, times=()):
    """Flags only a photo another seller had first, so a later copy never counts against the original."""
    matches = set()
    for index, mine in enumerate(hashes):
        added = times[index] if index < len(times) else None
        for other in other_images:
            later = added is not None and other.get("addedAt") is not None and other["addedAt"] > added
            if other["sellerId"] != seller_id and not later and distance(mine, other["hash"]) <= DUPLICATE_DISTANCE:
                matches.add(other["listingId"])
    if not matches:
        return []
    return [("High", f'Photo matches another seller\'s listing ({", ".join(sorted(matches))})')]


def _text_reasons(listing, brands):
    title = listing["title"].lower()
    body = f'{title}\n{listing.get("description", "").lower()}'
    reasons = [(severity, label) for severity, label, pattern in PHRASES if re.search(pattern, body)]

    selected = listing.get("brand", "").lower()
    others = [b for b in brands if b.lower() != selected and re.search(rf"\b{re.escape(b.lower())}\b", title)]
    if others and not re.search(rf"\b{re.escape(selected)}\b", title):
        reasons.append(("Medium", f'Title names {", ".join(others)} but the selected brand is {listing.get("brand")}'))

    category = listing.get("category", "")
    own = CATEGORY_WORDS.get(category)
    if not (own and re.search(own, title)):
        for other, pattern in CATEGORY_WORDS.items():
            if other != category and re.search(pattern, title):
                reasons.append(("Medium", f"Title reads like {other} but the selected category is {category}"))
                break
    return reasons


def _price_reasons(price, comparable_prices):
    """Compares with the median of similar listings until the price estimator exists."""
    if len(comparable_prices) < 2:
        return None, []
    typical = round(median(comparable_prices))
    if price < typical * 0.5:
        return typical, [("Medium", f"Price is below half of similar listings (about PKR {typical:,})")]
    if price > typical * 2:
        return typical, [("Medium", f"Price is over double similar listings (about PKR {typical:,})")]
    return typical, []


def score(listing, seller_id, image_hashes, other_images, comparable_prices, brands, image_times=()):
    typical, price_reasons = _price_reasons(listing["price"], comparable_prices)
    reasons = [
        *_duplicate_reasons(seller_id, image_hashes, other_images, image_times),
        *_text_reasons(listing, brands),
        *price_reasons,
    ]
    severities = [severity for severity, _ in reasons]
    if "High" in severities or severities.count("Medium") >= 2:
        risk = "High"
    elif severities:
        risk = "Medium"
    else:
        risk = "Low"
    return {
        "riskLevel": risk,
        "reasons": [message for _, message in reasons],
        "typicalPrice": typical,
        "priceChecked": typical is not None,
    }
