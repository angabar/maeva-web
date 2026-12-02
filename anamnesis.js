import { createForm } from "./form-helper.js";

const form = document.querySelector("#booking-form");
const submitButton = form.querySelector("[type=submit]");
const statusMessage = document.querySelector("#form-status");

const initialValues = {
    name: "",
    email: "",
    phone: "",
    massage: "",
    date: "",
    time: "",
    message: "",
};

const validate = (values) => {
    const errors = {};

    if (!values.name.trim()) {
        errors.name = "Escribe tu nombre.";
    }

    if (!values.email.trim()) {
        errors.email = "Escribe tu email.";
    } else if (!/^\S+@\S+\.\S+$/.test(values.email)) {
        errors.email = "Introduce un email válido.";
    }

    if (!values.phone.trim()) {
        errors.phone = "Escribe tu teléfono.";
    }

    if (!values.massage) {
        errors.massage = "Selecciona un tipo de masaje.";
    }

    if (!values.date) {
        errors.date = "Selecciona una fecha.";
    }

    if (!values.time) {
        errors.time = "Selecciona una hora.";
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
    },
});

bookingForm.subscribe(render);
