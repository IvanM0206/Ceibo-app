export const runtime = "nodejs";        // 👈 Obligatorio para Puppeteer
export const dynamic = "force-dynamic"; // 👈 Evita cache en Vercel

import { scrapeData } from "./scraping";

export async function POST(req) {
    try {
        const body = await req.json();
        const { nombreInput, apellidoInput, anioInput, lugarInput } = body;

        if (!nombreInput || !apellidoInput) {
            return Response.json(
                { error: "Nombre y Apellido son obligatorios." },
                { status: 400 }
            );
        }

        const data = await scrapeData(
            nombreInput,
            apellidoInput,
            anioInput,
            lugarInput
        );

        return Response.json(data, { status: 200 });

    } catch (err) {
        return Response.json(
            { error: "Error interno en scraping: " + err.message },
            { status: 500 }
        );
    }
}
