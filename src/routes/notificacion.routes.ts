import express from 'express';
import { verificarJWT } from '../middleware/autenticacion.middleware';
import { NotificacionController } from '../controllers/notificacion.controller';

const router = express.Router();

router.get('/', verificarJWT, NotificacionController.listar);
router.patch('/todas/leidas', verificarJWT, NotificacionController.marcarTodasLeidas);
router.patch('/:notificacionId/leida', verificarJWT, NotificacionController.marcarLeida);

export default router;
