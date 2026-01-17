import { pool } from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface User {
  id_utilisateur?: number;
  identifiant: string;
  mot_de_passe: string;
  type_profil: 'Administrateur' | 'Médecin' | 'Infirmier' | 'Patient';
  nom: string;
  prenom: string;
  email?: string;
  telephone?: string;
  specialite?: string;
  date_creation?: Date;
  actif?: boolean;
}

export class UserModel {
  static async findByIdentifiant(identifiant: string): Promise<User | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM utilisateurs WHERE identifiant = ? AND actif = TRUE',
      [identifiant]
    );
    return rows[0] as User || null;
  }

  static async findById(id: number): Promise<User | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id_utilisateur, identifiant, type_profil, nom, prenom, email, telephone, specialite, date_creation, actif FROM utilisateurs WHERE id_utilisateur = ?',
      [id]
    );
    return rows[0] as User || null;
  }

  static async create(user: User): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO utilisateurs (identifiant, mot_de_passe, type_profil, nom, prenom, email, telephone, specialite) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [user.identifiant, user.mot_de_passe, user.type_profil, user.nom, user.prenom, user.email, user.telephone, user.specialite]
    );
    return result.insertId;
  }

  static async getAll(): Promise<User[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id_utilisateur, identifiant, type_profil, nom, prenom, email, telephone, specialite, date_creation, actif FROM utilisateurs WHERE actif = TRUE'
    );
    return rows as User[];
  }

  static async update(id: number, user: Partial<User>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (user.nom) { fields.push('nom = ?'); values.push(user.nom); }
    if (user.prenom) { fields.push('prenom = ?'); values.push(user.prenom); }
    if (user.email) { fields.push('email = ?'); values.push(user.email); }
    if (user.telephone) { fields.push('telephone = ?'); values.push(user.telephone); }
    if (user.specialite) { fields.push('specialite = ?'); values.push(user.specialite); }

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE utilisateurs SET ${fields.join(', ')} WHERE id_utilisateur = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE utilisateurs SET actif = FALSE WHERE id_utilisateur = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async getByType(type_profil: string): Promise<User[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id_utilisateur, identifiant, type_profil, nom, prenom, email, telephone, specialite FROM utilisateurs WHERE type_profil = ? AND actif = TRUE',
      [type_profil]
    );
    return rows as User[];
  }
}