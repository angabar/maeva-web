interface Env {
    ALLOWED_ORIGIN: string;
    EMAIL: SendEmail;
    MAIL_FROM: string;
    RECIPIENT_EMAIL: string;
}

const maxEncryptedDocumentBytes = 18 * 1024 * 1024;

const jsonHeaders = (request: Request, env: Env): HeadersInit => {
    const requestOrigin = request.headers.get("Origin");
    const allowedOrigin =
        requestOrigin === env.ALLOWED_ORIGIN ? requestOrigin : env.ALLOWED_ORIGIN;

    return {
        "Access-Control-Allow-Origin": allowedOrigin,
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Cache-Control": "no-store",
        Vary: "Origin",
    };
};

const jsonResponse = (
    request: Request,
    env: Env,
    payload: Record<string, unknown>,
    status = 200,
) =>
    Response.json(payload, {
        status,
        headers: jsonHeaders(request, env),
    });

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);

        if (request.method === "OPTIONS") {
            return new Response(null, {
                status: 204,
                headers: jsonHeaders(request, env),
            });
        }

        if (url.pathname !== "/test") {
            return jsonResponse(
                request,
                env,
                { ok: false, error: "Ruta no encontrada." },
                404,
            );
        }

        if (request.method !== "GET" && request.method !== "POST") {
            return jsonResponse(
                request,
                env,
                { ok: false, error: "Método no permitido." },
                405,
            );
        }

        if (
            request.method === "POST" &&
            request.headers.get("Origin") !== env.ALLOWED_ORIGIN
        ) {
            return jsonResponse(
                request,
                env,
                { ok: false, error: "Origen no autorizado." },
                403,
            );
        }

        if (request.method === "GET") {
            return jsonResponse(request, env, {
                ok: true,
                message: "Backend funcionando correctamente.",
                method: request.method,
                timestamp: new Date().toISOString(),
            });
        }

        const contentType = request.headers.get("Content-Type")?.split(";")[0];
        const contentLength = Number(request.headers.get("Content-Length") || 0);

        if (contentType !== "application/octet-stream") {
            return jsonResponse(
                request,
                env,
                { ok: false, error: "El adjunto debe ser un archivo binario cifrado." },
                415,
            );
        }

        if (contentLength > maxEncryptedDocumentBytes) {
            return jsonResponse(
                request,
                env,
                { ok: false, error: "El documento cifrado es demasiado grande." },
                413,
            );
        }

        const encryptedDocument = await request.arrayBuffer();

        if (
            encryptedDocument.byteLength === 0 ||
            encryptedDocument.byteLength > maxEncryptedDocumentBytes
        ) {
            return jsonResponse(
                request,
                env,
                { ok: false, error: "El documento cifrado no es válido." },
                400,
            );
        }

        await env.EMAIL.send({
            to: env.RECIPIENT_EMAIL,
            from: env.MAIL_FROM,
            subject: "Nueva anamnesis cifrada",
            text: "Se adjunta una anamnesis cifrada con OpenPGP. Solo puede abrirse con la clave privada correspondiente.",
            attachments: [
                {
                    filename: "anamnesis.pgp",
                    content: encryptedDocument,
                    type: "application/pgp-encrypted",
                    disposition: "attachment",
                },
            ],
        });

        return jsonResponse(request, env, {
            ok: true,
            message: "Anamnesis cifrada enviada correctamente.",
            timestamp: new Date().toISOString(),
        });
    },
};
