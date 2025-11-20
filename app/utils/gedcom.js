import { Persona, Relacion } from "./Persona.js";

/**
 * Lee un archivo GEDCOM, parsea personas y familias, y detecta inconsistencias reales.
 *
 * @param {File} file
 * @param {function(Persona[], Relacion[], string[])} callback
 */
export function leerGedcom(file, callback) {
  const reader = new FileReader();

  reader.onload = (event) => {
    const texto = event.target.result;
    const lineas = texto.split(/\r?\n/);

    const personas = {};
    const familias = {};
    const inconsistencias = [];

    let personaActual = null;
    let familiaActual = null;
    let fechaNacimientoFlag = false;

    const extraerNumeroId = (raw) => {
      if (!raw) return null;
      return raw.replace(/@/g, "");
    };

    // -------------------------------------------------------
    // PRIMERA PASADA → SOLO PARSEO
    // -------------------------------------------------------
    lineas.forEach((linea, numLinea) => {
      const lineaNum = numLinea + 1;
     const lineaSinComentarios = linea.split(";")[0].trim();
      if (!lineaSinComentarios) return; 

   
      const partes = lineaSinComentarios.split(/\s+/);
      if (partes.length < 2) return;

      const nivel = partes[0];
      const etiqueta = partes[1];
      const valor = partes.slice(2).join(" ") || "";

      // ------ PERSONA ------
      if (nivel === "0" && valor === "INDI") {
        const id = extraerNumeroId(etiqueta);
        if (!id) {
          inconsistencias.push(
            `Línea ${lineaNum}: ID de persona inválido: "${etiqueta}"`
          );
          personaActual = null;
          return;
        }
        personaActual = new Persona(id);
        personas[id] = personaActual;
        familiaActual = null;
        fechaNacimientoFlag = false;
        return;
      }

      // ------ FAMILIA ------
      if (nivel === "0" && valor === "FAM") {
        const id = extraerNumeroId(etiqueta);
        if (!id) {
          inconsistencias.push(
            `Línea ${lineaNum}: ID de familia inválido: "${etiqueta}"`
          );
          familiaActual = null;
          return;
        }
        familiaActual = { id, HUSB: null, WIFE: null, CHIL: [] };
        familias[id] = familiaActual;
        personaActual = null;
        fechaNacimientoFlag = false;
        return;
      }

      // ----------- PROCESO PERSONA -----------
      if (personaActual) {
        switch (etiqueta) {
          case "NAME":
            const partesNombre = valor.split("/");
            personaActual.nombre = partesNombre[0]?.trim() || "";
            personaActual.apellido = partesNombre[1]?.trim() || "";
            break;

          case "GIVN":
            personaActual.nombre = valor.trim();
            break;

          case "SURN":
            personaActual.apellido = valor.trim();
            break;

          case "SEX":
            personaActual.genero = valor.trim().toUpperCase(); // <-- FIX
            break;

          case "BIRT":
            fechaNacimientoFlag = true;
            break;

          case "DATE":
            if (fechaNacimientoFlag) {
              personaActual.fechaNacimientoRaw = valor.trim();
              fechaNacimientoFlag = false;
            }
            break;

          case "FAMC":
            personaActual._familiaComoHijo = extraerNumeroId(valor);
            break;

          default:
            break;
        }
        return;
      }

      // ----------- PROCESO FAMILIA -----------
      if (familiaActual) {
        const idRef = extraerNumeroId(valor);

        switch (etiqueta) {
          case "HUSB":
            familiaActual.HUSB = idRef || null;
            break;
          case "WIFE":
            familiaActual.WIFE = idRef || null;
            break;
          case "CHIL":
            if (idRef) familiaActual.CHIL.push(idRef);
            break;
        }
      }
    });

    // -------------------------------------------------------
    // SEGUNDA PASADA → VALIDACIONES REALES
    // -------------------------------------------------------

    // ❗ Validación: IDs referenciados en FAM que no existen
    Object.values(familias).forEach((fam) => {
      const roles = [
        { rol: "padre (HUSB)", id: fam.HUSB },
        { rol: "madre (WIFE)", id: fam.WIFE },
        ...fam.CHIL.map((id) => ({ rol: "hijo (CHIL)", id }))
      ];

      roles.forEach(({ rol, id }) => {
        if (id && !personas[id]) {
          inconsistencias.push(
            `La familia ${fam.id} referencia un ${rol} con ID ${id}, pero esa persona no existe.`
          );
        }
      });
    });

    // ❗ Validación: FAMC que apunta a familias inexistentes
    Object.values(personas).forEach((p) => {
      if (p._familiaComoHijo && !familias[p._familiaComoHijo]) {
        inconsistencias.push(
          `La persona ${p.id} referencia la familia ${p._familiaComoHijo} como FAMC, pero esa familia no existe.`
        );
      }
    });

    // -------------------------------------------------------
    // CONSTRUCCIÓN DE RELACIONES (solo si NO hay inconsistencias)
    // -------------------------------------------------------
    const relaciones = [];

    if (inconsistencias.length === 0) {
      Object.values(familias).forEach((fam) => {
        const padre = personas[fam.HUSB];
        const madre = personas[fam.WIFE];

        fam.CHIL.forEach((cid) => {
          const hijo = personas[cid];
          if (!hijo) return;

          if (padre) {
            relaciones.push(new Relacion("padre-hijo", padre.id, hijo.id));
            hijo.padreId = padre.id;
          }
          if (madre) {
            relaciones.push(new Relacion("madre-hijo", madre.id, hijo.id));
            hijo.madreId = madre.id;
          }
        });
      });
    }

    console.log("Personas:", personas);
    console.log("Relaciones:", relaciones);
    console.log("Inconsistencias:", inconsistencias);

    callback(Object.values(personas), relaciones, inconsistencias);
  };

  reader.readAsText(file);
}
