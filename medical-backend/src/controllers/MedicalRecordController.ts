import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { MedicalRecordModel } from '../models/MedicalRecord';

export class MedicalRecordController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const { ipu, id_patient, antecedents_familiaux, allergies_connues, groupe_sanguin, antecedents_personnels, traitements_en_cours } = req.body;

      if (!ipu || !id_patient || !antecedents_familiaux || !allergies_connues || !groupe_sanguin) {
        return res.status(400).json({ error: 'Champs obligatoires manquants' });
      }

      const existing = await MedicalRecordModel.findByPatientId(id_patient);
      if (existing) {
        return res.status(409).json({ error: 'Dossier médical déjà existant pour ce patient' });
      }

      const id = await MedicalRecordModel.create({
        ipu,
        id_patient,
        antecedents_familiaux,
        allergies_connues,
        groupe_sanguin,
        antecedents_personnels,
        traitements_en_cours
      });

      res.status(201).json({ id, message: 'Dossier médical créé' });
    } catch (error) {
      console.error('Erreur create:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByIPU(req: AuthRequest, res: Response) {
    try {
      const { ipu } = req.params;
      const record = await MedicalRecordModel.findByIPU(ipu.toString());

      if (!record) {
        return res.status(404).json({ error: 'Dossier médical non trouvé' });
      }

      res.json(record);
    } catch (error) {
      console.error('Erreur getByIPU:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByPatientId(req: AuthRequest, res: Response) {
    try {
      const id_patient = parseInt(req.params.id.toString());
      const record = await MedicalRecordModel.findByPatientId(id_patient);

      if (!record) {
        return res.status(404).json({ error: 'Dossier médical non trouvé' });
      }

      res.json(record);
    } catch (error) {
      console.error('Erreur getByPatientId:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const { ipu } = req.params;
      const updated = await MedicalRecordModel.update(ipu.toString(), req.body);

      if (!updated) {
        return res.status(404).json({ error: 'Dossier médical non trouvé' });
      }

      res.json({ message: 'Dossier médical mis à jour' });
    } catch (error) {
      console.error('Erreur update:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getAll(req: AuthRequest, res: Response) {
    try {
      const records = await MedicalRecordModel.getAll();
      res.json(records);
    } catch (error) {
      console.error('Erreur getAll:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
}