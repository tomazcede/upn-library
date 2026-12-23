import QRCode from "qrcode";
import {
    formatDate,
    formatPrice,
    stripSpaces,
    calculateControlSum,
    validateOptions
} from "./utils.js";

export async function generateUPNQR(options, size = 300) {
    validateOptions(options)

    let fields = [
        "UPNQR",
        stripSpaces(options.payer.iban ?? ""),
        options.deposit ? "X" : "",
        options.withdrawal ? "X" : "",
        stripSpaces(options.payer.reference ?? ""),
        `${options.payer.name} ${options.payer.surname}`,
        options.payer.address + "",
        `${options.payer.zip} ${options.payer.city}`,
        formatPrice(options.price),
        formatDate(options.payment_date),
        options.urgent ? "X" : "",
        options.title_code ?? 'COST',
        options.title  + "",
        formatDate(options.due_date),
        stripSpaces(options.payee.iban),
        stripSpaces(options.payee.reference ?? ""),
        options.payee.title + "",
        options.payee.address + "",
        `${options.payee.zip} ${options.payee.city}`
    ]

    let text = fields.reduce((final, str) => {
        return final + str + "\n"
    }, "") + calculateControlSum(fields) + "";

    return QRCode.toDataURL(text, {
        width: size,
    });
}