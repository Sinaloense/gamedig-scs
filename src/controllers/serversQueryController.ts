import { Request, Response } from 'express';
import { z } from 'zod';
import { GameDig } from 'gamedig';

// Validación de datos
const serverQuerySchema = z.object({
    servers: z.array(
        z.object({
            type: z.string().min(1),
            ip: z.string().min(1),
            port: z.number().int().min(1).max(65535),
            timeout: z.number().int().min(0).max(1000),
        })
    ).min(1).max(20)
});

class ServersQueryController {
    public async getQuery(req: Request, res: Response): Promise<Response> {
        // Validar
        const validation = serverQuerySchema.safeParse(req.body);

        if (validation.success === false) {
            return res.status(422).json({
                message: 'Los datos enviados son inválidos',
                errors: validation.error.issues,
            });
        }

        // Almacenar servers
        const servers = validation.data.servers;

        if(servers === undefined) {
            // Enviar resultados
            return res.status(200).json({
                servers: [],
            });
        }

        // Almacenar respuesta de los servers
        // Consultar todos los servers al mismo tiempo
        const serversResponse = await Promise.all(
            servers.map(async (server) => {
                try {
                    const response = await GameDig.query({
                        type: server.type,
                        host: server.ip,
                        port: server.port,
                        socketTimeout: server.timeout
                    });

                    return response;
                } catch (error) {
                    const response = {
                        connect: `${server.ip}:${server.port}`,
                        ping: -1,
                    }

                    return response;
                }
            })
        );

        // Enviar resultados
        return res.status(200).json({
            servers: serversResponse,
        });
    }
}

export const serversQueryController = new ServersQueryController;
