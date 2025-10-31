// components/FormEditPerson.jsx
import React from "react";
import BasePersonForm from "./BasePersonForm";

export default function FormEditPerson({
  values,
  setValues,
  onSubmit,
  onCancel,
}) {
  return (
    <BasePersonForm
      title="Editar persona"
      values={values}
      setValues={setValues}
      onSubmit={onSubmit}
      onCancel={onCancel}
      submitLabel="Guardar"
    />
  );
}
