import { Request, Response } from 'express';
import { NotificacionModel } from '../models/notificacion.model';

export class NotificacionController {
    static async listar(req: Request, res: Response) {
        try {
            if (!req.usuario) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado'
                });
            }

            const limitQuery = Number(req.query.limit ?? 50);
            const limit = Number.isInteger(limitQuery) && limitQuery > 0 && limitQuery <= 200
                ? limitQuery
                : 50;

            const notificaciones = await NotificacionModel.listarPorUsuario(req.usuario.id, limit);

            return res.json({
                success: true,
                data: notificaciones
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al listar notificaciones',
                error: error instanceof Error ? error.message : 'Error desconocido'
            });
        }
    }

    static async marcarLeida(req: Request, res: Response) {
        try {
            if (!req.usuario) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado'
                });
            }

            const { notificacionId } = req.params;

            if (typeof notificacionId !== 'string' || !notificacionId.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Debes enviar un notificacionId válido'
                });
            }

            const marcada = await NotificacionModel.marcarLeida(notificacionId.trim(), req.usuario.id);

            if (!marcada) {
                return res.status(404).json({
                    success: false,
                    message: 'Notificación no encontrada para este usuario'
                });
            }

            return res.json({
                success: true,
                message: 'Notificación marcada como leída'
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al marcar notificación',
                error: error instanceof Error ? error.message : 'Error desconocido'
            });
        }
    }

    static async marcarTodasLeidas(req: Request, res: Response) {
        try {
            if (!req.usuario) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario no autenticado'
                });
            }

            const total = await NotificacionModel.marcarTodasLeidas(req.usuario.id);

            return res.json({
                success: true,
                message: 'Notificaciones marcadas como leídas',
                data: {
                    total
                }
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Error al marcar notificaciones',
                error: error instanceof Error ? error.message : 'Error desconocido'
            });
        }
    }
}
