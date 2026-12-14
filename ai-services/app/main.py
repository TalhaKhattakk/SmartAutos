"""SmartAutos AI services. Only the Express backend calls this, so run it on localhost."""
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field

from . import compatibility, fraud

MAX_IMAGE_BYTES = 5 * 1024 * 1024

app = FastAPI(title="SmartAutos AI services", version="1.0.0")


class Fitment(BaseModel):
    make: str
    model: str
    yearFrom: int = Field(ge=1900, le=2200)
    yearTo: int = Field(ge=1900, le=2200)
    variant: str = "All"
    partNumber: str = ""
    oemNumber: str = ""


class Part(BaseModel):
    partNumber: str = ""
    oemNumbers: list[str] = []
    universal: bool = False
    declaredFitments: list[Fitment] = []


class Vehicle(BaseModel):
    make: str
    model: str
    year: int
    variant: str = ""


class CompatibilityRequest(BaseModel):
    part: Part
    vehicle: Vehicle
    fitments: list[Fitment] = []


class ValidationRequest(BaseModel):
    part: Part
    fitments: list[Fitment] = []


class Listing(BaseModel):
    title: str
    description: str = ""
    category: str = ""
    brand: str = ""
    price: float


class OtherImage(BaseModel):
    hash: str
    listingId: str
    sellerId: str
    addedAt: float | None = None


class FraudRequest(BaseModel):
    listing: Listing
    sellerId: str
    imageHashes: list[str] = []
    imageTimes: list[float] = []  # when each photo in imageHashes was first submitted
    otherImages: list[OtherImage] = []
    comparablePrices: list[float] = []
    brands: list[str] = []


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/compatibility/check")
def check_compatibility(body: CompatibilityRequest):
    data = body.model_dump()
    return compatibility.check(data["part"], data["vehicle"], data["fitments"])


@app.post("/compatibility/validate")
def validate_fitment(body: ValidationRequest):
    data = body.model_dump()
    return {"warnings": compatibility.validate_declared(data["part"], data["fitments"])}


@app.post("/images/hash")
async def hash_image(request: Request):
    data = await request.body()
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(413, "Image is too large.")
    return {"hash": fraud.image_hash(data)}


@app.post("/fraud/score")
def score_listing(body: FraudRequest):
    data = body.model_dump()
    return fraud.score(
        data["listing"], data["sellerId"], data["imageHashes"],
        data["otherImages"], data["comparablePrices"], data["brands"], data["imageTimes"],
    )
