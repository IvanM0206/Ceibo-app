import { Suspense } from "react";
import ClientResults from "./ClientResults";

export default function Page() {
  return (
    <Suspense>
      <ClientResults />
    </Suspense>
  );
}
