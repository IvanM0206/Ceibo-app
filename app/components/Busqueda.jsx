'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const Busqueda = () => {
  const [nombreInput, setNombreInput] = useState('');
  const [apellidoInput, setApellidoInput] = useState('');
  const [anioInput, setAnioInput] = useState('');
  const [lugarInput, setLugarInput] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const buscarDatos = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/scraping/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreInput,
          apellidoInput,
          anioInput,
          lugarInput
        })
      });

      const data = await res.json();
      const resultados = data.scrapedData?.records || [];

      // Redirigir pasando los resultados en la URL
      router.push(`/resultados?data=${encodeURIComponent(JSON.stringify(resultados))}`);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="p-6 max-w-xl mx-auto space-y-4">
        <h1 className="text-2xl font-semibold text-center">Búsqueda Genealógica</h1>

        <input
          type="text"
          placeholder="Nombre"
          value={nombreInput}
          onChange={(e) => setNombreInput(e.target.value)}
          className="w-full p-2 border rounded"
        />

        <input
          type="text"
          placeholder="Apellido"
          value={apellidoInput}
          onChange={(e) => setApellidoInput(e.target.value)}
          className="w-full p-2 border rounded"
        />

        <input
          type="text"
          placeholder="Año"
          value={anioInput}
          onChange={(e) => setAnioInput(e.target.value)}
          className="w-full p-2 border rounded"
        />

        <input
          type="text"
          placeholder="Lugar"
          value={lugarInput}
          onChange={(e) => setLugarInput(e.target.value)}
          className="w-full p-2 border rounded"
        />

        <button
          onClick={buscarDatos}
          className="w-full px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
        >
          Buscar
        </button>

        {loading && <p className="mt-4 text-blue-600">Cargando...</p>}
      </div>
    </div>
  );
};

export default Busqueda;
