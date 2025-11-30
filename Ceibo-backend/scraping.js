// scraping.js
import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';

const CARD_SELECTOR = '.record_card.records_list_item';

function sanitizeValue(value) {
    if (!value) return "Dato no disponible";

    const vowelCount = (value.match(/[aeiouáéíóú]/gi) || []).length;

    const consonantCount = (value.match(/[bcdfghjklmnñpqrstvwxyz]/gi) || []).length;

    const specialCount = (value.match(/[^a-z0-9áéíóú\s]/gi) || []).length;

    const allCaps = /^[A-Z]{6,}$/.test(value);

    if (
        (vowelCount < 2 &&
        value.length > 6 ||
        specialCount > 4 ||
        allCaps) || consonantCount >= 5
    ) {
        return "Dato no disponible";
    }

    return value;
}

export function buildMyHeritageUrl(nombre, apellido, anioNacimiento, lugar) {
    const baseUrl = 'https://www.myheritage.es/research';
    const encodedNombre = encodeURIComponent(nombre);
    const encodedApellido = encodeURIComponent(apellido);
    const encodedLugar = lugar ? lugar.replace(/ /g, '+') : '';
    const anio = anioNacimiento || '';

    const staticParams = {
        formId: 'master',
        formMode: '1',
        useTranslation: '1',
        action: 'query',
        p: '1',
        view_mode: 'card'
    };

    let qnameSegment = `Name+fn.${encodedNombre}+ln.${encodedApellido}+lnmo.3`;
    let anioSegment = anio ? `&qevents-event1=Event+et.birth+ey.${anio}` : '';
    let lugarSegment = encodedLugar ? `&qevents-any/1event_1=Event+et.any+ep.${encodedLugar}+epmo.similar` : '';

    const queryParams = new URLSearchParams(staticParams).toString();

    return `${baseUrl}?${queryParams}&qname=${qnameSegment}${anioSegment}${lugarSegment}&qevents=List`;
}

export function extractData_myHeritage(html) {
    const $ = cheerio.load(html);
    const records = [];

    $(CARD_SELECTOR).each((index, element) => {
        const $card = $(element);

        const name = $card.find('.record_name_text').text().trim();
        const collection = $card.find('.collection_name').text().trim();

        let isFree = $card.find('.tag_free').length > 0;
        let recordLink = 'PAGO';

        const $nameLink = $card.find('.record_title a');
        let href = $nameLink.attr('href');

        if (href) {
            try {
                const absoluteLink = new URL(href, 'https://www.myheritage.es').href;
                recordLink = isFree && !absoluteLink.includes('/paywall') ? absoluteLink : 'PAGO';
            } catch {
                recordLink = 'PAGO';
            }
        }

        const details = $card.find('.fields_list_item').map((i, el) => {
            const label = $(el).find('.label').text().trim();
            let value = $(el).find('.value').text().trim();
            
            console.log("value", value);
            value = sanitizeValue(value);
            console.log("value2", value);

            return { label, value };
        }).get();


        if (name) {
            records.push({
                nombre: name,
                coleccion: collection,
                es_gratuito: isFree,
                enlace_directo: recordLink,
                eventos: details
            });
        }
    });

    return {
        count: records.length,
        message: records.length > 0 
          ? `Extracción exitosa. Se encontraron ${records.length} registros.` 
          : 'No se encontraron registros.',
        records
    };
}

export async function scrapeData(nombreInput, apellidoInput, anioInput, lugarInput) {
    let browser;
    const url = buildMyHeritageUrl(nombreInput, apellidoInput, anioInput, lugarInput);
    try {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
        await new Promise(r => setTimeout(r, 2000));
        const html = await page.content();
        await browser.close();
        return { scrapedData: extractData_myHeritage(html), url, rawHtmlContent: html };
    } catch (err) {
        if (browser) await browser.close();
        throw new Error('Error durante el scraping: ' + err.message);
    }
}
