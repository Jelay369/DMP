import { pool } from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Consultation {
  id_consultation?: number;
  id_patient: number;
  id_medecin: number;
  date_consultation: Date;
  tension_arterielle: string;
  temperature: number;
  frequence_cardiaque: number;
  poids: number;
  taille?: number;
  motif_consultation?: string;
  symptomes?: string;
  diagnostic?: string;
  prescription?: string;
  observations?: string;
  validee?: boolean;
  date_validation?: Date;
  date_creation?: Date;
}

export class ConsultationModel {
  static async create(consultation: Consultation): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO consultations 
      (id_patient, id_medecin, date_consultation, tension_arterielle, temperature, frequence_cardiaque, poids, taille, motif_consultation, symptomes, diagnostic, prescription, observations) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [consultation.id_patient, consultation.id_medecin, consultation.date_consultation, consultation.tension_arterielle, consultation.temperature, consultation.frequence_cardiaque, consultation.poids, consultation.taille, consultation.motif_consultation, consultation.symptomes, consultation.diagnostic, consultation.prescription, consultation.observations]
    );
    return result.insertId;
  }

  static async findById(id: number): Promise<Consultation | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM consultations WHERE id_consultation = ?',
      [id]
    );
    return rows[0] as Consultation || null;
  }

  static async findByPatient(id_patient: number): Promise<Consultation[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM consultations WHERE id_patient = ? ORDER BY date_consultation DESC',
      [id_patient]
    );
    return rows as Consultation[];
  }

  static async findByMedecin(id_medecin: number): Promise<Consultation[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM consultations WHERE id_medecin = ? ORDER BY date_consultation DESC',
      [id_medecin]
    );
    return rows as Consultation[];
  }

  static async validate(id: number, id_medecin: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE consultations SET validee = TRUE, date_validation = CURRENT_TIMESTAMP WHERE id_consultation = ? AND id_medecin = ?',
      [id, id_medecin]
    );
    return result.affectedRows > 0;
  }

  static async update(id: number, consultation: Partial<Consultation>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (consultation.tension_arterielle) { fields.push('tension_arterielle = ?'); values.push(consultation.tension_arterielle); }
    if (consultation.temperature) { fields.push('temperature = ?'); values.push(consultation.temperature); }
    if (consultation.frequence_cardiaque) { fields.push('frequence_cardiaque = ?'); values.push(consultation.frequence_cardiaque); }
    if (consultation.poids) { fields.push('poids = ?'); values.push(consultation.poids); }
    if (consultation.taille) { fields.push('taille = ?'); values.push(consultation.taille); }
    if (consultation.motif_consultation) { fields.push('motif_consultation = ?'); values.push(consultation.motif_consultation); }
    if (consultation.symptomes) { fields.push('symptomes = ?'); values.push(consultation.symptomes); }
    if (consultation.diagnostic) { fields.push('diagnostic = ?'); values.push(consultation.diagnostic); }
    if (consultation.prescription) { fields.push('prescription = ?'); values.push(consultation.prescription); }
    if (consultation.observations) { fields.push('observations = ?'); values.push(consultation.observations); }

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE consultations SET ${fields.join(', ')} WHERE id_consultation = ?`,
      values
    );
    return result.affectedRows > 0;
  }
}