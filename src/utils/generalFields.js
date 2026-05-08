import joi from "joi";
import { invoiceStatus, paymentMethods } from "./constant/enum.js";

export const generalFields = {
  objectId: joi.string().hex().length(24),
  name: joi.string().trim(),
  email: joi.string().email(),
  phone: joi.string().trim(),
  code: joi.string().trim(),
  password: joi.string().pattern(
    new RegExp(
      /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/
    )
  ),
  secondPhone: joi.string().trim(),
  number: joi.number(),
  price: joi.number().min(0),
  quantity: joi.number().min(1),
  discount: joi.number().min(0),
  paidAmount: joi.number().min(0),
  boolean: joi.boolean(),
  description: joi.string().trim(),
  notes: joi.string().trim(),
  unitPrice: joi.number().min(0),
  unitsPerBox: joi.number().min(1),
  boxesInStock: joi.number().min(0),
  stock: joi.number().min(0),
  retailPrice: joi.number().min(0),
  companyName: joi.string().trim(),
  address: joi.string().trim(),
  paymentMethod: joi.string().valid(
    ...Object.values(paymentMethods)
  ),
  status: joi.string().valid(
    ...Object.values(invoiceStatus)
  ),
  items: joi.array().items(
    joi.object({
      productId: joi.string().hex().length(24).required(),
      quantity: joi.number().min(1).required(),
      unitPrice: joi.number().min(0).optional(),
      unitType: joi.string()
        .valid("UNIT", "BOX")
        .default("UNIT")
        .optional(),
    })
  ),
  returnItems: joi.array().items(
    joi.object({
      productId: joi.string().hex().length(24).required(),
      quantity: joi.number().min(1).required(),
    })
  ),
};