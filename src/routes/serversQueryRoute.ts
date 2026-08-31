import { Router } from 'express';

import { serversQueryController } from '../controllers/index.js';

class ServersQueryRoute {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // Rutas serversQuery
        this.router.post('/', serversQueryController.getQuery);
    }
}

export const serversQueryRoute = new ServersQueryRoute();
