"use client";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-4 border-primary/30"></div>
        <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Cargando...</p>
    </div>
  );
}
