export function createForm({ form, initialValues, validate, onSubmit }) {
    const state = {
        values: { ...initialValues },
        errors: {},
        touched: {},
        isSubmitting: false,
        submitCount: 0,
        submitError: "",
    };

    const subscribers = new Set();

    const notify = () => {
        const snapshot = {
            ...state,
            values: { ...state.values },
            errors: { ...state.errors },
            touched: { ...state.touched },
        };

        subscribers.forEach((subscriber) => subscriber(snapshot));
    };

    const getState = () => ({
        ...state,
        values: { ...state.values },
        errors: { ...state.errors },
        touched: { ...state.touched },
    });

    const validateForm = () => {
        state.errors = validate(state.values);
        notify();
        return { ...state.errors };
    };

    const setFieldValue = (field, value) => {
        state.values[field] = value;
        state.submitError = "";
        validateForm();
    };

    const setFieldTouched = (field, isTouched = true) => {
        state.touched[field] = isTouched;
        notify();
    };

    const setValues = (values) => {
        state.values = { ...state.values, ...values };
        validateForm();
    };

    const setErrors = (errors) => {
        state.errors = { ...errors };
        notify();
    };

    const setSubmitting = (isSubmitting) => {
        state.isSubmitting = isSubmitting;
        notify();
    };

    const resetForm = (values = initialValues) => {
        form.reset();
        state.values = { ...values };
        state.errors = {};
        state.touched = {};
        state.submitError = "";
        state.submitCount = 0;
        notify();
    };

    const handleReset = (event) => {
        event?.preventDefault();
        resetForm();
    };

    const handleChange = (event) => {
        const field = event.target.name;

        if (!field) {
            return;
        }

        const value =
            event.target.type === "checkbox"
                ? event.target.checked
                : event.target.value;

        setFieldValue(field, value);
    };

    const handleBlur = (event) => {
        const field = event.target.name;

        if (field) {
            setFieldTouched(field);
            validateForm();
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        state.submitCount += 1;

        Object.keys(state.values).forEach((field) => {
            state.touched[field] = true;
        });

        const errors = validateForm();

        if (Object.keys(errors).length > 0) {
            return;
        }

        state.isSubmitting = true;
        state.submitError = "";
        notify();

        try {
            await onSubmit({ ...state.values });
        } catch (error) {
            state.submitError = error.message || "No se pudo enviar el formulario.";
        } finally {
            state.isSubmitting = false;
            notify();
        }
    };

    const subscribe = (subscriber) => {
        subscribers.add(subscriber);
        subscriber(getState());

        return () => subscribers.delete(subscriber);
    };

    form.addEventListener("input", handleChange);
    form.addEventListener("change", handleChange);
    form.addEventListener("blur", handleBlur, true);
    form.addEventListener("submit", handleSubmit);

    return {
        getState,
        subscribe,
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
        setFieldTouched,
        setValues,
        setErrors,
        setSubmitting,
        validateForm,
        resetForm,
        handleReset,
    };
}
