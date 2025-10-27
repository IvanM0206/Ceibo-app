// components/FormCreatePerson.jsx
import React from "react";
import BasePersonForm from "./BasePersonForm";

export default function FormCreatePerson({
  oldValues,
  values,
  setValues,
  onSubmit,
  onCancel,
}) {
  return (
    <BasePersonForm
      title="Crear persona"
      oldValues={oldValues}
      values={values}
      setValues={setValues}
      onSubmit={onSubmit}
      onCancel={onCancel}
      submitLabel="Agregar"
    />
  );
}
