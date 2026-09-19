import { Request, Response } from 'express';
import { z } from 'zod';
import { LRUCache } from 'lru-cache';
import { GameDig } from 'gamedig';

// Cache de servidoes
const serverCache = new LRUCache({
  max: 1000, // Servidores maximos a almacenar en cache
  ttl: 1000 * 5, // Duración de cache en ms
});

// Validación de datos
const serverQuerySchema = z.object({
  servers: z
    .array(
      z.object({
        type: z.string().min(1),
        ip: z.string().min(1),
        port: z.number().int().min(1).max(65535),
        timeout: z.number().int().min(0).max(1000),
      }),
    )
    .min(1)
    .max(process.env.MAX_SERVERS ? parseInt(process.env.MAX_SERVERS, 10) : 20),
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

    // Almacenar respuesta de los servers
    // Consultar todos los servers al mismo tiempo
    const serversResponse = await Promise.all(
      servers.map(async (server) => {
        try {
          const cacheKey = `${server.type}:${server.ip}:${server.port}`;

          // Verificar si existe en caché
          const cachedResponse = serverCache.get(cacheKey);

          // Si existe cache
          if (cachedResponse !== undefined) {
            return cachedResponse;
          }

          // Consultar servidor
          const response = await GameDig.query({
            type: server.type,
            host: server.ip,
            port: server.port,
            socketTimeout: server.timeout,
          });

          // Almacenar cache
          serverCache.set(cacheKey, response);

          return response;
        } catch {
          const response = {
            connect: `${server.ip}:${server.port}`,
            ping: -1,
          };

          return response;
        }
      }),
    );

    // Enviar resultados
    return res.status(200).json({
      servers: serversResponse,
    });
  }
}

export const serversQueryController = new ServersQueryController();
