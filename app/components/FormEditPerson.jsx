// components/FormEditPerson.jsx
import React from "react";
import BasePersonForm from "./BasePersonForm";

export default function FormEditPerson({
  oldValues,
  values,
  setValues,
  onSubmit,
  onCancel,
}) {
  return (
    <BasePersonForm
      title="Editar persona"
      oldValues={oldValues}
      values={values}
      setValues={setValues}
      onSubmit={onSubmit}
      onCancel={onCancel}
      submitLabel="Guardar"
    />
  );
}
