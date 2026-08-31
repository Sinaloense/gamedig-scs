import express, { Application } from 'express';
import morgan from 'morgan'; // Ver peticiones en consola
import cors from 'cors'; // Permitir conexiones entre servidores

import { serversQueryRoute } from '../routes/index.js';

export class ExpressServer {
    // Servidor express
    app: Application;

    constructor() {
        // Servidor express
        this.app = express();

        // Configurar servidor
        this.config();

        // Configurar rutas para el servidor
        this.routes();

        // Start
        this.start();
    }

    config(): void {
        // Puerto
        this.app.set('port', process.env.PORT);

        // Obtener ip del usuario y no la del servidor cloudflare
        this.app.enable("trust proxy");

        // Usar morgan
        //this.app.use(morgan('dev'));
        this.app.use(morgan('combined'));

        // Usar cors
        this.app.use(cors());

        // Aceptar json con express
        this.app.use(express.json());

        // Aceptar datos desde un formulario html
        this.app.use(express.urlencoded({ extended: false }));
    }

    routes(): void {
        // Ruta serversQuery
        this.app.use('/', serversQueryRoute.router);
    }

    start(): void {
        this.app.listen(this.app.get('port'), () => {
            console.log('Servidor en el puerto', this.app.get('port'));
        });
    }
}
