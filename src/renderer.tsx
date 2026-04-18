import { createRoot } from "react-dom/client";
import { HomeContainer } from "./layouts/home-container";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Elemento root nao encontrado.");
}

createRoot(rootElement).render(<HomeContainer />);
