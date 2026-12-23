export function formatDate(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
        return "";
    }

    return String(date.getDate()).padStart(2, "0") + "." +
           String(date.getMonth() + 1).padStart(2, "0") + "." +
           date.getFullYear();
}

export function formatPrice(price) {
    if(price < 0) {
         throw new Error(`Price has to be non negative ${price}`)
    }

    return ((price * 100) + "").padStart(11, "0")
}

export function stripSpaces(text) {
    return text.replace(/\s/g, '')
}

export function calculateControlSum(fields) {
    return 19 + fields.reduce((total, str) => {
        return total + str.length
    }, 0);
}

function validateOption(object, option, level = '', type = String) {
    if (object[option] === undefined || object[option] === null) {
        throw new Error(`${level} ${option} is not defined, define it using options.${level ? level + "." : ''}${option}`)
    }

    switch(type) {
        case "reference":
            if (!isValidReference(object[option])) {
                throw new Error(`${level} ${option} is not a valid reference`)
            }
            break;
        case Date:
            if (!(object[option] instanceof Date)) {
                throw new Error(`${level} ${option} is not the correct datatype`)
            }
            break;
        default:
            if (typeof object[option] !== type.name.toLowerCase()) {
                throw new Error(`${level ? level + "." : ''}${option} is not the correct datatype, expected ${type.name}`);
            }
            break;
    }
}

export function validateOptions(options) {
    if (!options) throw new Error('Options are not defined');

    for (const field of ['title_code', 'title']) {
        validateOption(options, field)
    }

    validateOption(options, 'payer', '', Object)
    validateOption(options, 'payee', '', Object)

    validateOption(options, 'price', '', Number)
    validateOption(options, 'due_date', '', Date)

    if(options.payment_date)
        validateOption(options, 'payment_date', '', Date)

    for (const field of ['deposit', 'withdrawal', 'urgent']) {
        if(options[field] !== undefined)
            validateOption(options, field, '', Boolean);
    }

    for (const field of ['name', 'surname', 'address', 'zip', 'city']) {
        validateOption(options.payer, field, 'Payer')
    }

    if(options.payer.reference) {
        validateOption(options.payer, 'reference', 'Payer', "reference")
    }

    for (const field of ['iban', 'title', 'address', 'zip', 'city']) {
        validateOption(options.payee, field, 'Payee')
    }

    if(options.payee.reference) {
        validateOption(options.payee, 'reference', 'Payer', "reference")
    }
}


function isValidReference(reference) {
    if (typeof reference !== "string" || !reference.trim()) {
        return false;
    }

    const ref = reference.replace(/\s/g, "").toUpperCase();

    if (ref.startsWith("RF")) {
        return isValidRF(ref);
    }

    if (ref.startsWith("SI")) {
        return isValidSI(ref);
    }

    return false;
}

function isValidRF(ref) {
    if (!/^RF\d{2}[A-Z0-9]{1,21}$/.test(ref)) {
        return false;
    }

    const rearranged = ref.slice(4) + ref.slice(0, 4);

    const numeric = rearranged.replace(/[A-Z]/g, char =>
        String(char.charCodeAt(0) - 55)
    );

    let remainder = 0;

    for (const digit of numeric) {
        remainder = (remainder * 10 + Number(digit)) % 97;
    }

    return remainder === 1;
}

function isValidSI(ref) {
    const match = ref.match(/^SI(\d{2})([\d-]*)$/);

    if (!match) return false;

    const model = match[1];
    const content = match[2];

    if (model === "99") {
        return content === "";
    }

    if (!content) return false;

    if ((content.match(/-/g) || []).length > 2) {
        return false;
    }

    if (!/^\d+(?:-\d+){0,2}$/.test(content)) {
        return false;
    }

    const digits = content.replace(/-/g, "");

    if (digits.length > 20) return false;

    const maxLength = model === "12" ? 13 : 12;

    if (content.split("-").some(part => part.length > maxLength)) {
        return false;
    }

    if (model === "00") {
        return true;
    }

    return false;
}
