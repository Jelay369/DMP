import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ExamModel } from '../models/Exam';

export class ExamController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const { id_consultation, id_patient, type_examen, nom_examen, date_examen, fichier_url, fichier_type, resultats, interpretation, valeurs_critiques } = req.body;

      if (!id_consultation || !id_patient || !type_examen || !nom_examen || !date_examen) {
        return res.status(400).json({ error: 'Champs obligatoires manquants' });
      }

      const id = await ExamModel.create({
        id_consultation,
        id_patient,
        type_examen,
        nom_examen,
        date_examen,
        fichier_url,
        fichier_type,
        resultats,
        interpretation,
        valeurs_critiques
      });

      res.status(201).json({ id, message: 'Examen créé' });
    } catch (error) {
      console.error('Erreur create:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getById(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const exam = await ExamModel.findById(id);

      if (!exam) {
        return res.status(404).json({ error: 'Examen non trouvé' });
      }

      res.json(exam);
    } catch (error) {
      console.error('Erreur getById:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByPatient(req: AuthRequest, res: Response) {
    try {
      const id_patient = parseInt(req.params.id.toString());
      const exams = await ExamModel.findByPatient(id_patient);
      res.json(exams);
    } catch (error) {
      console.error('Erreur getByPatient:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getByConsultation(req: AuthRequest, res: Response) {
    try {
      const id_consultation = parseInt(req.params.id.toString());
      const exams = await ExamModel.findByConsultation(id_consultation);
      res.json(exams);
    } catch (error) {
      console.error('Erreur getByConsultation:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async getCritical(req: AuthRequest, res: Response) {
    try {
      const exams = await ExamModel.findCritical();
      res.json(exams);
    } catch (error) {
      console.error('Erreur getCritical:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id.toString());
      const updated = await ExamModel.update(id, req.body);

      if (!updated) {
        return res.status(404).json({ error: 'Examen non trouvé' });
      }

      res.json({ message: 'Examen mis à jour' });
    } catch (error) {
      console.error('Erreur update:', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
}