import { scrapeData } from "./scraping";

export async function POST(req) {
    try {
        const body = await req.json();
        const { nombreInput, apellidoInput, anioInput, lugarInput } = body;

        if (!nombreInput || !apellidoInput) {
            return new Response(
                JSON.stringify({ error: "Nombre y Apellido son obligatorios." }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        const data = await scrapeData(nombreInput, apellidoInput, anioInput, lugarInput);

        return new Response(JSON.stringify(data), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });

    } catch (err) {
        return new Response(
            JSON.stringify({ error: err.message }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
}
