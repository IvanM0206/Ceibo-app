import { Persona, Relacion } from "./Persona.js";

export function leerGedcom(file, callback) {
  const reader = new FileReader();

  reader.onload = (event) => {
    const texto = event.target.result;
    const lineas = texto.split(/\r?\n/);

    const personas = {};
    const familias = {};
    let personaActual = null;
    let familiaActual = null;

    // Función para extraer número de cualquier ID tipo "@I123@" o "@F456@"
    const extraerNumeroId = (raw) => {
      const limpio = raw.replace(/@/g, "").replace(/[A-Z]/gi, "");
      const num = parseInt(limpio, 10);
      return isNaN(num) ? null : num.toString();
    };

    lineas.forEach((linea) => {
      const partes = linea.trim().split(" ");
      if (partes.length < 2) return;

      const nivel = partes[0];
      const etiqueta = partes[1];
      const valor = partes.slice(2).join(" ") || "";

      if (nivel === "0" && valor === "INDI") {
        const id = extraerNumeroId(etiqueta);
        if (!id) return;
        personaActual = new Persona(id);
        personas[id] = personaActual;
        familiaActual = null;
      } else if (nivel === "0" && valor === "FAM") {
        const id = extraerNumeroId(etiqueta);
        if (!id) return;
        familiaActual = { id, HUSB: null, WIFE: null, CHIL: [] };
        familias[id] = familiaActual;
        personaActual = null;
      } else if (personaActual) {
        switch (etiqueta) {
          case "NAME":
            const partesNombre = valor.split("/");
            personaActual.nombre = partesNombre[0].trim();
            personaActual.apellido = partesNombre[1]
              ? partesNombre[1].trim()
              : "";
            break;
          case "GIVN":
            personaActual.nombre = valor;
            break;
          case "SURN":
            personaActual.apellido = valor;
            break;
          case "BIRT":
            personaActual._nacimiento = true;
            break;
          case "DATE":
            if (personaActual._nacimiento) {
              personaActual.fechaNacimiento = valor;
              personaActual._nacimiento = false;
            }
            break;
          case "FAMC":
            personaActual._familiaComoHijo = extraerNumeroId(valor);
            break;
        }
      } else if (familiaActual) {
        if (etiqueta === "HUSB") familiaActual.HUSB = extraerNumeroId(valor);
        else if (etiqueta === "WIFE")
          familiaActual.WIFE = extraerNumeroId(valor);
        else if (etiqueta === "CHIL")
          familiaActual.CHIL.push(extraerNumeroId(valor));
      }
    });

    // Construimos relaciones
    const relaciones = [];
    Object.values(familias).forEach((fam) => {
      const padre = fam.HUSB ? personas[fam.HUSB] : null;
      const madre = fam.WIFE ? personas[fam.WIFE] : null;
      fam.CHIL.forEach((chId) => {
        const hijo = personas[chId];
        if (hijo) {
          if (padre) {
            relaciones.push(new Relacion("padre-hijo", padre.id, hijo.id));
            hijo.padreId = padre.id;
          }
          if (madre) {
            relaciones.push(new Relacion("madre-hijo", madre.id, hijo.id));
            hijo.madreId = madre.id;
          }
        }
      });
    });

    console.log("Personas:", personas);
    console.log("Relaciones:", relaciones);

    callback(Object.values(personas), relaciones);
  };

  reader.readAsText(file);
}
