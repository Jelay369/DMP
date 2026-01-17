import { pool } from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Appointment {
  id_rdv?: number;
  id_patient: number;
  id_medecin: number;
  date_heure: Date;
  motif?: string;
  duree_minutes?: number;
  statut?: 'Programmé' | 'Confirmé' | 'Annulé' | 'Terminé';
  rappel_envoye?: boolean;
  date_rappel?: Date;
  notes?: string;
  date_creation?: Date;
}

export class AppointmentModel {
  static async create(appointment: Appointment): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO rendez_vous 
      (id_patient, id_medecin, date_heure, motif, duree_minutes, notes) 
      VALUES (?, ?, ?, ?, ?, ?)`,
      [appointment.id_patient, appointment.id_medecin, appointment.date_heure, appointment.motif, appointment.duree_minutes || 30, appointment.notes]
    );
    return result.insertId;
  }

  static async findById(id: number): Promise<Appointment | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM rendez_vous WHERE id_rdv = ?',
      [id]
    );
    return rows[0] as Appointment || null;
  }

  static async findByPatient(id_patient: number): Promise<Appointment[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM rendez_vous WHERE id_patient = ? ORDER BY date_heure DESC',
      [id_patient]
    );
    return rows as Appointment[];
  }

  static async findByMedecin(id_medecin: number): Promise<Appointment[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM rendez_vous WHERE id_medecin = ? ORDER BY date_heure ASC',
      [id_medecin]
    );
    return rows as Appointment[];
  }

  static async updateStatus(id: number, statut: string): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE rendez_vous SET statut = ? WHERE id_rdv = ?',
      [statut, id]
    );
    return result.affectedRows > 0;
  }

  static async sendReminder(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE rendez_vous SET rappel_envoye = TRUE, date_rappel = CURRENT_TIMESTAMP WHERE id_rdv = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async getUpcoming(id_medecin?: number): Promise<Appointment[]> {
    let query = 'SELECT * FROM rendez_vous WHERE date_heure > NOW() AND statut IN ("Programmé", "Confirmé")';
    const params: any[] = [];

    if (id_medecin) {
      query += ' AND id_medecin = ?';
      params.push(id_medecin);
    }

    query += ' ORDER BY date_heure ASC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);
    return rows as Appointment[];
  }
}