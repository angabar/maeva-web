const massages = [
    {
        title: "Desconexión parcial · 30 minutos",
        description:
            "Una pausa de bienestar en medio de tu día. Un masaje relajante de 30 minutos diseñado para quienes disponen de poco tiempo, pero no quieren renunciar a un momento de descanso. Ideal para liberar el estrés cotidiano, relajar el cuerpo y recuperar la sensación de calma sin necesidad de dedicar demasiado tiempo.",
        image: "https://res.cloudinary.com/dhbjzc1q3/image/upload/v1796234232/Mavea/massages/1.jpg",
    },
    {
        title: "Desconexión profunda · 55 minutos",
        description:
            "Permítete desconectar de las obligaciones y regalarle a tu cuerpo el descanso que necesita. Este masaje relajante de 55 minutos combina maniobras suaves y envolventes con un trabajo personalizado sobre las zonas de mayor tensión muscular. A diferencia de un masaje relajante convencional, permite dedicar más tiempo a aquellas áreas que necesitan atención, sin descuidar el resto del cuerpo.",
        image: "https://res.cloudinary.com/dhbjzc1q3/image/upload/v1796234232/Mavea/massages/2.jpg",
    },
    {
        title: "Calor terapéutico · 55 minutos",
        description:
            "El bienestar del masaje se combina con el poder reconfortante del calor. Mediante el uso de piedras calientes, se proporciona una agradable sensación térmica que favorece la relajación muscular y ayuda a disminuir la sensación de rigidez. La particularidad de este servicio es que el calor no es el único protagonista: se priorizan las zonas de mayor tensión, combinando las piedras con maniobras manuales para ofrecer una experiencia de relajación personalizada.",
        image: "https://res.cloudinary.com/dhbjzc1q3/image/upload/v1796234232/Mavea/massages/3.jpg",
    },
    {
        title: "Mavera Natura · 90 minutos",
        description:
            "Una experiencia de bienestar integral para cuidar el cuerpo y el rostro. Este servicio combina 90 minutos de masaje relajante con un tratamiento facial elaborado con productos 100 % naturales. Una propuesta pensada para quienes desean desconectar del exterior, disfrutar de un momento de autocuidado y dedicar tiempo tanto a su piel como a su bienestar general.",
        image: "https://res.cloudinary.com/dhbjzc1q3/image/upload/v1796234232/Mavea/massages/4.jpg",
    },
    {
        title: "Liberación estilo Mavera · 55 minutos",
        description:
            "No todas las tensiones musculares necesitan el mismo abordaje. Este masaje descontracturante de 55 minutos está diseñado para trabajar de manera personalizada las zonas con mayor sobrecarga y sensibilidad muscular. Se combinan técnicas de liberación miofascial, presión específica, técnica de Jones (strain-counterstrain), estiramientos y movilizaciones neurodinámicas cuando están indicadas. El objetivo es modular la sensación de dolor, disminuir la tensión muscular y favorecer una mayor comodidad y libertad de movimiento. Lo que diferencia el estilo Mavera es que no se trata simplemente de aplicar presión, sino de adaptar cada maniobra a las necesidades y tolerancia de cada persona.",
        image: "https://res.cloudinary.com/dhbjzc1q3/image/upload/v1796234232/Mavea/massages/5.jpg",
    },
    {
        title: "Bruxismo y tensión mandibular",
        description:
            "Un tratamiento específico para quienes sienten sobrecarga, rigidez o molestias en la zona mandibular. El trabajo se centra en la musculatura implicada en la masticación, especialmente el masetero y el temporal, además de otras estructuras musculares relacionadas. A través de maniobras manuales suaves, técnicas de relajación muscular y movilizaciones adaptadas, se busca disminuir la tensión acumulada en la mandíbula y proporcionar una sensación de descanso y bienestar en la zona facial.",
        image: "https://res.cloudinary.com/dhbjzc1q3/image/upload/v1796234232/Mavea/massages/6.jpg",
    },
    {
        title: "Tratamiento específico para la fascitis plantar",
        description:
            "Cada paso cuenta, y cuando existe dolor en la planta del pie, actividades tan cotidianas como caminar pueden convertirse en una molestia. Este tratamiento está enfocado en abordar las tensiones de la fascia plantar y las estructuras musculares relacionadas con el pie y la pantorrilla. Combina técnicas manuales, trabajo sobre los tejidos blandos y estiramientos específicos para favorecer la movilidad y ayudar a reducir el dolor. Además, al finalizar la sesión, recibirás una serie de ejercicios y recomendaciones para continuar cuidando tus pies en casa.",
        image: "https://res.cloudinary.com/dhbjzc1q3/image/upload/v1796234232/Mavea/massages/7.jpg",
    },
    {
        title: "Tratamiento específico para molestias asociadas a la ciática",
        description:
            "Un abordaje manual personalizado para personas que presentan molestias compatibles con irritación del nervio ciático, como dolor que puede irradiarse desde la zona lumbar o glútea hacia la pierna. La sesión comienza con una valoración funcional y pruebas de exploración orientativas para conocer mejor los síntomas y determinar si el trabajo manual está indicado. Posteriormente, se utilizan técnicas de tejido blando, maniobras de liberación muscular, estiramientos y movilizaciones neurodinámicas adaptadas a cada caso. El objetivo es disminuir la tensión muscular asociada, mejorar la comodidad y favorecer la movilidad, siempre respetando la sensibilidad y las necesidades de cada persona.",
        image: "https://res.cloudinary.com/dhbjzc1q3/image/upload/v1796234232/Mavea/massages/8.jpg",
    },
];

const massagesList = document.querySelector("#massages-list");

massagesList.innerHTML = massages
    .map(
        ({ title, description, image }) => `
            <article class="single-massage-type">
                <div
                    class="single-massage-type-image"
                    style="background-image: url('${image}')"
                    role="img"
                    aria-label="Imagen de ${title}"
                ></div>
                <div class="single-massage-type-content">
                    <h3>${title}</h3>
                    <p class="single-massage-type-content-description">${description}</p>
                    <button class="single-massage-type-button" type="button">
                        Reserva
                    </button>
                </div>
            </article>
        `,
    )
    .join("");
