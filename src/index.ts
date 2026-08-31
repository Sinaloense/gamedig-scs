// Cargar env
process.loadEnvFile();

import { ExpressServer } from "./servers/index.js";

// Inicializar express
new ExpressServer();
