"""Rule-based compatibility check against the fitment catalogue (FR-M4-02 to FR-M4-04).

No machine learning: a part is matched to catalogue records by part or OEM number, then the
buyer's vehicle is compared with those records.
"""
import re

COMPATIBLE = "Compatible"
NOT_COMPATIBLE = "Not compatible"
UNCERTAIN = "Uncertain"


def normalise_number(value):
    return re.sub(r"[^A-Z0-9]", "", (value or "").upper())


def _text(value):
    return (value or "").strip().lower()


def records_for_part(part, fitments):
    """Catalogue records that share a part number or OEM number with the part."""
    numbers = {normalise_number(n) for n in [part.get("partNumber"), *part.get("oemNumbers", [])]} - {""}
    return [
        f for f in fitments
        if numbers & {normalise_number(f.get("partNumber")), normalise_number(f.get("oemNumber"))}
    ]


def _same_model(a, b):
    return _text(a["make"]) == _text(b["make"]) and _text(a["model"]) == _text(b["model"])


def _any_variant(value):
    return _text(value) in ("", "all")


def check(part, vehicle, fitments):
    name = f'{vehicle["make"]} {vehicle["model"]} {vehicle["year"]} {vehicle.get("variant") or ""}'.strip()
    records = records_for_part(part, fitments)

    def answer(result, explanation, matched=(), conflicts=()):
        return {"result": result, "explanation": explanation, "matched": list(matched), "conflicts": list(conflicts)}

    if not records:
        return answer(UNCERTAIN, "The fitment catalogue has no record for this part number, so fit cannot be confirmed.")

    model_records = [r for r in records if _same_model(r, vehicle)]
    if not model_records:
        listed = sorted({f'{r["make"]} {r["model"]}' for r in records})
        return answer(
            UNCERTAIN,
            f'The catalogue lists this part for {", ".join(listed)}. It has no record either way for {name}.',
            matched=["Part number"],
        )

    year_records = [r for r in model_records if r["yearFrom"] <= vehicle["year"] <= r["yearTo"]]
    if not year_records:
        ranges = sorted({f'{r["yearFrom"]}-{r["yearTo"]}' for r in model_records})
        return answer(
            NOT_COMPATIBLE,
            f'This part is listed for model years {", ".join(ranges)}, not {vehicle["year"]}.',
            matched=["Part number", "Make and model"],
            conflicts=["Year"],
        )

    matched = ["Part number", "Make and model", "Year"]
    if any(_any_variant(r.get("variant")) for r in year_records):
        return answer(COMPATIBLE, f"The catalogue lists this part for {name}.", matched=matched)

    variants = sorted({r["variant"] for r in year_records})
    if _any_variant(vehicle.get("variant")):
        return answer(
            UNCERTAIN,
            f'Fit depends on the variant ({", ".join(variants)}). Choose your variant to check.',
            matched=matched,
        )
    if _text(vehicle["variant"]) in {_text(v) for v in variants}:
        return answer(COMPATIBLE, f"The catalogue lists this part for {name}.", matched=[*matched, "Variant"])
    return answer(
        NOT_COMPATIBLE,
        f'This part is listed for the {", ".join(variants)} variant, not {vehicle["variant"]}.',
        matched=matched,
        conflicts=["Variant"],
    )


def validate_declared(part, fitments):
    """Warnings for a seller whose declared fitment disagrees with the catalogue."""
    records = records_for_part(part, fitments)
    if not records:
        return []
    warnings = []
    if part.get("universal"):
        warnings.append("You marked this part universal, but the catalogue lists it only for specific vehicles.")
    for declared in part.get("declaredFitments", []):
        label = f'{declared["make"]} {declared["model"]} {declared["yearFrom"]}-{declared["yearTo"]}'
        same = [r for r in records if _same_model(r, declared)]
        if not same:
            warnings.append(f"{label}: the catalogue does not list this part number for this model.")
            continue
        covered = {year for r in same for year in range(r["yearFrom"], r["yearTo"] + 1)}
        if any(year not in covered for year in range(declared["yearFrom"], declared["yearTo"] + 1)):
            warnings.append(f"{label}: some of these years are outside the catalogue's range.")
        variants = {_text(r.get("variant")) for r in same}
        if not _any_variant(declared.get("variant")) and not variants & {"", "all", _text(declared["variant"])}:
            warnings.append(f'{label}: the catalogue does not list the {declared["variant"]} variant.')
    return warnings
