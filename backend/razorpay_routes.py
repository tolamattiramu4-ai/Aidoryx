import os
import hmac
import hashlib
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import razorpay

load_dotenv()

router = APIRouter(prefix="/api/razorpay", tags=["Razorpay"])

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

if not RAZORPAY_KEY_ID or not RAZORPAY_KEY_SECRET:
    raise RuntimeError("Razorpay keys missing in backend .env file")

client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))


class CreateOrderRequest(BaseModel):
    amount: int
    purpose: str = "Aidoryx Service Payment"


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


@router.post("/create-order")
def create_order(data: CreateOrderRequest):
    try:
        if data.amount < 1:
            raise HTTPException(status_code=400, detail="Amount must be at least ₹1")

        order_data = {
            "amount": data.amount * 100,
            "currency": "INR",
            "receipt": "aidoryx_receipt",
            "payment_capture": 1,
            "notes": {
                "project": "Aidoryx",
                "purpose": data.purpose,
            },
        }

        order = client.order.create(data=order_data)

        return {
            "success": True,
            "key_id": RAZORPAY_KEY_ID,
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
            "purpose": data.purpose,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/verify-payment")
def verify_payment(data: VerifyPaymentRequest):
    try:
        body = f"{data.razorpay_order_id}|{data.razorpay_payment_id}"

        expected_signature = hmac.new(
            RAZORPAY_KEY_SECRET.encode(),
            body.encode(),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(expected_signature, data.razorpay_signature):
            raise HTTPException(status_code=400, detail="Invalid payment signature")

        return {
            "success": True,
            "message": "Payment verified successfully",
            "payment_id": data.razorpay_payment_id,
            "order_id": data.razorpay_order_id,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))