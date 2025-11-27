// Persona.js
export class Persona {
  constructor(
    id,
    nombre = null,
    apellido = null,
    fechaNacimiento = null,
    padreId = null,
    madreId = null
  ) {
    this.id = id;
    this.nombre = nombre;
    this.apellido = apellido;
    this.fechaNacimiento = fechaNacimiento;
  }

  toString() {
    return `${this.nombre || ""} ${this.apellido || ""} (${
      this.fechaNacimiento || "s/f"
    })`;
  }
}

export class Relacion {
  constructor(tipo, persona1Id, persona2Id) {
    this.tipo = tipo;
    this.persona1Id = persona1Id; // parent
    this.persona2Id = persona2Id; // child
  }

  toString() {
    return `${this.tipo}: ${this.persona1Id} - ${this.persona2Id}`;
  }
}
