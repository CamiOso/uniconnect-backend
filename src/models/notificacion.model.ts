import prisma from '../lib/prisma';

type TipoNotificacion =
    | 'CHAT_DIRECTO'
    | 'CHAT_GRUPAL'
    | 'EVENTO'
    | 'APUNTE_GRUPO'
    | 'SOLICITUD_CONEXION';

type NotificacionData = {
    usuarioId: string;
    tipo: TipoNotificacion;
    titulo: string;
    mensaje: string;
    referenciaId?: string;
    referenciaTipo?: string;
    metadata?: unknown;
};

function notificacionDelegate() {
    const prismaDinamico = prisma as unknown as {
        notificacion: {
            create: (args: unknown) => Promise<{
                id: string;
                usuarioId: string;
                tipo: TipoNotificacion;
                titulo: string;
                mensaje: string;
                leida: boolean;
                referenciaId: string | null;
                referenciaTipo: string | null;
                metadata?: unknown;
                createdAt: Date;
            }>;
            findMany: (args: unknown) => Promise<Array<{
                id: string;
                usuarioId: string;
                tipo: TipoNotificacion;
                titulo: string;
                mensaje: string;
                leida: boolean;
                referenciaId: string | null;
                referenciaTipo: string | null;
                metadata?: unknown;
                createdAt: Date;
            }>>;
            updateMany: (args: unknown) => Promise<{ count: number }>;
        };
    };

    return prismaDinamico.notificacion;
}

export class NotificacionModel {
    static async crear(data: NotificacionData) {
        return notificacionDelegate().create({
            data: {
                usuarioId: data.usuarioId,
                tipo: data.tipo,
                titulo: data.titulo,
                mensaje: data.mensaje,
                referenciaId: data.referenciaId,
                referenciaTipo: data.referenciaTipo,
                metadata: data.metadata
            }
        });
    }

    static async crearMultiples(usuariosIds: string[], data: Omit<NotificacionData, 'usuarioId'>) {
        if (usuariosIds.length === 0) {
            return [];
        }

        const resultados = [] as Array<{
            id: string;
            usuarioId: string;
            tipo: TipoNotificacion;
            titulo: string;
            mensaje: string;
            leida: boolean;
            referenciaId: string | null;
            referenciaTipo: string | null;
            metadata?: unknown;
            createdAt: Date;
        }>;

        for (const usuarioId of usuariosIds) {
            const notificacion = await NotificacionModel.crear({
                usuarioId,
                ...data
            });

            resultados.push(notificacion);
        }

        return resultados;
    }

    static async listarPorUsuario(usuarioId: string, limit: number) {
        return notificacionDelegate().findMany({
            where: {
                usuarioId
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: limit
        });
    }

    static async marcarLeida(notificacionId: string, usuarioId: string) {
        const resultado = await notificacionDelegate().updateMany({
            where: {
                id: notificacionId,
                usuarioId
            },
            data: {
                leida: true
            }
        });

        return resultado.count > 0;
    }

    static async marcarTodasLeidas(usuarioId: string) {
        const resultado = await notificacionDelegate().updateMany({
            where: {
                usuarioId,
                leida: false
            },
            data: {
                leida: true
            }
        });

        return resultado.count;
    }
}
