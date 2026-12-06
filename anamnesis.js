import { createForm } from "./form-helper.js";

const form = document.querySelector("#booking-form");
const submitButton = form.querySelector("[type=submit]");
const statusMessage = document.querySelector("#form-status");
const signatureCanvas = document.querySelector("#signature-pad");
const clearSignatureButton = document.querySelector("#clear-signature");
const backendEndpoint =
    "https://maeva-anamnesis-api.maeva-anamnesis.workers.dev/test";
const recipientPublicKeyUrl = "./recipient-public-key.asc";
const privacySummary =
    "La persona interesada declara haber leído y aceptado la información sobre protección de datos, autoriza el tratamiento necesario para la prestación y seguimiento del servicio de quiromasaje y confirma que la información facilitada es veraz y completa. El quiromasaje no sustituye un tratamiento médico ni fisioterapéutico.";

const initialValues = {
    fullName: "",
    birthAge: "",
    phoneEmail: "",
    history: "",
    medications: "",
    consultationReason: "",
    consent: false,
    formDate: "",
    profession: "",
    sport: "",
    sittingHours: "",
    sleepStress: "",
    physicalActivity: "",
    food: "",
    posturalObservation: "",
    triggerPoints: "",
    treatmentPlan: "",
    signature: "",
};

const validate = (values) => {
    const errors = {};

    if (!values.fullName.trim()) {
        errors.fullName = "Escribe tu nombre y apellidos.";
    }

    if (!values.birthAge.trim()) {
        errors.birthAge = "Indica tu fecha de nacimiento o edad.";
    }

    if (!values.phoneEmail.trim()) {
        errors.phoneEmail = "Indica tu teléfono y email.";
    }

    if (!values.history.trim()) {
        errors.history = "Describe brevemente tu historia.";
    }

    if (!values.medications.trim()) {
        errors.medications =
            "Indica tus medicamentos o enfermedades crónicas. Si no tienes, escribe ‘Ninguno’.";
    }

    if (!values.consultationReason.trim()) {
        errors.consultationReason = "Indica el motivo de la consulta.";
    }

    if (!values.consent) {
        errors.consent = "Debes aceptar la política de protección de datos.";
    }

    if (!values.formDate) {
        errors.formDate = "Selecciona la fecha.";
    }

    if (!values.signature) {
        errors.signature = "Dibuja tu firma para continuar.";
    }

    return errors;
};

const showSubmissionMessage = (message, type = "") => {
    statusMessage.textContent = message;
    statusMessage.className = `form-status ${type}`;
};

const pdfValue = (value) => {
    if (value === true) {
        return "Sí";
    }

    if (value === false || value === null || value === undefined) {
        return "No indicado";
    }

    return String(value).trim() || "No indicado";
};

const createAnamnesisPdf = (values) => {
    if (!window.jspdf?.jsPDF) {
        throw new Error("No se pudo cargar el generador de PDF.");
    }

    const { jsPDF } = window.jspdf;
    const document = new jsPDF({ format: "a4", unit: "mm" });
    const margin = 18;
    const pageWidth = 210;
    const contentWidth = pageWidth - margin * 2;
    const pageBottom = 278;
    let cursor = 20;

    const ensureSpace = (height) => {
        if (cursor + height > pageBottom) {
            document.addPage();
            cursor = 20;
        }
    };

    const addTitle = (title) => {
        ensureSpace(14);
        document.setFont("helvetica", "bold");
        document.setFontSize(18);
        document.setTextColor(85, 91, 60);
        document.text(title, margin, cursor);
        cursor += 10;
    };

    const addField = (label, value) => {
        const text = pdfValue(value);
        const lines = document.splitTextToSize(text, contentWidth);
        ensureSpace(9 + lines.length * 4.5);

        document.setFont("helvetica", "bold");
        document.setFontSize(8);
        document.setTextColor(85, 91, 60);
        document.text(label.toUpperCase(), margin, cursor);
        cursor += 4;

        document.setFont("helvetica", "normal");
        document.setFontSize(10);
        document.setTextColor(39, 39, 39);
        document.text(lines, margin, cursor);
        cursor += lines.length * 4.5 + 5;
    };

    document.setProperties({
        title: "Anamnesis Mavera",
        subject: "Anamnesis de quiromasaje",
        author: "Mavera Quiromasajes",
    });

    document.setFont("helvetica", "bold");
    document.setFontSize(23);
    document.setTextColor(39, 39, 39);
    document.text("ANAMNESIS", margin, cursor);
    cursor += 6;
    document.setFont("helvetica", "normal");
    document.setFontSize(9);
    document.setTextColor(110, 110, 110);
    document.text("Mavera Quiromasajes", margin, cursor);
    cursor += 14;

    addTitle("Datos e historia");
    addField("Nombre y apellidos", values.fullName);
    addField("Fecha de nacimiento / edad", values.birthAge);
    addField("Teléfono / email", values.phoneEmail);
    addField("Resumen de historia", values.history);
    addField("Medicamentos y enfermedades crónicas", values.medications);
    addField("Motivos de la consulta", values.consultationReason);

    addTitle("Protección de datos personales");
    const privacyLines = document.splitTextToSize(privacySummary, contentWidth);
    ensureSpace(privacyLines.length * 4.5 + 12);
    document.setFont("helvetica", "normal");
    document.setFontSize(9);
    document.setTextColor(39, 39, 39);
    document.text(privacyLines, margin, cursor);
    cursor += privacyLines.length * 4.5 + 7;
    addField("Consentimiento", values.consent);
    addField("Fecha", values.formDate);

    ensureSpace(55);
    document.setFont("helvetica", "bold");
    document.setFontSize(8);
    document.setTextColor(85, 91, 60);
    document.text("FIRMA DEL CLIENTE", margin, cursor);
    cursor += 4;
    document.addImage(values.signature, "PNG", margin, cursor, 80, 38);
    cursor += 45;

    document.addPage();
    cursor = 20;
    addTitle("Datos personales de interés");
    addField("Profesión", values.profession);
    addField("Deporte", values.sport);
    addField("Horas sentado", values.sittingHours);
    addField("Calidad del sueño / nivel de estrés (0-10)", values.sleepStress);
    addField("Nivel de actividad física", values.physicalActivity);
    addField("Alimentación", values.food);
    addField("Observación postural", values.posturalObservation);
    addField("Puntos gatillo", values.triggerPoints);
    addField("Plan de tratamiento", values.treatmentPlan);

    return document.output("arraybuffer");
};

const encryptPdfWithRecipientKey = async (pdf) => {
    if (!window.openpgp) {
        throw new Error("No se pudo cargar el cifrado OpenPGP.");
    }

    const keyResponse = await fetch(recipientPublicKeyUrl, {
        cache: "no-store",
    });

    if (!keyResponse.ok) {
        throw new Error(
            "No se encontró la clave pública de la destinataria en recipient-public-key.asc.",
        );
    }

    const armoredKey = await keyResponse.text();

    if (!armoredKey.includes("BEGIN PGP PUBLIC KEY BLOCK")) {
        throw new Error("La clave pública configurada no es válida.");
    }

    const publicKey = await window.openpgp.readKey({ armoredKey });
    const message = await window.openpgp.createMessage({
        binary: new Uint8Array(pdf),
    });
    const encrypted = await window.openpgp.encrypt({
        message,
        encryptionKeys: publicKey,
        format: "binary",
    });

    return encrypted instanceof Uint8Array
        ? encrypted
        : new Uint8Array(encrypted);
};

const render = (state) => {
    Object.keys(state.values).forEach((field) => {
        const input = form.elements[field];
        const errorElement = form.querySelector(`[data-error-for="${field}"]`);
        const hasError = Boolean(state.touched[field] && state.errors[field]);

        input.classList.toggle("has-error", hasError);
        errorElement.textContent = hasError ? state.errors[field] : "";
    });

    submitButton.disabled = state.isSubmitting;
    submitButton.textContent = state.isSubmitting
        ? "Enviando..."
        : "Enviar anamnesis";

    if (state.submitError) {
        showSubmissionMessage(state.submitError, "error");
    }
};

const bookingForm = createForm({
    form,
    initialValues,
    validate,
    onSubmit: async (values) => {
        showSubmissionMessage("Generando y cifrando el documento...");
        const pdf = createAnamnesisPdf(values);
        const encryptedDocument = await encryptPdfWithRecipientKey(pdf);

        showSubmissionMessage("Enviando la anamnesis cifrada...");
        const response = await fetch(backendEndpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/octet-stream",
            },
            body: encryptedDocument,
        });

        let result = {};

        try {
            result = await response.json();
        } catch {
            // El backend puede devolver una respuesta no JSON en caso de error.
        }

        if (!response.ok) {
            throw new Error(
                result.error || "El backend no pudo procesar la petición.",
            );
        }

        showSubmissionMessage(
            result.message || "Anamnesis enviada correctamente.",
            "success",
        );
        bookingForm.resetForm();
        signaturePad.clear();
    },
});

const signaturePad = new SignaturePad(signatureCanvas, {
    backgroundColor: "rgb(255, 255, 255)",
    penColor: "rgb(39, 39, 39)",
});

const syncSignature = () => {
    bookingForm.setFieldValue(
        "signature",
        signaturePad.isEmpty() ? "" : signaturePad.toDataURL("image/png"),
    );
};

const resizeSignatureCanvas = () => {
    const data = signaturePad.toData();
    const ratio = Math.max(window.devicePixelRatio || 1, 1);

    signatureCanvas.width = signatureCanvas.offsetWidth * ratio;
    signatureCanvas.height = signatureCanvas.offsetHeight * ratio;
    signatureCanvas.getContext("2d").scale(ratio, ratio);
    signaturePad.clear();

    if (data.length > 0) {
        signaturePad.fromData(data);
    }
};

signaturePad.addEventListener("endStroke", syncSignature);
clearSignatureButton.addEventListener("click", () => {
    signaturePad.clear();
    bookingForm.setFieldValue("signature", "");
    bookingForm.setFieldTouched("signature");
});

window.addEventListener("resize", resizeSignatureCanvas);
resizeSignatureCanvas();
bookingForm.subscribe(render);
