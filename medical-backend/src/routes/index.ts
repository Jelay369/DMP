import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { UserController } from '../controllers/UserController';
import { MedicalRecordController } from '../controllers/MedicalRecordController';
import { ConsultationController } from '../controllers/ConsultationController';
import { ExamController } from '../controllers/ExamController';
import { AppointmentController } from '../controllers/AppointmentController';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// ============================================
// ROUTES PUBLIQUES - Authentification
// ============================================
router.post('/auth/login', AuthController.login);
router.post('/auth/register', AuthController.register);
    
// ============================================
// ROUTES UTILISATEURS
// ============================================
router.get('/users', authMiddleware, roleMiddleware('Administrateur'), UserController.getAll);
router.get('/users/:id', authMiddleware, UserController.getById);
router.get('/users/type/:type', authMiddleware, UserController.getByType);
router.put('/users/:id', authMiddleware, UserController.update);
router.delete('/users/:id', authMiddleware, roleMiddleware('Administrateur'), UserController.delete);

// ============================================
// ROUTES DOSSIERS MÉDICAUX
// ============================================
router.post('/dossiers', authMiddleware, roleMiddleware('Médecin', 'Administrateur'), MedicalRecordController.create);
router.get('/dossiers', authMiddleware, roleMiddleware('Médecin', 'Administrateur'), MedicalRecordController.getAll);
router.get('/dossiers/ipu/:ipu', authMiddleware, MedicalRecordController.getByIPU);
router.get('/dossiers/patient/:id', authMiddleware, MedicalRecordController.getByPatientId);
router.put('/dossiers/:ipu', authMiddleware, roleMiddleware('Médecin', 'Administrateur'), MedicalRecordController.update);

// ============================================
// ROUTES CONSULTATIONS
// ============================================
router.post('/consultations', authMiddleware, roleMiddleware('Médecin', 'Infirmier'), ConsultationController.create);
router.get('/consultations/:id', authMiddleware, ConsultationController.getById);
router.get('/consultations/patient/:id', authMiddleware, ConsultationController.getByPatient);
router.get('/consultations/medecin/:id', authMiddleware, ConsultationController.getByMedecin);
router.put('/consultations/:id', authMiddleware, roleMiddleware('Médecin', 'Infirmier'), ConsultationController.update);
router.put('/consultations/:id/validate', authMiddleware, roleMiddleware('Médecin'), ConsultationController.validate);

// ============================================
// ROUTES EXAMENS
// ============================================
router.post('/examens', authMiddleware, roleMiddleware('Médecin'), ExamController.create);
router.get('/examens/:id', authMiddleware, ExamController.getById);
router.get('/examens/patient/:id', authMiddleware, ExamController.getByPatient);
router.get('/examens/consultation/:id', authMiddleware, ExamController.getByConsultation);
router.get('/examens/critical/all', authMiddleware, roleMiddleware('Médecin', 'Administrateur'), ExamController.getCritical);
router.put('/examens/:id', authMiddleware, roleMiddleware('Médecin'), ExamController.update);

// ============================================
// ROUTES RENDEZ-VOUS
// ============================================
router.post('/rendez-vous', authMiddleware, AppointmentController.create);
router.get('/rendez-vous/:id', authMiddleware, AppointmentController.getById);
router.get('/rendez-vous/patient/:id', authMiddleware, AppointmentController.getByPatient);
router.get('/rendez-vous/medecin/:id', authMiddleware, AppointmentController.getByMedecin);
router.get('/rendez-vous/upcoming/all', authMiddleware, AppointmentController.getUpcoming);
router.put('/rendez-vous/:id/status', authMiddleware, AppointmentController.updateStatus);
router.put('/rendez-vous/:id/reminder', authMiddleware, roleMiddleware('Médecin', 'Infirmier', 'Administrateur'), AppointmentController.sendReminder);

export default router;