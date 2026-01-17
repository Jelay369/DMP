import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { AppointmentModel } from '../models/Appointment';

export class AppointmentController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const { id_patient, id_medecin, date_heure, motif, duree_minutes, notes } = req.body;

      if (!id_patient || !id_medecin || !date_heure) {
        return res.status(400).json({ error: 'Champs obligatoires manquants' });
      }

      const id = await AppointmentModel.create({
        id_patient,
        id_medecin,
        date_heure,
        motif,
        duree_minutes,
        notes
      });

      res.status(201).json({ id, message: 'Rendez-vous créé' });
    } catch (error) {
      console.error('Erreur create:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getById(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const appointment = await AppointmentModel.findById(id);

      if (!appointment) {
        return res.status(404).json({ error: 'Rendez-vous non trouvé' });
      }

      res.json(appointment);
    } catch (error) {
      console.error('Erreur getById:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByPatient(req: AuthRequest, res: Response) {
    try {
      const id_patient = parseInt(req.params.id.toString());
      const appointments = await AppointmentModel.findByPatient(id_patient);
      res.json(appointments);
    } catch (error) {
      console.error('Erreur getByPatient:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByMedecin(req: AuthRequest, res: Response) {
    try {
      const id_medecin = parseInt(req.params.id.toString());
      const appointments = await AppointmentModel.findByMedecin(id_medecin);
      res.json(appointments);
    } catch (error) {
      console.error('Erreur getByMedecin:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async updateStatus(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const { statut } = req.body;

      if (!statut) {
        return res.status(400).json({ error: 'Statut requis' });
      }

      const updated = await AppointmentModel.updateStatus(id, statut);

      if (!updated) {
        return res.status(404).json({ error: 'Rendez-vous non trouvé' });
      }

      res.json({ message: 'Statut mis à jour' });
    } catch (error) {
      console.error('Erreur updateStatus:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async sendReminder(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const sent = await AppointmentModel.sendReminder(id);

      if (!sent) {
        return res.status(404).json({ error: 'Rendez-vous non trouvé' });
      }

      res.json({ message: 'Rappel envoyé' });
    } catch (error) {
      console.error('Erreur sendReminder:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getUpcoming(req: AuthRequest, res: Response) {
    try {
      const id_medecin = req.query.id_medecin ? parseInt(req.query.id_medecin as string) : undefined;
      const appointments = await AppointmentModel.getUpcoming(id_medecin);
      res.json(appointments);
    } catch (error) {
      console.error('Erreur getUpcoming:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
}