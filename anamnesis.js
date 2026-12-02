import { createForm } from "./form-helper.js";

const form = document.querySelector("#booking-form");
const submitButton = form.querySelector("[type=submit]");
const statusMessage = document.querySelector("#form-status");
const signatureCanvas = document.querySelector("#signature-pad");
const clearSignatureButton = document.querySelector("#clear-signature");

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
        errors.medications = "Indica tus medicamentos o enfermedades crónicas. Si no tienes, escribe ‘Ninguno’.";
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

const render = (state) => {
    Object.keys(state.values).forEach((field) => {
        const input = form.elements[field];
        const errorElement = form.querySelector(`[data-error-for="${field}"]`);
        const hasError = Boolean(state.touched[field] && state.errors[field]);

        input.classList.toggle("has-error", hasError);
        errorElement.textContent = hasError ? state.errors[field] : "";
    });

    submitButton.disabled = state.isSubmitting;
    submitButton.textContent = state.isSubmitting ? "Enviando..." : "Enviar anamnesis";

    if (state.submitError) {
        showSubmissionMessage(state.submitError, "error");
    }
};

const bookingForm = createForm({
    form,
    initialValues,
    validate,
    onSubmit: async (values) => {
        // Aquí conectaremos Calendly, un backend o un servicio de email.
        console.log("Anamnesis:", values);
        showSubmissionMessage(
            "Formulario validado. Pronto nos pondremos en contacto contigo.",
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
