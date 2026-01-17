import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ConsultationModel } from '../models/Consultation';

export class ConsultationController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const { id_patient, id_medecin, date_consultation, tension_arterielle, temperature, frequence_cardiaque, poids, taille, motif_consultation, symptomes, diagnostic, prescription, observations } = req.body;

      if (!id_patient || !id_medecin || !date_consultation || !tension_arterielle || !temperature || !frequence_cardiaque || !poids) {
        return res.status(400).json({ error: 'Champs obligatoires manquants' });
      }

      const id = await ConsultationModel.create({
        id_patient,
        id_medecin,
        date_consultation,
        tension_arterielle,
        temperature,
        frequence_cardiaque,
        poids,
        taille,
        motif_consultation,
        symptomes,
        diagnostic,
        prescription,
        observations
      });

      res.status(201).json({ id, message: 'Consultation créée' });
    } catch (error) {
      console.error('Erreur create:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getById(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const consultation = await ConsultationModel.findById(id);

      if (!consultation) {
        return res.status(404).json({ error: 'Consultation non trouvée' });
      }

      res.json(consultation);
    } catch (error) {
      console.error('Erreur getById:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByPatient(req: AuthRequest, res: Response) {
    try {
      const id_patient = parseInt(req.params.id.toString());
      const consultations = await ConsultationModel.findByPatient(id_patient);
      res.json(consultations);
    } catch (error) {
      console.error('Erreur getByPatient:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByMedecin(req: AuthRequest, res: Response) {
    try {
      const id_medecin = parseInt(req.params.id.toString());
      const consultations = await ConsultationModel.findByMedecin(id_medecin);
      res.json(consultations);
    } catch (error) {
      console.error('Erreur getByMedecin:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async validate(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const id_medecin = req.user!.id;

      const validated = await ConsultationModel.validate(id, id_medecin);

      if (!validated) {
        return res.status(404).json({ error: 'Consultation non trouvée ou non autorisée' });
      }

      res.json({ message: 'Consultation validée' });
    } catch (error) {
      console.error('Erreur validate:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const updated = await ConsultationModel.update(id, req.body);

      if (!updated) {
        return res.status(404).json({ error: 'Consultation non trouvée' });
      }

      res.json({ message: 'Consultation mise à jour' });
    } catch (error) {
      console.error('Erreur update:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
}