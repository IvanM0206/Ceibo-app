import React from 'react';

interface Evento {
  label: string;
  value: string;
}

interface Registro {
  nombre: string;
  coleccion: string;
  es_gratuito: boolean;
  enlace_directo: string;
  eventos: Evento[];
}

interface Props {
  datos: Registro[];
}

const ResultadosGenealogicos: React.FC<Props> = ({ datos }) => {
  if (!datos || datos.length === 0) {
    return (
      <p className="text-center text-gray-500 mt-6 text-lg">
        No hay resultados para mostrar.
      </p>
    );
  }

  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
      {datos.map((registro, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-md p-5 border border-gray-200 hover:shadow-lg transition-shadow"
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {registro.nombre}
          </h3>

          <div className="mb-3">
            <p className="text-sm text-gray-700">
              <span className="font-medium">Colección:</span> {registro.coleccion}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-medium">Tipo:</span>{' '}
              {registro.es_gratuito ? 'Gratuito' : 'Pago'}
            </p>
          </div>

          <div className="mb-3">
            <p className="font-medium text-gray-800 mb-1">Eventos:</p>
            <ul className="text-sm text-gray-700 list-disc pl-5 space-y-1">
              {registro.eventos.map((evento, i) => (
                <li key={i}>
                  <span className="font-medium">{evento.label}:</span> {evento.value}
                </li>
              ))}
            </ul>
          </div>

          {registro.enlace_directo !== 'PAGO' && (
            <a
              href={registro.enlace_directo}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Ver Registro
            </a>
          )}
        </div>
      ))}
    </div>
  );
};

export default ResultadosGenealogicos;
