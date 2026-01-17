import { pool } from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Exam {
  id_examen?: number;
  id_consultation: number;
  id_patient: number;
  type_examen: 'Laboratoire' | 'Imagerie' | 'Autre';
  nom_examen: string;
  date_examen: Date;
  fichier_url?: string;
  fichier_type?: string;
  resultats?: string;
  interpretation?: string;
  valeurs_critiques?: boolean;
  date_creation?: Date;
}

export class ExamModel {
  static async create(exam: Exam): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO examens 
      (id_consultation, id_patient, type_examen, nom_examen, date_examen, fichier_url, fichier_type, resultats, interpretation, valeurs_critiques) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [exam.id_consultation, exam.id_patient, exam.type_examen, exam.nom_examen, exam.date_examen, exam.fichier_url, exam.fichier_type, exam.resultats, exam.interpretation, exam.valeurs_critiques]
    );
    return result.insertId;
  }

  static async findById(id: number): Promise<Exam | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM examens WHERE id_examen = ?',
      [id]
    );
    return rows[0] as Exam || null;
  }

  static async findByPatient(id_patient: number): Promise<Exam[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM examens WHERE id_patient = ? ORDER BY date_examen DESC',
      [id_patient]
    );
    return rows as Exam[];
  }

  static async findByConsultation(id_consultation: number): Promise<Exam[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM examens WHERE id_consultation = ? ORDER BY date_examen DESC',
      [id_consultation]
    );
    return rows as Exam[];
  }

  static async findCritical(): Promise<Exam[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM examens WHERE valeurs_critiques = TRUE ORDER BY date_examen DESC'
    );
    return rows as Exam[];
  }

  static async update(id: number, exam: Partial<Exam>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (exam.resultats) { fields.push('resultats = ?'); values.push(exam.resultats); }
    if (exam.interpretation) { fields.push('interpretation = ?'); values.push(exam.interpretation); }
    if (exam.valeurs_critiques !== undefined) { fields.push('valeurs_critiques = ?'); values.push(exam.valeurs_critiques); }
    if (exam.fichier_url) { fields.push('fichier_url = ?'); values.push(exam.fichier_url); }
    if (exam.fichier_type) { fields.push('fichier_type = ?'); values.push(exam.fichier_type); }

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE examens SET ${fields.join(', ')} WHERE id_examen = ?`,
      values
    );
    return result.affectedRows > 0;
  }
}