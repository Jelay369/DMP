import { pool } from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface MedicalRecord {
  id_dossier?: number;
  ipu: string;
  id_patient: number;
  antecedents_familiaux: string;
  allergies_connues: string;
  groupe_sanguin: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  antecedents_personnels?: string;
  traitements_en_cours?: string;
  statut?: 'Actif' | 'Inactif' | 'Archivé';
  date_creation?: Date;
  date_modification?: Date;
}

export class MedicalRecordModel {
  static async create(record: MedicalRecord): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO dossiers_medicaux 
      (ipu, id_patient, antecedents_familiaux, allergies_connues, groupe_sanguin, antecedents_personnels, traitements_en_cours) 
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [record.ipu, record.id_patient, record.antecedents_familiaux, record.allergies_connues, record.groupe_sanguin, record.antecedents_personnels, record.traitements_en_cours]
    );
    return result.insertId;
  }

  static async findByIPU(ipu: string): Promise<MedicalRecord | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM dossiers_medicaux WHERE ipu = ?',
      [ipu]
    );
    return rows[0] as MedicalRecord || null;
  }

  static async findByPatientId(id_patient: number): Promise<MedicalRecord | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM dossiers_medicaux WHERE id_patient = ?',
      [id_patient]
    );
    return rows[0] as MedicalRecord || null;
  }

  static async update(ipu: string, record: Partial<MedicalRecord>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (record.antecedents_familiaux) { fields.push('antecedents_familiaux = ?'); values.push(record.antecedents_familiaux); }
    if (record.allergies_connues) { fields.push('allergies_connues = ?'); values.push(record.allergies_connues); }
    if (record.groupe_sanguin) { fields.push('groupe_sanguin = ?'); values.push(record.groupe_sanguin); }
    if (record.antecedents_personnels) { fields.push('antecedents_personnels = ?'); values.push(record.antecedents_personnels); }
    if (record.traitements_en_cours) { fields.push('traitements_en_cours = ?'); values.push(record.traitements_en_cours); }
    if (record.statut) { fields.push('statut = ?'); values.push(record.statut); }

    if (fields.length === 0) return false;

    values.push(ipu);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE dossiers_medicaux SET ${fields.join(', ')} WHERE ipu = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  static async getAll(): Promise<MedicalRecord[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM dossiers_medicaux WHERE statut = "Actif"'
    );
    return rows as MedicalRecord[];
  }
}